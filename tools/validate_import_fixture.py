#!/usr/bin/env python3
"""Independently check the import fixture and its native conversion with the browser profile.

qpdf and pypdf read the PDF, an explicit marker walk describes its four JPEG
streams, Pillow/libjpeg decodes them and html5lib parses the HTML returned by
the application bridge. Each image has one expected outcome: reused as it is,
reused without its colour profile, decoded, or replaced because its samples
exceed the instruction budget. The same PDF with one damaged image is the
negative control: qpdf and Pillow must refuse that image only, and the
conversion must keep the document.
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import importlib.metadata
import io
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile

import html5lib
from PIL import Image, ImageChops, ImageOps
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
PLACEHOLDER = 'An image could not be read and is replaced by a placeholder: '
BEYOND_BUDGET = PLACEHOLDER + 'Decoded image samples exceed the cumulative source instructions budget.'
STRUCTURE = ['H1', 'P', 'Figure', 'P', 'Figure', 'P', 'Figure', 'P', 'Figure', 'P']
OUTCOMES = ['reused', 'reused-without-profile', 'decoded', 'placeholder']


class ImportFixtureValidation:
    def __init__(self, args):
        self.args = args
        self.report = {'status': 'running', 'tools': {name: importlib.metadata.version(name) for name in ('pypdf', 'html5lib', 'Pillow')}, 'checks': []}

    def check(self, condition, name, detail=None):
        result = {'name': name, 'pass': bool(condition)}
        if detail is not None:
            result['detail'] = detail
        self.report['checks'].append(result)
        if not condition:
            raise AssertionError(name + (': ' + str(detail) if detail is not None else ''))

    @staticmethod
    def digest(data):
        return hashlib.sha256(data).hexdigest()

    @staticmethod
    def segments(jpeg):
        """Return [(marker, offset, body)] for every segment before the first scan."""
        result, at = [], 2
        while jpeg[at + 1] != 0xda:
            length = int.from_bytes(jpeg[at + 2:at + 4], 'big')
            result.append((jpeg[at + 1], at, jpeg[at + 4:at + 2 + length]))
            at += 2 + length
        return result

    def markers(self, jpeg):
        return [marker for marker, _, _ in self.segments(jpeg)]

    def qpdf(self, path):
        result = subprocess.run([self.args.qpdf, '--check', str(path)], capture_output=True, timeout=30, check=False)
        return result.returncode, (result.stdout + result.stderr).decode(errors='replace')

    def convert(self, directory, pdf, filename):
        (directory / 'input.pdf').write_bytes(pdf)
        (directory / 'request.json').write_text(json.dumps({'filename': filename}))
        result = subprocess.run([self.args.php, str(ROOT / 'bin/convert.php'), str(directory / 'input.pdf'), str(directory / 'request.json')], stdin=subprocess.DEVNULL, capture_output=True, timeout=120, check=False)
        self.check(result.returncode == 0, filename + ': the application bridge completed', result.stderr.decode(errors='replace')[:500] or None)
        output = json.loads(result.stdout)
        self.check(output.get('ok') is True, filename + ': the document is converted', output.get('error'))
        return output['result']

    def images(self, html):
        document = html5lib.parse(html, namespaceHTMLElements=False)
        ordered = [node for node in document.iter() if node.tag in ('h1', 'p', 'img')]
        return ordered, [node for node in ordered if node.tag == 'img']

    @staticmethod
    def displayed(images):
        """Return [(media type, bytes)] as the data URI of each image element carries them."""
        result = []
        for node in images:
            header, encoded = node.attrib['src'].split(',', 1)
            assert header.startswith('data:') and header.endswith(';base64'), header
            result.append((header[5:-7], base64.b64decode(encoded, validate=True)))
        return result

    def source(self, manifest, pdf, path):
        self.check(self.digest(pdf) == manifest['pdf']['sha256'] and len(pdf) == manifest['pdf']['bytes'], 'the fixture is the file its manifest records')
        status, output = self.qpdf(path)
        self.check(status == 0 and 'No syntax or stream encoding errors found' in output, 'qpdf finds no syntax or stream encoding error in the fixture', output[-300:])
        reader = PdfReader(io.BytesIO(pdf), strict=True)
        self.check(len(reader.pages) == 1 and getattr(reader.trailer['/Root']['/MarkInfo']['/Marked'], 'value', None) is True, 'one page of a tagged PDF')
        elements = [child.get_object() for child in reader.trailer['/Root']['/StructTreeRoot']['/K'].get_object()['/K']]
        self.check([str(element['/S'])[1:] for element in elements] == STRUCTURE, 'the structure tree orders text and figures')
        self.check([image['outcome'] for image in manifest['images']] == OUTCOMES, 'the manifest records one image for each outcome')
        objects = reader.pages[0]['/Resources']['/XObject']
        streams = []
        for name, described in zip(('/Im1', '/Im2', '/Im3', '/Im4'), manifest['images'], strict=True):
            image = objects[name].get_object()
            data = image._data
            self.check(objects.raw_get(name).idnum == described['object'] and str(image['/Filter']) == '/DCTDecode' and str(image['/ColorSpace']) == '/DeviceRGB'
                       and image['/BitsPerComponent'] == 8 and (image['/Width'], image['/Height']) == (described['width'], described['height']),
                       described['id'] + ': an eight-bit RGB DCTDecode image of the recorded dimensions')
            self.check([int(value) for value in image.get('/Decode', [])] == described.get('pdfDecode', []), described['id'] + ': the recorded Decode array', str(image.get('/Decode')))
            self.check(self.digest(data) == described['sha256'] and len(data) == described['bytes'], described['id'] + ': the PDF holds the recorded JPEG stream')
            with Image.open(io.BytesIO(data)) as decoded:
                decoded.load()
                self.check(decoded.size == (described['width'], described['height']) and decoded.mode == 'RGB', described['id'] + ': Pillow decodes the stream')
            streams.append(data)
        progressive, baseline, reversed_colours, heavy = (self.segments(stream) for stream in streams)
        adobe = [body for marker, _, body in progressive if marker == 0xee]
        self.check(self.markers(streams[0]).count(0xc2) == 1 and any(marker == 0xe0 and body.startswith(b'JFIF\x00') for marker, _, body in progressive),
                   'the first JPEG is progressive and starts with a JFIF segment')
        self.check(len(adobe) == 1 and adobe[0].startswith(b'Adobe') and len(adobe[0]) == manifest['images'][0]['adobeSegmentBytes'] > 12 and adobe[0][11] == 1,
                   'its Adobe APP14 segment carries application bytes after transform 1', len(adobe[0]) if adobe else None)
        profiles = [body for marker, _, body in baseline if marker == 0xe2 and body.startswith(b'ICC_PROFILE\x00')]
        with Image.open(io.BytesIO(streams[1])) as tagged:
            self.check(self.markers(streams[1]).count(0xc0) == 1 and len(profiles) == 1 and profiles[0][14:] == tagged.info.get('icc_profile') and len(profiles[0]) - 14 == manifest['images'][1]['profileBytes'],
                       'the second JPEG is baseline and embeds one ICC profile, which Pillow reads')
        for index in (2, 3):
            self.check(self.markers(streams[index]).count(0xc0) == 1 and not {0xe1, 0xe2, 0xee} & set(self.markers(streams[index])),
                       manifest['images'][index]['id'] + ': a plain baseline JPEG, which only its PDF Decode array keeps from being reused')
        budget = manifest['instructionBudget']
        configured = re.search(r'maximumInstructions:\s*(\d+)', (ROOT / 'src/Conversion/Converter.php').read_text())
        self.check(configured is not None and int(configured.group(1)) == budget, 'the manifest records the instruction budget of the browser profile', budget)
        decoded, beyond = manifest['images'][2], manifest['images'][3]
        self.check(decoded['width'] * decoded['height'] * 3 < budget, 'the samples of the third image fit in the instruction budget')
        self.check(beyond['width'] * beyond['height'] < budget < beyond['width'] * beyond['height'] * 3 == beyond['samples'],
                   'the pixels of the fourth image fit in the instruction budget and its three samples per pixel do not')
        return [str(element['/Alt']) for element in elements if '/Alt' in element], streams

    def without_profile(self, jpeg):
        """The JPEG without its ICC profile segment, by this oracle's own marker walk."""
        ranges = [(offset, offset + 4 + len(body)) for marker, offset, body in self.segments(jpeg) if marker == 0xe2 and body.startswith(b'ICC_PROFILE\x00')]
        self.check(len(ranges) == 1, 'one profile segment to leave out')
        return jpeg[:ranges[0][0]] + jpeg[ranges[0][1]:]

    def reused(self, manifest, assets, streams):
        self.check(assets[0][1] == streams[0] and self.digest(assets[0][1]) == manifest['images'][0]['expectedAsset']['sha256'],
                   'the first JPEG is the exact PDF stream, application bytes included')
        expected = self.without_profile(streams[1])
        self.check(assets[1][1] == expected and self.digest(expected) == manifest['images'][1]['expectedAsset']['sha256'] and len(expected) == manifest['images'][1]['expectedAsset']['bytes'],
                   'the second JPEG is the PDF stream without its profile segment, every other byte in order')
        with Image.open(io.BytesIO(streams[1])) as stored, Image.open(io.BytesIO(assets[1][1])) as copy:
            self.check('icc_profile' not in copy.info and stored.tobytes() == copy.tobytes(), 'Pillow reads no profile in the copy and the same samples as in the PDF stream')

    def complete(self, manifest, pdf, alternatives, streams, directory):
        result = self.convert(directory, pdf, 'import-images.pdf')
        assets = [(asset['mediaType'], base64.b64decode(asset['base64'], validate=True)) for asset in result['assets']]
        self.check([media for media, _ in assets] == [image['expectedMediaType'] for image in manifest['images']] == ['image/jpeg', 'image/jpeg', 'image/png', 'image/gif'],
                   'two reused JPEG images, one decoded PNG and one placeholder', [media for media, _ in assets])
        self.reused(manifest, assets, streams)
        with Image.open(io.BytesIO(streams[2])) as stored, Image.open(io.BytesIO(assets[2][1])) as actual:
            # The PDF Decode array reverses every component: the independent reference is the reversed Pillow decoding.
            reference = ImageOps.invert(stored.convert('RGB'))
            self.check(actual.format == 'PNG' and actual.size == reference.size, 'the PNG keeps the sample dimensions of its JPEG')
            maximum = max(upper for _, upper in ImageChops.difference(actual.convert('RGB'), reference).getextrema())
            self.check(maximum <= manifest['images'][2]['maximumPixelError'], 'every decoded sample matches the reversed independent Pillow decoding within the IDCT tolerance',
                       {'maximumError': maximum, 'allowed': manifest['images'][2]['maximumPixelError']})
        with Image.open(io.BytesIO(assets[3][1])) as placeholder:
            self.check(placeholder.format == 'GIF', 'the placeholder is a GIF that Pillow reads')
        ordered, images = self.images(result['html'])
        self.check([node.tag for node in ordered] == [tag.lower().replace('figure', 'img') for tag in STRUCTURE] and ordered[-1].text == manifest['pdf']['followingText'],
                   'the HTML keeps the reading order of text and images')
        self.check([node.attrib.get('alt') for node in images] == alternatives and len(alternatives) == 4, 'every image keeps its alternate description')
        self.check(self.displayed(images) == assets, 'displayed and downloadable images use identical bytes and media types')
        diagnostics = [(diagnostic['code'], diagnostic['message']) for diagnostic in result['diagnostics']]
        self.check([message for code, message in diagnostics if code == 'source-interpretation' and message.startswith(PLACEHOLDER)] == [BEYOND_BUDGET]
                   and [code for code, _ in diagnostics].count('image-placeholder') == 1,
                   'diagnostics report one image only, whose samples exceed the instruction budget', [code for code, _ in diagnostics])
        sizes = [(node.attrib.get('width'), node.attrib.get('height')) for node in images]
        self.check(all(width and height for width, height in sizes), 'every image, the placeholder included, declares its display size', sizes)
        return {'htmlSha256': self.digest(result['html'].encode()), 'pngSha256': self.digest(assets[2][1]), 'maximumPixelError': maximum, 'sizes': sizes}

    def damaged(self, manifest, pdf, streams, sizes, directory):
        target = manifest['images'][2]
        offset, start = manifest['damage']['offset'], pdf.index(streams[2])
        self.check(manifest['damage']['image'] == target['id'] and start <= offset < start + len(streams[2]), 'the damaged byte belongs to the decoded image')
        data = bytearray(pdf)
        data[offset] = manifest['damage']['value']
        data = bytes(data)
        (directory / 'damaged.pdf').write_bytes(data)
        status, output = self.qpdf(directory / 'damaged.pdf')
        # Exit status 3: qpdf read the file and warns about data it could not decode.
        undecoded = set(re.findall(r'error decoding stream data for object (\d+) 0', output))
        self.check(status == 3 and undecoded == {str(target['object'])}, 'qpdf reads the PDF and cannot decode the damaged image stream only', {'status': status, 'objects': sorted(undecoded)})
        stream = data[start:start + len(streams[2])]
        self.check(self.markers(stream) == self.markers(streams[2]) and [offset for _, offset, _ in self.segments(stream)] == [offset for _, offset, _ in self.segments(streams[2])],
                   'the damage keeps every marker boundary of the JPEG')
        try:
            with Image.open(io.BytesIO(stream)) as image:
                image.load()
            refused = False
        except OSError:
            refused = True
        self.check(refused, 'Pillow refuses the damaged image: the negative control is a real decoding failure')
        result = self.convert(directory, data, 'import-images-damaged.pdf')
        assets = [(asset['mediaType'], base64.b64decode(asset['base64'], validate=True)) for asset in result['assets']]
        self.reused(manifest, assets, streams)
        ordered, images = self.images(result['html'])
        displayed = self.displayed(images)
        self.check([media for media, _ in displayed] == ['image/jpeg', 'image/jpeg', 'image/gif', 'image/gif'], 'the reused images are kept and the damaged image gets a placeholder', [media for media, _ in displayed])
        # Both placeholders are the same bytes: the result holds that asset once.
        self.check(displayed[2] == displayed[3] and assets == displayed[:3], 'displayed and downloadable images use identical bytes and media types')
        self.check([node.tag for node in ordered] == [tag.lower().replace('figure', 'img') for tag in STRUCTURE] and ordered[-1].text == manifest['pdf']['followingText'],
                   'the text around the damaged image is still converted')
        self.check([(node.attrib.get('width'), node.attrib.get('height')) for node in images] == sizes, 'the placeholder preserves the display size of the image', sizes)
        diagnostics = [(diagnostic['code'], diagnostic['message']) for diagnostic in result['diagnostics']]
        unreadable = [message for code, message in diagnostics if code == 'source-interpretation' and message.startswith(PLACEHOLDER)]
        self.check(len(unreadable) == 2 and unreadable[0] != BEYOND_BUDGET and unreadable[1] == BEYOND_BUDGET and [code for code, _ in diagnostics].count('image-placeholder') == 2,
                   'diagnostics report the damaged image, then the image beyond the budget', unreadable)
        return {'htmlSha256': self.digest(result['html'].encode()), 'damagedImageDiagnostic': unreadable[0]}

    def run(self):
        manifest = json.loads((ROOT / 'tests/Fixtures/import-images.json').read_text())
        path = ROOT / 'tests/Fixtures' / manifest['pdf']['path']
        pdf = path.read_bytes()
        alternatives, streams = self.source(manifest, pdf, path)
        with tempfile.TemporaryDirectory(prefix='import-fixture-') as temporary:
            self.report['complete'] = self.complete(manifest, pdf, alternatives, streams, Path(temporary))
            self.report['damaged'] = self.damaged(manifest, pdf, streams, self.report['complete']['sizes'], Path(temporary))
        self.report['limits'] = ['Reused JPEG data is compared byte for byte with its PDF stream, without the profile segment for the second image; the browsers decode it in tests/browser.cjs.',
                                 'The PNG is compared with Pillow/libjpeg. A refusal before decoding and a refusal after decoding give the same result here: the converter library tests tell them apart.',
                                 'One damaged Huffman table stands for unreadable image data; other failures are covered by the converter library.']
        self.report['status'] = 'pass'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--report', type=Path, required=True)
    parser.add_argument('--php', default='php')
    parser.add_argument('--qpdf', default='qpdf')
    args = parser.parse_args()
    validation = ImportFixtureValidation(args)
    try:
        validation.run()
    except Exception as error:
        validation.report.update({'status': 'fail', 'error': str(error), 'errorType': type(error).__name__})
    args.report.parent.mkdir(parents=True, exist_ok=True)
    args.report.write_text(json.dumps(validation.report, indent=2, ensure_ascii=False) + '\n')
    print(json.dumps({'status': validation.report['status'], 'checks': len(validation.report['checks']), 'report': str(args.report)}))
    return 0 if validation.report['status'] == 'pass' else 1


if __name__ == '__main__':
    sys.exit(main())
