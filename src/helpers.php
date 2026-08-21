<?php

if (! function_exists('cls')) {
    /**
     * Obfuscate CSS class name(s).
     */
    function cls(string $class): string
    {
        if (app()->bound('classobf')) {
            return app('classobf')->obfuscate($class);
        }

        return $class;
    }
}

if (! function_exists('asset_obf')) {
    /**
     * Resolve path to obfuscated asset.
     */
    function asset_obf(string $path): string
    {
        if (app()->bound('classobf')) {
            return app('classobf')->resolveAsset($path);
        }

        return asset($path);
    }
}
