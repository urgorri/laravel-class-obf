<?php

if (! function_exists('cls')) {
    /**
     * Obfuscate CSS class name(s).
     *
     * @param string $class
     * @return string
     */
    function cls(string $class): string {
        if (app()->bound('classobf')) {
            return app('classobf')->obfuscate($class);
        }

        return $class;
    }
}

if (! function_exists('asset_obf')) {
    /**
     * Resolve path to obfuscated asset.
     *
     * @param string $path
     * @return string
     */
    function asset_obf(string $path): string {
        if (app()->bound('classobf')) {
            return app('classobf')->resolveAsset($path);
        }

        return asset($path);
    }
}
