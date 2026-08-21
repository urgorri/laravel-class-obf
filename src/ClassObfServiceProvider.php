<?php

namespace ClassObf;

use ClassObf\Commands\BuildCommand;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\ServiceProvider;

class ClassObfServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->mergeConfigFrom(__DIR__.'/../config/classobf.php', 'classobf');

        $this->app->singleton('classobf', function ($app) {
            return new ClassObfManager($app['config']->get('classobf'));
        });

        $this->app->alias('classobf', ClassObfManager::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->publishes([
            __DIR__.'/../config/classobf.php' => config_path('classobf.php'),
        ], 'classobf-config');

        $this->registerBladeDirectives();

        if ($this->app->runningInConsole()) {
            $this->commands([
                BuildCommand::class,
            ]);
        }
    }

    /**
     * Register Blade compiler directives.
     */
    protected function registerBladeDirectives(): void
    {
        Blade::directive('cls', function (string $expression): string {
            return "<?php echo cls({$expression}); ?>";
        });

        Blade::directive('classObf', function (string $expression): string {
            return "<?php echo cls({$expression}); ?>";
        });
    }
}
