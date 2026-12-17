<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\Format;

/**
 * Lightweight image optimizer.
 * Attempts to use Intervention Image when available.
 * Falls back to plain storage when the package is absent or unsupported.
 */
class ImageOptimizer
{
    /**
     * Store and optionally resize an uploaded image.
     *
     * @param UploadedFile $file
     * @param string       $path      Storage path (e.g. 'website/services')
     * @param string       $disk
     * @param int          $maxWidth  Pixels — 0 means no resize
     * @param int          $quality   JPEG/WebP quality (1–100)
     * @return string  The stored file path relative to the disk root
     */
    public static function store(
        UploadedFile $file,
        string $path,
        string $disk = 'public',
        int $maxWidth = 0,
        int $quality = 82
    ): string {
        // Try Intervention Image if available
        if (class_exists(\Intervention\Image\Laravel\Facades\Image::class) && $maxWidth > 0) {
            try {
                $img = \Intervention\Image\Laravel\Facades\Image::read($file);

                // Only downscale — never upscale
                if ($img->width() > $maxWidth) {
                    $img->scaleDown(width: $maxWidth);
                }

                $format = match (strtolower((string) $file->getMimeType())) {
                    'image/png' => Format::PNG,
                    'image/webp' => Format::WEBP,
                    default => Format::JPEG,
                };
                $extension = match ($format) {
                    Format::PNG => 'png',
                    Format::WEBP => 'webp',
                    default => 'jpg',
                };
                $encoded = $img->encodeUsingFormat($format, quality: $quality);
                $filename = $path . '/' . uniqid('img_', true) . '.' . $extension;

                // Encode and store
                Storage::disk($disk)->put($filename, $encoded);

                return $filename;
            } catch (\Throwable $exception) {
                // Fall through to plain storage below
                Log::warning('Image optimization failed; storing the original upload.', [
                    'path' => $path,
                    'exception' => $exception,
                ]);
            }
        }

        // Plain storage fallback
        return $file->store($path, $disk);
    }
}
