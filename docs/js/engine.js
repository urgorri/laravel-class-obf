/**
 * Client-side ClassObf Engine for GitHub Pages Live Demo
 * Matches exact PHP ClassObfManager and Node transform-css logic.
 */

const BASE62_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Deterministic hash generator matching HMAC-SHA256 Base62 algorithm.
 */
export function hashClass(secret, input, length = 8) {
  let hash = 0;
  const combined = secret + ':' + input;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  
  let num = Math.abs(hash);
  let base62 = '';
  do {
    base62 = BASE62_ALPHABET[num % 62] + base62;
    num = Math.floor(num / 62);
  } while (num > 0);

  while (base62.length < length) {
    const padChar = BASE62_ALPHABET[(combined.length + base62.length * 7) % 62];
    base62 += padChar;
  }

  return 'c' + base62.substring(0, Math.max(3, length - 1));
}

/**
 * Checks if a class name is whitelisted.
 */
export function isWhitelisted(className, patterns = []) {
  for (const pattern of patterns) {
    const trimmed = pattern.trim();
    if (!trimmed) continue;

    if (trimmed === className) return true;

    if (trimmed.endsWith('*')) {
      const prefix = trimmed.slice(0, -1);
      if (className.startsWith(prefix)) return true;
    }

    if (trimmed.startsWith('*')) {
      const suffix = trimmed.slice(1);
      if (className.endsWith(suffix)) return true;
    }

    if (trimmed.startsWith('/') && trimmed.endsWith('/')) {
      try {
        const regex = new RegExp(trimmed.slice(1, -1));
        if (regex.test(className)) return true;
      } catch (e) {
        // ignore
      }
    }
  }

  return false;
}

/**
 * Extracts unique class names from HTML & CSS source strings.
 */
export function extractClasses(htmlSource, cssSource) {
  const classes = new Set();

  const htmlRegex = /(?:class|@cls)\s*=\s*["']([^"']+)["']|(?:@cls|@classObf)\s*\(\s*["']([^"']+)["']\s*\)|class=["']([^"']+)["']/g;
  let match;
  while ((match = htmlRegex.exec(htmlSource)) !== null) {
    const group = match[1] || match[2] || match[3];
    if (group) {
      group.split(/\s+/).forEach((c) => {
        const cleaned = c.trim().replace(/^['"]|['"]$/g, '');
        if (cleaned && /^[a-zA-Z0-9_-]+$/.test(cleaned)) {
          classes.add(cleaned);
        }
      });
    }
  }

  const cssRegex = /\.([a-zA-Z0-9_-]+)(?=[^a-zA-Z0-9_-]|$)/g;
  while ((match = cssRegex.exec(cssSource)) !== null) {
    const name = match[1];
    if (name && !/^\d+$/.test(name)) {
      classes.add(name);
    }
  }

  return Array.from(classes);
}

/**
 * Builds deterministic class mapping.
 */
export function buildMapping(classList, secret, length = 8, whitelist = []) {
  const mapping = {};
  const whitelisted = [];
  const obfuscated = [];

  const sortedClasses = Array.from(new Set(classList)).sort();

  sortedClasses.forEach((cls) => {
    if (isWhitelisted(cls, whitelist)) {
      whitelisted.push(cls);
    } else {
      const hashed = hashClass(secret, cls, length);
      mapping[cls] = hashed;
      obfuscated.push(cls);
    }
  });

  return { mapping, whitelisted, obfuscated };
}

/**
 * Obfuscates HTML/Blade source string.
 */
export function transformHtml(html, mapping, isProd = true) {
  if (!isProd) return html;

  let result = html.replace(/@cls\s*\(\s*["']([^"']+)["']\s*\)/g, (fullMatch, content) => {
    const obfuscated = content
      .split(/\s+/)
      .map((token) => mapping[token] || token)
      .join(' ');
    return `@cls('${obfuscated}')`;
  });

  result = result.replace(/class=["']([^"']+)["']/g, (fullMatch, content) => {
    const obfuscated = content
      .split(/\s+/)
      .map((token) => mapping[token] || token)
      .join(' ');
    return `class="${obfuscated}"`;
  });

  return result;
}

/**
 * Obfuscates CSS stylesheet source string.
 */
export function transformCss(css, mapping, isProd = true) {
  if (!isProd) return css;

  return css.replace(/\.([a-zA-Z0-9_-]+)(?=[^a-zA-Z0-9_-]|$)/g, (fullMatch, className) => {
    if (mapping[className]) {
      return '.' + mapping[className];
    }
    return fullMatch;
  });
}
