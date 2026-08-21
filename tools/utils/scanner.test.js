import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { runScanAndBuildMapping } from './scanner.js';

describe('scanner integration (runScanAndBuildMapping)', () => {
    let tmpDir;

    beforeEach(async () => {
        tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'class-obf-test-'));
    });

    afterEach(async () => {
        if (tmpDir) {
            await fs.rm(tmpDir, { recursive: true, force: true });
        }
    });

    test('scans HTML, Blade, and CSS files and produces deterministic mapping', async () => {
        const bladeContent = '<div class="btn btn-primary active data-modal">Hello</div>';
        const cssContent = '.btn { color: red; } .card { padding: 10px; }';

        await fs.writeFile(path.join(tmpDir, 'test.blade.php'), bladeContent, 'utf8');
        await fs.writeFile(path.join(tmpDir, 'test.css'), cssContent, 'utf8');

        const res = await runScanAndBuildMapping({
            scanPaths: [tmpDir],
            extensions: ['.blade.php', '.css'],
            whitelist: ['active', '/^data-.+$/'],
            secret: 'test_secret',
            tokenLength: 8
        });

        expect(res.totalClasses).toBeGreaterThan(0);
        expect(res.whitelistedCount).toBe(2); // 'active' and 'data-modal'
        expect(res.mapping['btn']).toBeDefined();
        expect(res.mapping['btn-primary']).toBeDefined();
        expect(res.mapping['card']).toBeDefined();
        expect(res.mapping['active']).toBeUndefined();
        expect(res.mapping['data-modal']).toBeUndefined();
    });

    test('returns empty mapping if directory has no matching files', async () => {
        const res = await runScanAndBuildMapping({
            scanPaths: [tmpDir],
            extensions: ['.blade.php'],
            secret: 'test_secret'
        });

        expect(res.totalClasses).toBe(0);
        expect(res.whitelistedCount).toBe(0);
        expect(Object.keys(res.mapping).length).toBe(0);
    });
});
