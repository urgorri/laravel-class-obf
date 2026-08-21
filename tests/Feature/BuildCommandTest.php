<?php

namespace ClassObf\Tests\Feature;

use ClassObf\Tests\TestCase;

class BuildCommandTest extends TestCase {
    public function test_artisan_build_command_runs_successfully(): void {
        $this->artisan('classobf:build', ['--mode' => 'dev'])
             ->assertExitCode(0);
    }
}
