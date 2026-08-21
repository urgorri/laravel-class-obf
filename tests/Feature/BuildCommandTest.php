<?php

namespace ClassObf\Tests\Feature;

use ClassObf\Tests\TestCase;

class BuildCommandTest extends TestCase
{
    public function test_artisan_build_command_runs_successfully(): void
    {
        config([
            'classobf.mock_output' => [
                'status' => 'ok',
                'mode' => 'dev',
                'total_files' => 2,
                'total_classes' => 5,
                'whitelisted_count' => 1,
                'css_transformed' => 1,
                'mapping' => ['btn' => 'c111', 'card' => 'c222'],
            ],
        ]);

        $this->artisan('classobf:build', ['--mode' => 'dev'])
            ->assertExitCode(0);
    }
}
