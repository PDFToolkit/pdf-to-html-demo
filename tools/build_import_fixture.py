#!/usr/bin/env python3
"""Create the tagged PDF used to test the import of photographic JPEG images.

Development tool only. Runtime conversion never invokes Pillow. The PDF holds four
original images, one for each outcome of an image in the browser profile:

- a progressive JPEG whose Adobe APP14 segment carries application bytes after
  its transform, beside a JFIF segment, as image editors write them: reused as
  it is;
- a baseline JPEG with an ICC profile, as image libraries write them: reused
  without the profile, which a browser would apply and a PDF processor ignores;
- a small JPEG whose PDF Decode array reverses the colours: decoded in PHP. Its
  chroma is not subsampled: decoders choose different chroma upsampling filters,
  and full resolution lets tools/validate_import_fixture.py compare every sample;
- a larger JPEG with the same Decode array, whose samples exceed the instruction
  budget of the browser profile: refused before decoding, it keeps a placeholder.

The PDF syntax is written by hand here, independently of the PDFToolkit writer.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path
import struct

from PIL import Image, ImageCms, ImageDraw, ImageFont, ImageOps, features
import PIL

ROOT = Path(__file__).resolve().parents[1]
FIXTURES = ROOT / 'tests/Fixtures'
PDF, MANIFEST = FIXTURES / 'import-images.pdf', FIXTURES / 'import-images.json'
# src/Conversion/Converter.php: the instruction budget of the browser profile, checked by tests/image-conversion.php.
INSTRUCTION_BUDGET = 300000
INVERTED = [1, 0, 1, 0, 1, 0]


def encode(image, **options):
    buffer = io.BytesIO()
    image.save(buffer, format='JPEG', **options)
    return buffer.getvalue()


def artwork(width, height, title, palette):
    image = Image.new('RGB', (width, height))
    pixels = image.load()
    for y in range(height):
        for x in range(width):
            # A smooth original gradient: photographic enough to need every coefficient scan.
            pixels[x, y] = (40 + 180 * x // width, 60 + 150 * y // height, 200 - 120 * (x + y) // (width + height))
    draw = ImageDraw.Draw(image)
    for index, color in enumerate(palette):
        left = width // 12 + index * width // 6
        draw.ellipse((left, height // 2, left + width // 8, height // 2 + width // 8), fill=color, outline='#102030', width=2)
    draw.rectangle((4, 4, width - 5, height - 5), outline='#102030', width=3)
    draw.text((width // 12, height // 8), title, fill='#ffffff', font=ImageFont.load_default(size=max(14, height // 9)))
    return image


def segments(jpeg):
    """Yield (offset, marker, length) for every segment before the first scan."""
    at = 2
    while jpeg[at + 1] != 0xda:
        assert jpeg[at] == 0xff
        length = int.from_bytes(jpeg[at + 2:at + 4], 'big')
        yield at, jpeg[at + 1], length
        at += 2 + length


def progressive_with_extended_adobe():
    jpeg = encode(artwork(320, 200, 'Progressive', ('#f4b942', '#e4572e', '#17bebb', '#76b041', '#ffc914')), quality=85, subsampling=0, progressive=True)
    first = next(segments(jpeg))
    assert first[1] == 0xe0 and jpeg[first[0] + 4:first[0] + 9] == b'JFIF\x00'
    # Twelve defined bytes (transform 1: YCbCr), then twenty-four application bytes, as image editors write them.
    adobe = b'Adobe' + struct.pack('>HHHB', 100, 0xc000, 0, 1) + bytes((position * 37 + 11) % 256 for position in range(24))
    after = first[0] + 2 + first[2]
    jpeg = jpeg[:after] + b'\xff\xee' + struct.pack('>H', len(adobe) + 2) + adobe + jpeg[after:]
    assert any(marker == 0xc2 for _, marker, _ in segments(jpeg))
    return jpeg, len(adobe)


def profile():
    data = bytearray(ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes())
    # The header records its creation time: fix it so that the fixture is reproducible. No profile ID is set.
    data[24:36] = struct.pack('>6H', 2026, 12, 12, 0, 0, 0)
    assert data[84:100] == bytes(16) and int.from_bytes(data[0:4], 'big') == len(data)
    return bytes(data)


def baseline_with_profile():
    image = artwork(480, 320, 'Baseline with ICC', ('#2e294e', '#f46036', '#1b998b', '#c5d86d', '#e71d36'))
    jpeg = encode(image, quality=88, subsampling=0, icc_profile=profile())
    markers = [marker for _, marker, _ in segments(jpeg)]
    assert markers.count(0xe2) == 1 and 0xc0 in markers and 0xc2 not in markers
    # What the conversion must place in the HTML: the JPEG that the same encoder writes without a profile.
    without = encode(image, quality=88, subsampling=0)
    offset, length = next((offset, length) for offset, marker, length in segments(jpeg) if marker == 0xe2)
    assert jpeg[offset + 4:offset + 16] == b'ICC_PROFILE\x00' and jpeg[:offset] + jpeg[offset + 2 + length:] == without
    return jpeg, without, length - 16


def inverted(width, height, title, palette, **options):
    """A JPEG of the reversed artwork: the PDF Decode array restores it, which requires decoding."""
    jpeg = encode(ImageOps.invert(artwork(width, height, title, palette)), **options)
    markers = [marker for _, marker, _ in segments(jpeg)]
    assert 0xc0 in markers and 0xe2 not in markers and 0xe1 not in markers and 0xee not in markers
    return jpeg


def stream(data, entries=''):
    return b'<< /Length ' + str(len(data)).encode() + b' ' + entries.encode() + b'>>\nstream\n' + data + b'\nendstream'


def text(tag, mcid, size, y, line):
    assert all(32 <= ord(character) < 127 and character not in '()\\' for character in line)
    return f'/{tag} <</MCID {mcid}>> BDC BT /F1 {size} Tf 72 {y} Td ({line}) Tj ET EMC\n'


TITLE = 'Four photographic images in one tagged PDF'
FOLLOWING = 'This paragraph follows every image and stays text.'
IMAGE_OBJECTS = (18, 19, 20, 21)


def document(progressive, baseline, decoded, heavy):
    content = (
        text('H1', 0, 20, 742, TITLE)
        + text('P', 1, 11, 718, 'The first image is a progressive JPEG written the way image editors write them.')
        + '/Figure <</MCID 2>> BDC q 240 0 0 150 72 556 cm /Im1 Do Q EMC\n'
        + text('P', 3, 11, 538, 'The second image carries a colour profile and is reused without it.')
        + '/Figure <</MCID 4>> BDC q 240 0 0 160 72 366 cm /Im2 Do Q EMC\n'
        + text('P', 5, 11, 348, 'The third image has its colours reversed by the PDF and is decoded.')
        + '/Figure <</MCID 6>> BDC q 120 0 0 80 72 256 cm /Im3 Do Q EMC\n'
        + text('P', 7, 11, 238, 'The fourth image holds more samples than the browser profile decodes.')
        + '/Figure <</MCID 8>> BDC q 200 0 0 150 72 76 cm /Im4 Do Q EMC\n'
        + text('P', 9, 11, 56, FOLLOWING)
    ).encode('ascii')
    image = '/Type /XObject /Subtype /Image /Width {} /Height {} /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /DCTDecode '
    reversed_colours = '/Decode [' + ' '.join(map(str, INVERTED)) + '] '
    element = '<< /Type /StructElem /S /{} /P 7 0 R /Pg 3 0 R /K {} >>'
    figure = '<< /Type /StructElem /S /Figure /P 7 0 R /Pg 3 0 R /K {} /Alt ({}) /A << /O /Layout /BBox [{}] /Placement /Block >> >>'
    kids = ' '.join(f'{number} 0 R' for number in range(8, 18))
    objects = {
        1: b'<< /Type /Catalog /Pages 2 0 R /StructTreeRoot 5 0 R /MarkInfo << /Marked true >> /Lang (en-US) /ViewerPreferences << /DisplayDocTitle true >> >>',
        2: b'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        3: b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /StructParents 0 /Tabs /S /Resources << /Font << /F1 4 0 R >> /XObject << /Im1 18 0 R /Im2 19 0 R /Im3 20 0 R /Im4 21 0 R >> >> /Contents 6 0 R >>',
        4: b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
        5: b'<< /Type /StructTreeRoot /K 7 0 R /ParentTree 22 0 R /ParentTreeNextKey 1 >>',
        6: stream(content),
        7: f'<< /Type /StructElem /S /Document /P 5 0 R /K [{kids}] >>'.encode(),
        8: element.format('H1', 0).encode(),
        9: element.format('P', 1).encode(),
        10: figure.format(2, 'Five coloured discs on a gradient, encoded as a progressive JPEG.', '72 556 312 706').encode(),
        11: element.format('P', 3).encode(),
        12: figure.format(4, 'Five coloured discs on a gradient, encoded as a baseline JPEG with a colour profile.', '72 366 312 526').encode(),
        13: element.format('P', 5).encode(),
        14: figure.format(6, 'Five coloured discs on a gradient, stored with reversed colours.', '72 256 192 336').encode(),
        15: element.format('P', 7).encode(),
        16: figure.format(8, 'Five coloured discs on a gradient, too large for the browser profile.', '72 76 272 226').encode(),
        17: element.format('P', 9).encode(),
        18: stream(progressive, image.format(320, 200)),
        19: stream(baseline, image.format(480, 320)),
        20: stream(decoded, image.format(120, 80) + reversed_colours),
        21: stream(heavy, image.format(400, 300) + reversed_colours),
        22: f'<< /Nums [0 [{kids}]] >>'.encode(),
        23: f'<< /Title ({TITLE}) /Producer (PDFToolkit demo fixture builder) >>'.encode(),
    }
    assert IMAGE_OBJECTS == tuple(number for number, body in objects.items() if b'/Subtype /Image' in body)
    data, offsets = bytearray(b'%PDF-1.7\n%\xe2\xe3\xcf\xd3\n'), {}
    for number, body in objects.items():
        offsets[number] = len(data)
        data += str(number).encode() + b' 0 obj\n' + body + b'\nendobj\n'
    xref = len(data)
    data += b'xref\n0 ' + str(len(objects) + 1).encode() + b'\n0000000000 65535 f \n'
    for number in sorted(objects):
        data += b'%010d 00000 n \n' % offsets[number]
    data += b'trailer\n<< /Size ' + str(len(objects) + 1).encode() + b' /Root 1 0 R /Info 23 0 R >>\nstartxref\n' + str(xref).encode() + b'\n%%EOF\n'
    return bytes(data)


def fixture():
    progressive, adobe_bytes = progressive_with_extended_adobe()
    baseline, without_profile, profile_bytes = baseline_with_profile()
    decoded = inverted(120, 80, 'Decoded', ('#3d348b', '#f18701', '#7678ed', '#f35b04', '#f7b801'), quality=90, subsampling=0)
    heavy = inverted(400, 300, 'Beyond the budget', ('#264653', '#e76f51', '#2a9d8f', '#f4a261', '#e9c46a'), quality=70)
    assert 120 * 80 * 3 < INSTRUCTION_BUDGET // 4 and 400 * 300 < INSTRUCTION_BUDGET < 400 * 300 * 3
    pdf = document(progressive, baseline, decoded, heavy)
    # Tests damage the decoded image in memory: its first Huffman table then declares more codes than its segment holds.
    start = pdf.index(decoded)
    table = next(offset for offset, marker, _ in segments(decoded) if marker == 0xc4)
    described = lambda data: {'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
    manifest = {
        'schemaVersion': 1, 'license': 'MIT', 'artwork': 'Original PDFToolkit geometric illustrations; no third-party image or document.',
        'generator': 'tools/build_import_fixture.py',
        'tools': {'Pillow': PIL.__version__, 'libjpeg': features.version_codec('jpg'), 'littlecms2': features.version_module('littlecms2')},
        'pdf': {'path': PDF.name, 'title': TITLE, 'followingText': FOLLOWING, **described(pdf)},
        'instructionBudget': INSTRUCTION_BUDGET,
        'images': [
            {'id': 'progressive-adobe-extended', 'object': 18, 'width': 320, 'height': 200, 'adobeSegmentBytes': adobe_bytes,
             'outcome': 'reused', 'expectedMediaType': 'image/jpeg', 'expectedAsset': described(progressive), **described(progressive)},
            {'id': 'baseline-icc', 'object': 19, 'width': 480, 'height': 320, 'profileBytes': profile_bytes,
             'outcome': 'reused-without-profile', 'expectedMediaType': 'image/jpeg', 'expectedAsset': described(without_profile), **described(baseline)},
            {'id': 'reversed-colours', 'object': 20, 'width': 120, 'height': 80, 'pdfDecode': INVERTED,
             'outcome': 'decoded', 'expectedMediaType': 'image/png', 'maximumPixelError': 3, **described(decoded)},
            {'id': 'beyond-the-budget', 'object': 21, 'width': 400, 'height': 300, 'pdfDecode': INVERTED, 'samples': 400 * 300 * 3,
             'outcome': 'placeholder', 'expectedMediaType': 'image/gif', **described(heavy)},
        ],
        'damage': {'image': 'reversed-colours', 'offset': start + table + 5, 'value': 255,
                   'meaning': 'The count of one-bit codes of the first Huffman table; every marker boundary stays valid.'},
    }
    return pdf, json.dumps(manifest, indent=2) + '\n'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Compare the committed fixture with a fresh build instead of writing it.')
    arguments = parser.parse_args()
    pdf, manifest = fixture()
    if arguments.check:
        assert PDF.read_bytes() == pdf and MANIFEST.read_text() == manifest, 'The committed import fixture differs from a fresh build.'
        print('Verified the import fixture: ' + hashlib.sha256(pdf).hexdigest())
    else:
        PDF.write_bytes(pdf)
        MANIFEST.write_text(manifest)
        print('Wrote the import fixture: ' + hashlib.sha256(pdf).hexdigest())
