<?php

declare(strict_types=1);

require dirname(__DIR__) . '/vendor/autoload.php';

use PDFToolkit\Demo\Conversion\ConversionInput;
use PDFToolkit\Demo\Conversion\Converter;
use PDFToolkit\Demo\Gallery\GalleryConversion;
use PDFToolkit\Demo\Gallery\ImageCaseFactory;
use PDFToolkit\Demo\Gallery\ImageFixtures;

/** Exercise actual encoded PDF streams through the shared native/browser profile. */
final class ImageConversionChecks
{
    /** Native references, for the filenames below: tests/browser.cjs expects the same values from WebAssembly. */
    private const string IMPORT_HTML_SHA256 = 'c7670823f3dd039d8890abd19d379ae59741568e676f4a4752002fe2bcf05fff';
    private const string DAMAGED_HTML_SHA256 = 'e55471601dba4dcda92c041a642c7be979107bedfe795740ef9cf6484936e13b';
    private const string PLACEHOLDER = 'An image could not be read and is replaced by a placeholder: ';

    private int $checks = 0;

    public function run(): void
    {
        $fixtures = (new ImageFixtures(dirname(__DIR__) . '/resources/images'))->read();
        $cases = [];
        foreach ($fixtures as $fixture) {
            $case = (new ImageCaseFactory())->create($fixture);
            $result = (new Converter())->convert(new ConversionInput($case->pdf, $case->id . '.pdf'))->jsonSerialize();
            $gallery = (new GalleryConversion())->convert($case);
            $this->check($result['html'] === $gallery->html, 'Native gallery and browser conversion profile return identical HTML.');
            $this->check(count($result['assets']) === 1 && $result['assets'][0]['mediaType'] === 'image/png', 'The encoded image is actually decoded into one PNG.');
            $bytes = base64_decode($result['assets'][0]['base64'], true);
            $this->check(is_string($bytes) && str_starts_with($bytes, "\x89PNG\r\n\x1a\n"), 'The returned asset contains real PNG bytes.');
            $this->check(str_contains($result['html'], 'data:image/png;base64,' . $result['assets'][0]['base64']), 'The displayed image and downloadable asset have identical bytes.');
            $this->check(str_contains($case->pdf, '/' . $case->expected['image']['filter']), 'The source contains the advertised PDF image filter.');
            $this->check(str_contains($case->pdf, $fixture->bytes), 'The source preserves the original encoded image stream.');
            $this->check(!str_contains($result['html'], '<script') && array_column($result['diagnostics'], 'code') === ['scripts-disabled'], 'No image fallback or active content hides a failed decode.');
            $cases[] = ['id' => $case->id, 'sourceSha256' => hash('sha256', $case->pdf), 'htmlSha256' => hash('sha256', $result['html']), 'pngSha256' => hash('sha256', $bytes)];
        }
        // The import checks run first, so that the reported count includes them.
        $import = $this->import();
        echo json_encode(['passed' => true, 'php' => PHP_VERSION, 'checks' => $this->checks, 'cases' => $cases, 'import' => $import], JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT) . "\n";
    }

    /**
     * Photographic JPEG files as image editors and image libraries write them, imported with the browser profile:
     * one image for each outcome, then the same document with one damaged image.
     *
     * @return array<string, string>
     */
    private function import(): array
    {
        $manifest = json_decode((string) file_get_contents(__DIR__ . '/Fixtures/import-images.json'), true, flags: JSON_THROW_ON_ERROR);
        $pdf = (string) file_get_contents(__DIR__ . '/Fixtures/import-images.pdf');
        [$progressive, $profiled, $decoded, $beyond] = $manifest['images'];
        $budget = self::PLACEHOLDER . 'Decoded image samples exceed the cumulative source instructions budget.';
        $this->check(hash('sha256', $pdf) === $manifest['pdf']['sha256'], 'The import fixture is the file its manifest records.');
        $this->check(substr_count($pdf, 'Adobe') === 1 && $progressive['adobeSegmentBytes'] > 12, 'The progressive JPEG carries application bytes after its Adobe transform.');
        $this->check(substr_count($pdf, "ICC_PROFILE\0") === 1 && $profiled['profileBytes'] > 0, 'The baseline JPEG embeds a colour profile.');
        $this->check($beyond['width'] * $beyond['height'] < $manifest['instructionBudget'] && $beyond['samples'] > $manifest['instructionBudget'], 'The last image holds more samples than the instruction budget of the profile.');
        $result = (new Converter())->convert(new ConversionInput($pdf, 'import-images.pdf'))->jsonSerialize();
        $this->check(array_column($result['assets'], 'mediaType') === array_column($manifest['images'], 'expectedMediaType'), 'Two JPEG images are reused, one is decoded into a PNG and one keeps a placeholder.');
        $assets = array_map(static fn (array $asset): string => (string) base64_decode($asset['base64'], true), $result['assets']);
        $this->check(hash('sha256', $assets[0]) === $progressive['sha256'], 'The editor-written JPEG keeps its exact bytes, application bytes included.');
        // Marker, length and the fourteen identification bytes leave with the profile.
        $this->check(hash('sha256', $assets[1]) === $profiled['expectedAsset']['sha256'] && strlen($assets[1]) === $profiled['bytes'] - $profiled['profileBytes'] - 18 && !str_contains($assets[1], 'ICC_PROFILE'), 'The profiled JPEG is reused without its profile segment.');
        $this->check(str_starts_with($assets[2], "\x89PNG\r\n\x1a\n") && unpack('Nwidth/Nheight', substr($assets[2], 16, 8)) === ['width' => $decoded['width'], 'height' => $decoded['height']], 'The decoded PNG keeps the sample dimensions of its JPEG.');
        $this->check(str_starts_with($assets[3], 'GIF8'), 'The image beyond the budget keeps a placeholder.');
        $this->check(array_column($result['diagnostics'], 'code') === ['source-interpretation', 'image-placeholder', 'scripts-disabled'] && $result['diagnostics'][0]['message'] === $budget, 'Only the image beyond the budget is reported.');
        $this->check(hash('sha256', $result['html']) === self::IMPORT_HTML_SHA256, 'The conversion is the one the browser acceptance checks expect from WebAssembly.');

        $damaged = $pdf;
        $damaged[$manifest['damage']['offset']] = chr($manifest['damage']['value']);
        $partial = (new Converter())->convert(new ConversionInput($damaged, 'import-images-damaged.pdf'))->jsonSerialize();
        $this->check(array_column($partial['assets'], 'mediaType') === ['image/jpeg', 'image/jpeg', 'image/gif'] && array_column($partial['assets'], 'base64') === [$result['assets'][0]['base64'], $result['assets'][1]['base64'], $result['assets'][3]['base64']], 'The reused images are unchanged and both placeholders share one asset.');
        $unreadable = array_values(array_filter(array_column($partial['diagnostics'], 'message'), static fn (string $message): bool => str_starts_with($message, self::PLACEHOLDER)));
        $this->check(count($unreadable) === 2 && $unreadable[0] !== $budget && $unreadable[1] === $budget && count(array_keys(array_column($partial['diagnostics'], 'code'), 'image-placeholder', true)) === 2, 'The damaged image is reported instead of rejecting the document, beside the image beyond the budget.');
        foreach ([$result, $partial] as $output) {
            $this->check(str_contains($output['html'], $manifest['pdf']['followingText']) && substr_count($output['html'], '<img ') === 4, 'The content around the four figures is converted.');
        }
        $this->check(hash('sha256', $partial['html']) === self::DAMAGED_HTML_SHA256, 'The partial conversion is the one the browser acceptance checks expect from WebAssembly.');
        return ['sourceSha256' => hash('sha256', $pdf), 'htmlSha256' => hash('sha256', $result['html']), 'pngSha256' => hash('sha256', $assets[2]), 'damagedHtmlSha256' => hash('sha256', $partial['html'])];
    }

    private function check(bool $condition, string $message): void
    {
        if (!$condition) {
            throw new \RuntimeException($message);
        }
        ++$this->checks;
    }
}

(new ImageConversionChecks())->run();
