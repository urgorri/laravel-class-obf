document.addEventListener('alpine:init', () => {
  Alpine.data('devApp', () => ({
    isProd: true,
    secret: 'my-app-secret-key-2026',
    length: 8,
    whitelist: 'data-*, is-*, active',
    inputTab: 'blade',
    outputTab: 'html',

    blade: `<div class="dashboard-card container shadow-lg">
  <div class="header-row flex items-center">
    <span class="@cls('badge active data-status')">Active</span>
  </div>
  <button class="@cls('btn btn-primary')">Submit</button>
</div>`,

    css: `.dashboard-card { padding: 1.5rem; background: #121212; border: 1px solid #27272a; border-radius: 8px; }
.container { max-width: 100%; margin: 0 auto; }
.shadow-lg { box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.5); }
.header-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; }
.flex { display: flex; }
.badge { padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 11px; font-weight: bold; }
.active { background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.3); }
.btn { padding: 0.5rem 1rem; border-radius: 6px; font-weight: 600; cursor: pointer; border: 1px solid #27272a; }
.btn-primary { background: #be123c; color: #ffffff; border-color: #e11d48; }
.btn-primary:hover { background: #e11d48; }`,

    outHtml: '',
    outCss: '',
    mapping: {},
    stats: { total: 0, obfuscated: 0, whitelisted: 0, saving: 0 },

    init() {
      this.update();
    },

    update() {
      if (!window.ClassObfEngine) return;
      const engine = window.ClassObfEngine;

      const wl = this.whitelist.split(',').map(s => s.trim()).filter(Boolean);
      const classes = engine.extractClasses(this.blade, this.css);
      const res = engine.buildMapping(classes, this.secret || 'secret', parseInt(this.length, 10), wl);

      this.mapping = res.mapping;
      this.outHtml = engine.transformHtml(this.blade, res.mapping, this.isProd);
      this.outCss = engine.transformCss(this.css, res.mapping, this.isProd);

      const rawBytes = classes.reduce((sum, c) => sum + c.length, 0);
      const obfBytes = res.obfuscated.reduce((sum, c) => sum + (res.mapping[c] ? res.mapping[c].length : c.length), 0);
      const saving = rawBytes > 0 ? Math.round(((rawBytes - obfBytes) / rawBytes) * 100) : 0;

      this.stats = {
        total: classes.length,
        obfuscated: res.obfuscated.length,
        whitelisted: res.whitelisted.length,
        saving: Math.max(0, saving)
      };

      // Inject compiled CSS into live preview style tag
      let styleTag = document.getElementById('live-preview-styles');
      if (!styleTag) {
        styleTag = document.createElement('style');
        styleTag.id = 'live-preview-styles';
        document.head.appendChild(styleTag);
      }
      styleTag.textContent = this.outCss;
    }
  }));
});
