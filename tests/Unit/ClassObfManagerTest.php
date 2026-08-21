<?php

namespace ClassObf\Tests\Unit;

use ClassObf\ClassObfManager;
use ClassObf\Tests\TestCase;

class ClassObfManagerTest extends TestCase
{
    public function test_it_returns_original_classes_when_in_dev_mode(): void
    {
        config(['classobf.mode' => 'dev']);
        $manager = new ClassObfManager(config('classobf'));

        $this->assertEquals('btn btn-primary', $manager->obfuscate('btn btn-primary'));
    }

    public function test_it_obfuscates_classes_when_in_production_mode_with_mapping(): void
    {
        config(['classobf.mode' => 'production']);
        $manager = new ClassObfManager(config('classobf'));
        $manager->setMapping([
            'btn' => 'c1111111',
            'btn-primary' => 'c2222222',
        ]);

        $result = $manager->obfuscate('btn btn-primary active');

        // 'btn' -> 'c1111111', 'btn-primary' -> 'c2222222', 'active' unmapped -> 'active'
        $this->assertEquals('c1111111 c2222222 active', $result);
    }

    public function test_it_preserves_multiple_spaces(): void
    {
        config(['classobf.mode' => 'production']);
        $manager = new ClassObfManager(config('classobf'));
        $manager->setMapping([
            'btn' => 'c1111111',
            'card' => 'c3333333',
        ]);

        $result = $manager->obfuscate('btn   card');
        $this->assertEquals('c1111111   c3333333', $result);
    }

    public function test_it_resolves_asset_paths(): void
    {
        config(['classobf.mode' => 'dev']);
        $manager = new ClassObfManager(config('classobf'));

        $url = $manager->resolveAsset('css/app.css');
        $this->assertStringContainsString('css/app.css', $url);
    }
}
