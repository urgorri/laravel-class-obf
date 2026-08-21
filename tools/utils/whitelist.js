import picomatch from 'picomatch';

/**
 * Check if a given class name matches any rule in the whitelist array.
 * Rules can be:
 * - Exact string match: "active"
 * - Glob / wildcard pattern: "is-*" or "data-*"
 * - Regex pattern string: "/^aria-.+$/"
 *
 * @param {string} className
 * @param {Array<string>} whitelistRules
 * @returns {boolean}
 */
export function isWhitelisted(className, whitelistRules = []) {
    if (!className || !Array.isArray(whitelistRules) || whitelistRules.length === 0) {
        return false;
    }

    const trimmed = className.trim();

    for (const rule of whitelistRules) {
        if (typeof rule !== 'string' || !rule.trim()) continue;

        const r = rule.trim();

        // Check if rule is a regex literal string e.g. /^data-.+$/
        if (r.startsWith('/') && r.lastIndexOf('/') > 0) {
            const lastSlash = r.lastIndexOf('/');
            const pattern = r.slice(1, lastSlash);
            const flags = r.slice(lastSlash + 1);
            try {
                const regex = new RegExp(pattern, flags);
                if (regex.test(trimmed)) {
                    return true;
                }
            } catch (_) {
                // Ignore invalid regex string syntax gracefully
            }
            continue;
        }

        // Exact match
        if (r === trimmed) {
            return true;
        }

        // Glob / wildcard matching using picomatch
        if (r.includes('*') || r.includes('?')) {
            const isMatch = picomatch(r);
            if (isMatch(trimmed)) {
                return true;
            }
        }
    }

    return false;
}
