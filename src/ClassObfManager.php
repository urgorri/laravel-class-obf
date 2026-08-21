<?php

namespace ClassObf;

use Illuminate\Support\Facades\File;

class ClassObfManager {
    /**
     * Cache for loaded mapping dictionary.
     *
     * @var array<string, string>|null
     */
    protected ?array $mapping = null;

    /**
     * Configuration options.
     *
     * @var array<string, mixed>
     */
    protected array $config;

    /**
     * Create a new ClassObfManager instance.
     *
     * @param array<string, mixed>|null $config
     */
    public function __construct(?array $config = null) {
        $this->config = $config ?? config('classobf', []);
    }

    /**
     * Get current operating mode ('dev' or 'production').
     *
     * @return string
     */
    public function getMode(): string {
        return (string) ($this->config['mode'] ?? 'dev');
    }

    /**
     * Check whether production obfuscation mode is enabled.
     *
     * @return bool
     */
    public function isEnabled(): bool {
        return $this->getMode() === 'production';
    }

    /**
     * Load mapping dictionary from storage.
     *
     * @return array<string, string>
     */
    public function getMapping(): array {
        if ($this->mapping !== null) {
            return $this->mapping;
        }

        $mappingPath = $this->config['mapping_path'] ?? storage_path('app/class-obf-mapping.json');

        if (File::exists($mappingPath)) {
            $content = File::get($mappingPath);
            $decoded = json_decode($content, true);
            if (is_array($decoded)) {
                $this->mapping = $decoded['mapping'] ?? $decoded;
                return $this->mapping;
            }
        }

        $this->mapping = [];
        return $this->mapping;
    }

    /**
     * Manually set or override mapping dictionary.
     *
     * @param array<string, string> $mapping
     * @return void
     */
    public function setMapping(array $mapping): void {
        $this->mapping = $mapping;
    }

    /**
     * Obfuscate a string of CSS class names.
     *
     * @param string $classes
     * @return string
     */
    public function obfuscate(string $classes): string {
        if (! $this->isEnabled() || trim($classes) === '') {
            return $classes;
        }

        $mapping = $this->getMapping();
        if (empty($mapping)) {
            return $classes;
        }

        // Split by whitespace while maintaining space delimiters
        $tokens = preg_split('/(\s+)/', $classes, -1, PREG_SPLIT_DELIM_CAPTURE);
        if ($tokens === false) {
            return $classes;
        }

        $result = '';
        foreach ($tokens as $token) {
            // Non-whitespace token
            if (trim($token) !== '') {
                $result .= $mapping[$token] ?? $token;
            } else {
                $result .= $token;
            }
        }

        return $result;
    }

    /**
     * Resolve asset path, routing to obfuscated asset build directory in production.
     *
     * @param string $path
     * @return string
     */
    public function resolveAsset(string $path): string {
        if (! $this->isEnabled()) {
            return asset($path);
        }

        $filename = basename($path);
        $obfBuildPath = 'build-obf/' . $filename;
        $publicPath = public_path($obfBuildPath);

        if (File::exists($publicPath)) {
            return asset($obfBuildPath);
        }

        return asset($path);
    }
}
