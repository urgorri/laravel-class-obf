<?php

namespace ClassObf\Tests\Unit;

use ClassObf\ClassObfManager;
use ClassObf\Tests\TestCase;
use Illuminate\Support\Facades\File;

class ClassObfManagerEdgeCasesTest extends TestCase
{
    public function test_it_handles_empty_or_whitespace_strings(): void
    {
        config(['classobf.mode' => 'production']);
        $manager = new ClassObfManager(config('classobf'));
        $manager->setMapping(['btn' => 'c111']);

        $this->assertEquals('', $manager->obfuscate(''));
        $this->assertEquals('   ', $manager->obfuscate('   '));
    }

    public function test_it_preserves_newlines_and_tabs_in_class_strings(): void
    {
        config(['classobf.mode' => 'production']);
        $manager = new ClassObfManager(config('classobf'));
        $manager->setMapping([
            'btn' => 'c111',
            'card' => 'c222',
        ]);

        $input = "btn\n\tcard";
        $expected = "c111\n\tc222";

        $this->assertEquals($expected, $manager->obfuscate($input));
    }

    public function test_it_loads_mapping_from_file_storage(): void
    {
        $tempPath = storage_path('app/test-mapping.json');
        File::ensureDirectoryExists(dirname($tempPath));
        File::put($tempPath, json_encode([
            'status' => 'ok',
            'mapping' => [
                'header' => 'c999',
            ],
        ]));

        config([
            'classobf.mode' => 'production',
            'classobf.mapping_path' => $tempPath,
        ]);

        $manager = new ClassObfManager(config('classobf'));

        $this->assertEquals('c999', $manager->obfuscate('header'));

        // Clean up
        if (File::exists($tempPath)) {
            File::delete($tempPath);
        }
    }

    public function test_it_handles_malformed_json_mapping_file_gracefully(): void
    {
        $tempPath = storage_path('app/bad-mapping.json');
        File::ensureDirectoryExists(dirname($tempPath));
        File::put($tempPath, 'INVALID JSON CONTENT');

        config([
            'classobf.mode' => 'production',
            'classobf.mapping_path' => $tempPath,
        ]);

        $manager = new ClassObfManager(config('classobf'));

        // Should fallback to original class string without throwing exception
        $this->assertEquals('btn', $manager->obfuscate('btn'));

        if (File::exists($tempPath)) {
            File::delete($tempPath);
        }
    }

    public function test_resolve_asset_swaps_path_when_public_build_file_exists(): void
    {
        config(['classobf.mode' => 'production']);
        $manager = new ClassObfManager(config('classobf'));

        $buildDir = public_path('build-obf');
        File::ensureDirectoryExists($buildDir);

        $testCssPath = $buildDir.'/app.css';
        File::put($testCssPath, '/* obfuscated css */');

        $url = $manager->resolveAsset('css/app.css');

        $this->assertStringContainsString('build-obf/app.css', $url);

        // Clean up
        if (File::exists($testCssPath)) {
            File::delete($testCssPath);
        }
    }
}
