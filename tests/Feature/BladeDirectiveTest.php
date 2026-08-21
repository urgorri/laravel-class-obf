<?php

namespace ClassObf\Tests\Feature;

use ClassObf\Tests\TestCase;
use Illuminate\Support\Facades\Blade;

class BladeDirectiveTest extends TestCase
{
    public function test_cls_blade_directive_renders_correctly(): void
    {
        config(['classobf.mode' => 'production']);
        app('classobf')->setMapping([
            'card' => 'c888',
            'card-body' => 'c999',
        ]);

        $blade = "@cls('card card-body')";
        $compiled = Blade::compileString($blade);

        $this->assertEquals("<?php echo cls('card card-body'); ?>", $compiled);
    }

    public function test_class_obf_blade_directive_alias_works(): void
    {
        $blade = "@classObf('card')";
        $compiled = Blade::compileString($blade);

        $this->assertEquals("<?php echo cls('card'); ?>", $compiled);
    }
}
