<?php

namespace ClassObf\Tests\Feature;

use ClassObf\Tests\TestCase;
use Illuminate\Support\Facades\File;

class BuildCommandOptionsTest extends TestCase
{
    public function test_artisan_build_publishes_mapping_to_public_when_enabled(): void
    {
        $outDir = public_path('build-obf-test');

        config([
            'classobf.mode' => 'production',
            'classobf.publish_mapping_to_public' => true,
            'classobf.out_dir' => $outDir,
            'classobf.mock_output' => [
                'status' => 'ok',
                'mode' => 'production',
                'total_files' => 1,
                'total_classes' => 2,
                'whitelisted_count' => 0,
                'css_transformed' => 1,
                'mapping' => ['btn' => 'c111', 'card' => 'c222'],
            ],
        ]);

        $this->artisan('classobf:build', ['--mode' => 'production'])
            ->assertExitCode(0);

        $jsonFile = $outDir.'/mapping.json';
        $jsFile = $outDir.'/mapping.js';

        $this->assertTrue(File::exists($jsonFile));
        $this->assertTrue(File::exists($jsFile));

        // Clean up
        if (File::exists($outDir)) {
            File::deleteDirectory($outDir);
        }
    }
}
