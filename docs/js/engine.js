/**
 * Client-side ClassObf Engine for GitHub Pages Live Demo
 * Matches exact PHP ClassObfManager and Node transform-css logic.
 */
(function(window) {
  const BASE62_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

  function hashClass(secret, input, length) {
    length = length || 8;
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

  function isWhitelisted(className, patterns) {
    patterns = patterns || [];
    for (let i = 0; i < patterns.length; i++) {
      const trimmed = patterns[i].trim();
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

  function extractClasses(htmlSource, cssSource) {
    const classes = new Set();

    const htmlRegex = /(?:class|@cls)\s*=\s*["']([^"']+)["']|(?:@cls|@classObf)\s*\(\s*["']([^"']+)["']\s*\)|class=["']([^"']+)["']/g;
    let match;
    while ((match = htmlRegex.exec(htmlSource)) !== null) {
      const group = match[1] || match[2] || match[3];
      if (group) {
        group.split(/\s+/).forEach((c) => {
          const cleaned = c.trim().replace(/^['"]|['"]$/g, '');
          if (cleaned && /^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(cleaned)) {
            classes.add(cleaned);
          }
        });
      }
    }

    const cssRegex = /\.([a-zA-Z_][a-zA-Z0-9_-]*)/g;
    while ((match = cssRegex.exec(cssSource)) !== null) {
      const name = match[1];
      if (name) {
        classes.add(name);
      }
    }

    return Array.from(classes);
  }

  function buildMapping(classList, secret, length, whitelist) {
    length = length || 8;
    whitelist = whitelist || [];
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

    return { mapping: mapping, whitelisted: whitelisted, obfuscated: obfuscated };
  }

  function transformHtml(html, mapping, isProd) {
    let result = html;

    result = result.replace(/@cls\s*\(\s*["']([^"']+)["']\s*\)/g, function(fullMatch, content) {
      const tokens = content.split(/\s+/).filter(Boolean);
      if (isProd === false) {
        return tokens.join(' ');
      }
      return tokens.map(function(token) { return mapping[token] || token; }).join(' ');
    });

    result = result.replace(/class=["']([^"']+)["']/g, function(fullMatch, content) {
      if (isProd === false) return fullMatch;
      const obfuscated = content
        .split(/\s+/)
        .filter(Boolean)
        .map(function(token) { return mapping[token] || token; })
        .join(' ');
      return 'class="' + obfuscated + '"';
    });

    return result;
  }

  function transformCss(css, mapping, isProd) {
    if (isProd === false) return css;

    return css.replace(/\.([a-zA-Z_][a-zA-Z0-9_-]*)/g, function(fullMatch, className) {
      if (mapping[className]) {
        return '.' + mapping[className];
      }
      return fullMatch;
    });
  }

  window.ClassObfEngine = {
    hashClass: hashClass,
    isWhitelisted: isWhitelisted,
    extractClasses: extractClasses,
    buildMapping: buildMapping,
    transformHtml: transformHtml,
    transformCss: transformCss
  };

})(window);
