<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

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

                $ext      = strtolower($file->getClientOriginalExtension()) ?: 'jpg';
                $filename = $path . '/' . uniqid('img_', true) . '.' . $ext;

                // Encode and store
                Storage::disk($disk)->put($filename, $img->toJpeg($quality));

                return $filename;
            } catch (\Throwable) {
                // Fall through to plain storage below
            }
        }

        // Plain storage fallback
        return $file->store($path, $disk);
    }
}
