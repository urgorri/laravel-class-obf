<?php

namespace ClassObf\Tests;

use Orchestra\Testbench\TestCase as BaseTestCase;
use ClassObf\ClassObfServiceProvider;

abstract class TestCase extends BaseTestCase {
    /**
     * Get package providers.
     *
     * @param \Illuminate\Foundation\Application $app
     * @return array<int, class-string>
     */
    protected function getPackageProviders($app): array {
        return [
            ClassObfServiceProvider::class,
        ];
    }

    /**
     * Define environment setup.
     *
     * @param \Illuminate\Foundation\Application $app
     * @return void
     */
    protected function defineEnvironment($app): void {
        $app['config']->set('classobf.secret', 'test_secret_key');
        $app['config']->set('classobf.mode', 'dev');
        $app['config']->set('classobf.token_length', 8);
        $app['config']->set('classobf.mapping_path', storage_path('app/class-obf-mapping.json'));
        $app['config']->set('classobf.out_dir', public_path('build-obf'));
        $app['config']->set('classobf.whitelist', [
            '/^data-.+$/',
            '/^aria-.+$/',
            'active',
            'open',
            'is-*'
        ]);
    }
}
