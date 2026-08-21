# `class-obf-tools` Engine

The Node.js engine used by `laravel-class-obf` to scan templates, extract class tokens, apply whitelist filtering, and transform CSS stylesheets using PostCSS AST.

---

## 📁 Architecture & Utilities

- `obfuscate.js` — Main CLI entrypoint called by `php artisan classobf:build`.
- `utils/scanner.js` — File system walker (`glob`) for `.blade.php`, `.html`, `.vue`, `.js`, `.css`.
- `utils/collect-css.js` — PostCSS class extractor from stylesheet AST.
- `utils/collect-html.js` — `parse5` class attribute extractor from HTML/Blade templates.
- `utils/whitelist.js` — `picomatch` wildcard & regex evaluator for whitelist rules.
- `utils/transform-css.js` — PostCSS AST selector transformer.
- `utils/hash.js` — HMAC-SHA256 Base62 token generator.

---

## 🧪 Testing

Run Jest unit tests:

```bash
cd tools
npm install
npm test
```
