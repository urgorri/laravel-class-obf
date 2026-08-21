import fs from 'fs/promises';
import path from 'path';
import { glob } from 'glob';
import { collectFromCss } from './collect-css.js';
import { collectFromHtml } from './collect-html.js';
import { isWhitelisted } from './whitelist.js';
import { obfFor } from './hash.js';

/**
 * Scan target paths and extract/map classes.
 *
 * @param {object} options
 * @param {Array<string>} options.scanPaths
 * @param {Array<string>} options.extensions
 * @param {Array<string>} options.whitelist
 * @param {string} options.secret
 * @param {number} options.tokenLength
 * @returns {Promise<{ mapping: Record<string, string>, scannedFiles: string[], totalClasses: number, whitelistedCount: number, cssFiles: string[] }>}
 */
export async function runScanAndBuildMapping(options = {}) {
    const {
        scanPaths = [],
        extensions = ['.blade.php', '.html', '.css', '.js', '.vue'],
        whitelist = [],
        secret = 'default_secret',
        tokenLength = 8
    } = options;

    const allClasses = new Set();
    const scannedFiles = [];
    const cssFiles = [];

    for (const scanDir of scanPaths) {
        if (!scanDir) continue;

        try {
            const stat = await fs.stat(scanDir);
            if (!stat.isDirectory()) continue;
        } catch (_) {
            continue;
        }

        // Build pattern e.g. **/*.{blade.php,html,css,js,vue}
        const cleanExts = extensions.map(e => e.replace(/^\./, ''));
        const extPattern = cleanExts.length === 1 ? cleanExts[0] : `{${cleanExts.join(',')}}`;
        const pattern = path.join(scanDir, `**/*.${extPattern}`).replace(/\\/g, '/');

        const files = await glob(pattern, { nodir: true });

        for (const file of files) {
            scannedFiles.push(file);
            const content = await fs.readFile(file, 'utf8');
            const lowerFile = file.toLowerCase();

            if (lowerFile.endsWith('.css')) {
                cssFiles.push(file);
                const cssClasses = await collectFromCss(content);
                for (const c of cssClasses) allClasses.add(c);
            } else {
                const htmlClasses = collectFromHtml(content);
                for (const c of htmlClasses) allClasses.add(c);
            }
        }
    }

    const mapping = {};
    let whitelistedCount = 0;

    const sortedClasses = Array.from(allClasses).sort();

    for (const className of sortedClasses) {
        if (isWhitelisted(className, whitelist)) {
            whitelistedCount++;
            continue;
        }

        mapping[className] = obfFor(className, secret, tokenLength);
    }

    return {
        mapping,
        scannedFiles,
        cssFiles,
        totalClasses: sortedClasses.length,
        whitelistedCount
    };
}
