import { transformCss } from './transform-css.js';

describe('transformCss AST selector rewriter', () => {
    const mapping = {
        'btn': 'c1111111',
        'btn-primary': 'c2222222',
        'card': 'c3333333'
    };

    test('replaces matching class names in simple selectors', async () => {
        const css = '.btn { color: red; } .btn-primary { background: blue; }';
        const out = await transformCss(css, mapping);

        expect(out).toContain('.c1111111 { color: red; }');
        expect(out).toContain('.c2222222 { background: blue; }');
    });

    test('preserves non-mapped class names and pseudoclasses', async () => {
        const css = '.btn-primary:hover:not(.active) .card {}';
        const out = await transformCss(css, mapping);

        expect(out).toContain('.c2222222:hover:not(.active) .c3333333 {}');
    });

    test('ignores keyframe rules', async () => {
        const css = '@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }';
        const out = await transformCss(css, mapping);

        expect(out).toContain('from { transform: rotate(0deg); }');
        expect(out).toContain('to { transform: rotate(360deg); }');
    });

    test('returns original CSS if mapping is empty', async () => {
        const css = '.btn { display: block; }';
        const out = await transformCss(css, {});

        expect(out).toBe(css);
    });
});
