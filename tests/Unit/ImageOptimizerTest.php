<?php

namespace Tests\Unit;

use App\Services\ImageOptimizer;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\Format;
use Intervention\Image\Laravel\Facades\Image;
use Tests\TestCase;

class ImageOptimizerTest extends TestCase
{
    public function test_it_resizes_and_encodes_pngs_with_the_matching_format(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->createWithContent(
            'logo.png',
            base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l9sAAAAASUVORK5CYII='),
        );

        $image = new class
        {
            public ?Format $encodedFormat = null;

            public array $encoderOptions = [];

            public ?int $scaledWidth = null;

            public function width(): int
            {
                return 400;
            }

            public function scaleDown(int $width): void
            {
                $this->scaledWidth = $width;
            }

            public function encodeUsingFormat(Format $format, mixed ...$options): string
            {
                $this->encodedFormat = $format;
                $this->encoderOptions = $options;

                return 'optimized image data';
            }
        };

        Image::shouldReceive('read')->once()->with($file)->andReturn($image);

        $path = ImageOptimizer::store($file, 'website/branding', 'public', 192, 85);

        $this->assertSame(192, $image->scaledWidth);
        $this->assertSame(Format::PNG, $image->encodedFormat);
        $this->assertSame(['quality' => 85], $image->encoderOptions);
        $this->assertStringEndsWith('.png', $path);
        $this->assertSame('optimized image data', Storage::disk('public')->get($path));
    }
}
