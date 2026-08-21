<?php

namespace ClassObf\Tests\Unit;

use ClassObf\Tests\TestCase;

class HelpersTest extends TestCase
{
    public function test_cls_helper_returns_class_in_dev_mode(): void
    {
        config(['classobf.mode' => 'dev']);

        $this->assertEquals('btn btn-danger', cls('btn btn-danger'));
    }

    public function test_cls_helper_obfuscates_in_production_mode(): void
    {
        config(['classobf.mode' => 'production']);
        app('classobf')->setMapping([
            'btn' => 'c100',
            'btn-danger' => 'c200',
        ]);

        $this->assertEquals('c100 c200', cls('btn btn-danger'));
    }

    public function test_asset_obf_helper_returns_asset_url(): void
    {
        $url = asset_obf('js/app.js');
        $this->assertStringContainsString('js/app.js', $url);
    }
}
