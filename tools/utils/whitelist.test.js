import { isWhitelisted } from './whitelist.js';

describe('isWhitelisted utility', () => {
    const rules = [
        '/^data-.+$/',
        '/^aria-.+$/',
        'active',
        'open',
        'is-*',
        'has-*'
    ];

    test('matches exact strings', () => {
        expect(isWhitelisted('active', rules)).toBe(true);
        expect(isWhitelisted('open', rules)).toBe(true);
        expect(isWhitelisted('btn-primary', rules)).toBe(false);
    });

    test('matches regex patterns', () => {
        expect(isWhitelisted('data-modal', rules)).toBe(true);
        expect(isWhitelisted('aria-expanded', rules)).toBe(true);
        expect(isWhitelisted('data', rules)).toBe(false);
    });

    test('matches wildcard glob patterns', () => {
        expect(isWhitelisted('is-selected', rules)).toBe(true);
        expect(isWhitelisted('has-error', rules)).toBe(true);
        expect(isWhitelisted('item-is', rules)).toBe(false);
    });

    test('returns false for empty input or empty rules', () => {
        expect(isWhitelisted('', rules)).toBe(false);
        expect(isWhitelisted('active', [])).toBe(false);
    });
});
