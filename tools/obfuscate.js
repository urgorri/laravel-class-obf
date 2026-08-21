#!/usr/bin/env node

import fs from 'fs/promises';
import path from 'path';
import { parseArgs } from 'node:util';
import { runScanAndBuildMapping } from './utils/scanner.js';
import { transformCss } from './utils/transform-css.js';

async function readStdin() {
    return new Promise((resolve) => {
        let data = '';
        process.stdin.on('data', chunk => { data += chunk; });
        process.stdin.on('end', () => resolve(data));
        // Timeout if no stdin after 100ms
        setTimeout(() => resolve(data), 100);
    });
}

async function main() {
    let rawConfig = {};

    try {
        const { values } = parseArgs({
            options: {
                config: { type: 'string', short: 'c' },
                secret: { type: 'string', short: 's' },
                mode: { type: 'string', short: 'm' },
                tokenLength: { type: 'string' },
                outDir: { type: 'string', short: 'o' },
                mappingPath: { type: 'string' }
            },
            strict: false
        });

        if (values.config) {
            try {
                if (values.config.startsWith('{')) {
                    rawConfig = JSON.parse(values.config);
                } else {
                    const content = await fs.readFile(values.config, 'utf8');
                    rawConfig = JSON.parse(content);
                }
            } catch (_) {}
        } else {
            const stdinData = await readStdin();
            if (stdinData && stdinData.trim().startsWith('{')) {
                try {
                    rawConfig = JSON.parse(stdinData.trim());
                } catch (_) {}
            }
        }

        // Apply CLI overrides if present
        if (values.secret) rawConfig.secret = values.secret;
        if (values.mode) rawConfig.mode = values.mode;
        if (values.tokenLength) rawConfig.token_length = parseInt(values.tokenLength, 10);
        if (values.outDir) rawConfig.out_dir = values.outDir;
        if (values.mappingPath) rawConfig.mapping_path = values.mappingPath;

    } catch (_) {}

    const secret = rawConfig.secret || process.env.CLASS_OBF_SECRET || 'default_secret';
    const tokenLength = parseInt(rawConfig.token_length || process.env.CLASS_OBF_TOKEN_LENGTH || '8', 10);
    const scanPaths = rawConfig.scan?.paths || [process.cwd()];
    const extensions = rawConfig.scan?.extensions || ['.blade.php', '.html', '.css', '.js', '.vue'];
    const whitelist = rawConfig.whitelist || [];
    const outDir = rawConfig.out_dir;
    const mappingPath = rawConfig.mapping_path;

    const buildResult = await runScanAndBuildMapping({
        scanPaths,
        extensions,
        whitelist,
        secret,
        tokenLength
    });

    const transformedCssFiles = [];

    if (outDir) {
        await fs.mkdir(outDir, { recursive: true });

        for (const cssFile of buildResult.cssFiles) {
            const content = await fs.readFile(cssFile, 'utf8');
            const transformed = await transformCss(content, buildResult.mapping);
            const fileName = path.basename(cssFile);
            const targetPath = path.join(outDir, fileName);

            await fs.writeFile(targetPath, transformed, 'utf8');
            transformedCssFiles.push(targetPath);
        }
    }

    if (mappingPath) {
        const mappingDir = path.dirname(mappingPath);
        await fs.mkdir(mappingDir, { recursive: true });

        const payload = JSON.stringify({
            status: "ok",
            secret_hash: secret.length,
            generated_at: new Date().toISOString(),
            mapping: buildResult.mapping
        }, null, 2);

        await fs.writeFile(mappingPath, payload, 'utf8');
    }

    const output = {
        status: "ok",
        mode: rawConfig.mode || 'production',
        total_files: buildResult.scannedFiles.length,
        total_classes: buildResult.totalClasses,
        whitelisted_count: buildResult.whitelistedCount,
        obfuscated_count: Object.keys(buildResult.mapping).length,
        css_transformed: transformedCssFiles.length,
        mapping: buildResult.mapping
    };

    console.log(JSON.stringify(output, null, 2));
}

main().catch(err => {
    console.error(JSON.stringify({ status: "error", error: err.message }));
    process.exit(1);
});
