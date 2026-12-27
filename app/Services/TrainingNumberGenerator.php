<?php

namespace App\Services;

use App\Models\TrainingSetting;
use Illuminate\Support\Facades\DB;

class TrainingNumberGenerator
{
    public function generateConfigured(string $settingKey, string $fallback, string $table, string $column): string
    {
        $format = TrainingSetting::current()->{$settingKey} ?: $fallback;

        return $this->generate($format, $table, $column);
    }

    public function generate(string $format, string $table, string $column): string
    {
        $year = now()->year;
        $number = 1;

        do {
            $candidate = str_replace(
                ['{YEAR}', '{NUMBER}'],
                [$year, str_pad((string) $number, 5, '0', STR_PAD_LEFT)],
                $format
            );
            $exists = DB::table($table)->where($column, $candidate)->exists();
            $number++;
        } while ($exists);

        return $candidate;
    }
}
