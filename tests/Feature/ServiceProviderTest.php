<?php

namespace ClassObf\Tests\Feature;

use ClassObf\ClassObfManager;
use ClassObf\Tests\TestCase;

class ServiceProviderTest extends TestCase
{
    public function test_service_provider_binds_singleton_in_container(): void
    {
        $this->assertTrue($this->app->bound('classobf'));
        $instance = $this->app->make('classobf');

        $this->assertInstanceOf(ClassObfManager::class, $instance);
    }

    public function test_service_provider_aliases_class_name(): void
    {
        $instance = $this->app->make(ClassObfManager::class);

        $this->assertInstanceOf(ClassObfManager::class, $instance);
    }

    public function test_config_defaults_are_merged_correctly(): void
    {
        $config = config('classobf');

        $this->assertIsArray($config);
        $this->assertArrayHasKey('mode', $config);
        $this->assertArrayHasKey('token_length', $config);
        $this->assertArrayHasKey('whitelist', $config);
    }
}
