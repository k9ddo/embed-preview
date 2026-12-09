function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderPreviewHtml(model, opts = {}) {
  const initialJson = JSON.stringify(model ?? null).replace(/</g, '\\u003c');
  const initialTarget = esc(opts.initialTarget || model?.sourceUrl || '');
  const initialError = esc(opts.initialError || '');

  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>embed-preview</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2309090b' stroke='%233f3f46'/%3E%3Crect x='7' y='9' width='18' height='14' rx='3' fill='none' stroke='%23fafafa' stroke-width='2'/%3E%3Ccircle cx='12.5' cy='14.5' r='1.75' fill='%23fafafa'/%3E%3Cpath d='M9 21l4.5-4.5 3 3 2.5-2.5 4 4' fill='none' stroke='%23fafafa' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E" />
  <style>
    :root {
      --bg: #09090b;
      --surface: #111113;
      --surface-2: #18181b;
      --border: #27272a;
      --border-strong: #3f3f46;
      --text: #fafafa;
      --muted: #a1a1aa;
      --dim: #71717a;
      --cta-bg: #fafafa;
      --cta-fg: #09090b;
      --dot: rgba(255, 255, 255, 0.06);
      --good: #22c55e;
      --warn: #eab308;
    }
    html[data-theme="light"] {
      --bg: #fafafa;
      --surface: #ffffff;
      --surface-2: #f4f4f5;
      --border: #e4e4e7;
      --border-strong: #d4d4d8;
      --text: #09090b;
      --muted: #52525b;
      --dim: #71717a;
      --cta-bg: #09090b;
      --cta-fg: #fafafa;
      --dot: rgba(0, 0, 0, 0.06);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--text);
      -webkit-font-smoothing: antialiased;
    }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .topbar {
      position: sticky; top: 0; z-index: 20;
      background: var(--bg);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      max-width: 1280px; margin: 0 auto; padding: 12px 20px;
      display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between;
    }
    .brand { display: flex; align-items: center; gap: 9px; font-size: 14px; font-weight: 600; letter-spacing: -0.01em; }
    .brand-mark {
      width: 22px; height: 22px; border-radius: 6px;
      border: 1px solid var(--border-strong); background: var(--surface-2);
      display: grid; place-items: center; font-size: 11px; font-weight: 700;
    }
    .url-form { flex: 1; min-width: 260px; max-width: 580px; display: flex; gap: 8px; }
    .url-input {
      flex: 1; height: 36px; padding: 0 12px; border-radius: 8px;
      border: 1px solid var(--border); background: var(--surface); color: var(--text);
      font-size: 13px; outline: none; transition: border-color .15s;
    }
    .url-input:focus { border-color: var(--border-strong); }
    .btn {
      height: 36px; padding: 0 14px; border-radius: 8px;
      border: 1px solid var(--border); background: var(--surface); color: var(--text);
      font-size: 13px; font-weight: 500; cursor: pointer;
    }
    .btn:hover { border-color: var(--border-strong); background: var(--surface-2); }
    .btn-primary {
      background: var(--cta-bg); color: var(--cta-fg); border-color: transparent; font-weight: 600;
    }
    .btn-primary:hover { opacity: 0.9; background: var(--cta-bg); }
    .shell { max-width: 1280px; margin: 0 auto; padding: 20px; }
    .subbar {
      display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between;
      margin-bottom: 18px;
    }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .chip {
      padding: 4px 10px; border-radius: 6px; font-size: 12px;
      border: 1px solid var(--border); background: var(--surface); color: var(--muted);
      cursor: pointer;
    }
    .chip:hover, .chip.active { color: var(--text); border-color: var(--border-strong); background: var(--surface-2); }
    .workspace {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 340px;
      gap: 20px;
      align-items: start;
    }
    @media (max-width: 960px) {
      .workspace { grid-template-columns: 1fr; }
    }
    .stage {
      background-color: var(--surface);
      background-image: radial-gradient(var(--dot) 1px, transparent 1px);
      background-size: 16px 16px;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
    }
    .cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 16px;
    }
    .card-wrap {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px;
    }
    .card-label {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 11px; color: var(--dim); margin-bottom: 10px; font-weight: 500;
    }
    /* Authentic platform surfaces */
    .discord { background: #2b2d31; border-left: 4px solid #5865f2; border-radius: 4px; padding: 12px; color: #dbdee1; }
    .discord .site { font-size: 12px; color: #b5bac1; margin-bottom: 4px; }
    .discord .title { font-size: 14px; font-weight: 600; color: #00a8fc; margin-bottom: 4px; line-height: 1.35; }
    .discord .desc { font-size: 13px; color: #dbdee1; margin-bottom: 10px; line-height: 1.4; }
    .x-card { border: 1px solid #2f3336; border-radius: 14px; overflow: hidden; background: #000; color: #e7e9ea; }
    .x-card .meta { padding: 10px 12px; }
    .x-card .domain { font-size: 12px; color: #71767b; }
    .x-card .title { font-size: 14px; font-weight: 500; margin-top: 2px; line-height: 1.35; }
    .threads-card { border: 1px solid var(--border); border-radius: 12px; overflow: hidden; background: var(--surface-2); }
    .threads-card .meta { padding: 10px 12px; }
    .threads-card .domain { font-size: 12px; color: var(--dim); }
    .threads-card .title { font-size: 14px; font-weight: 600; margin-top: 2px; line-height: 1.35; }
    .linkedin-card { border: 1px solid #d0d7de; border-radius: 8px; overflow: hidden; background: #fff; color: #191919; }
    .linkedin-card .meta { padding: 10px 12px; background: #f3f2ef; }
    .linkedin-card .title { font-size: 14px; font-weight: 600; line-height: 1.35; }
    .linkedin-card .domain { font-size: 12px; color: #666; margin-top: 2px; }
    .serp { padding: 4px 2px; }
    .serp .url { font-size: 12px; color: var(--dim); margin-bottom: 3px; word-break: break-all; }
    .serp .title { font-size: 18px; color: #8ab4f8; margin-bottom: 4px; font-weight: 400; line-height: 1.3; }
    html[data-theme="light"] .serp .title { color: #1a0dab; }
    .serp .desc { font-size: 13px; color: var(--muted); line-height: 1.45; }
    .og-img { width: 100%; aspect-ratio: 1200 / 630; object-fit: cover; display: block; background: var(--surface-2); }
    .discord .og-img { border-radius: 4px; }
    .placeholder { display: grid; place-items: center; color: var(--dim); font-size: 12px; border: 1px dashed var(--border); }
    /* Right sidebar inspector */
    .inspector {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px;
      display: flex; flex-direction: column; gap: 16px;
    }
    .stat-row { display: flex; align-items: baseline; justify-content: space-between; border-bottom: 1px solid var(--border); padding-bottom: 12px; }
    .score-num { font-size: 26px; font-weight: 700; letter-spacing: -0.03em; }
    .status-pill { font-size: 12px; font-weight: 500; color: var(--good); }
    .status-pill.warn { color: var(--warn); }
    .kv-list {
      display: flex; flex-direction: column; gap: 6px; max-height: 400px; overflow-y: auto;
      padding-right: 4px;
      scrollbar-width: thin;
      scrollbar-color: var(--border-strong) transparent;
    }
    .kv-list::-webkit-scrollbar { width: 5px; }
    .kv-list::-webkit-scrollbar-track { background: transparent; }
    .kv-list::-webkit-scrollbar-thumb { background: var(--border); border-radius: 999px; }
    .kv-list::-webkit-scrollbar-thumb:hover { background: var(--border-strong); }
    .tag-filter {
      width: 100%; height: 30px; padding: 0 10px; border-radius: 6px;
      border: 1px solid var(--border); background: var(--surface-2); color: var(--text);
      font-size: 12px; outline: none; margin-bottom: 8px;
    }
    .tag-filter:focus { border-color: var(--border-strong); }
    .kv-item {
      font-size: 12px; padding: 8px 10px; border-radius: 8px;
      background: var(--surface-2); border: 1px solid transparent;
      transition: border-color .15s;
    }
    .kv-item:hover { border-color: var(--border); }
    .kv-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 3px; }
    .kv-key { color: var(--muted); font-size: 11px; font-weight: 600; }
    .kv-badge {
      font-size: 10px; padding: 1px 6px; border-radius: 4px;
      border: 1px solid var(--border); color: var(--dim); text-transform: uppercase;
    }
    .kv-val { color: var(--text); word-break: break-word; line-height: 1.45; font-size: 12px; }
    .kv-empty { color: var(--dim); font-style: italic; }
    .serp-head { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
    .serp-fav { width: 16px; height: 16px; border-radius: 4px; object-fit: contain; background: var(--surface-2); }
    pre {
      margin: 0; padding: 10px 12px; border-radius: 8px;
      background: var(--surface-2); border: 1px solid var(--border);
      font-size: 11px; white-space: pre-wrap; word-break: break-word; line-height: 1.5;
    }
    .error-box {
      padding: 10px 14px; border-radius: 8px; border: 1px solid rgba(239,68,68,.35);
      background: rgba(239,68,68,.08); color: #f87171; margin-bottom: 16px; font-size: 13px;
    }
    .empty-state {
      text-align: center; padding: 64px 20px; border-radius: 12px;
      background: var(--surface); border: 1px dashed var(--border); color: var(--muted); font-size: 14px;
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="2.5"></rect>
            <circle cx="8.5" cy="10.5" r="1.5"></circle>
            <path d="M5 17l4.5-4.5 3 3 2.5-2.5 4 4"></path>
          </svg>
        </span>
        <span>embed-preview</span>
      </div>
      <form class="url-form" id="urlForm">
        <input class="url-input mono" id="urlInput" type="text" placeholder="youtube.com, localhost:3000, or https://..." value="${initialTarget}" required />
        <button class="btn btn-primary" type="submit" id="submitBtn">Preview</button>
      </form>
      <button class="btn" id="themeBtn" type="button">Theme</button>
    </div>
  </header>

  <main class="shell">
    <div class="subbar">
      <div class="chips">
        <button class="chip" type="button" data-url="example.com">example.com</button>
        <button class="chip" type="button" data-url="youtube.com">youtube.com</button>
        <button class="chip" type="button" data-url="github.com/k9ddo/embed-preview">github.com/k9ddo/embed-preview</button>
      </div>
      <div class="chips" id="platformTabs">
        <button class="chip active" type="button" data-tab="all">All</button>
        <button class="chip" type="button" data-tab="discord">Discord</button>
        <button class="chip" type="button" data-tab="x">X</button>
        <button class="chip" type="button" data-tab="threads">Threads</button>
        <button class="chip" type="button" data-tab="linkedin">LinkedIn</button>
        <button class="chip" type="button" data-tab="serp">Google</button>
      </div>
    </div>

    <div id="errorBox" class="error-box" style="display:${initialError ? 'block' : 'none'}">${initialError}</div>
    <div id="app"></div>
  </main>

  <script>
    const INITIAL_MODEL = ${initialJson};
    let currentModel = INITIAL_MODEL;
    let activeTab = 'all';

    const root = document.documentElement;
    const savedTheme = localStorage.getItem('embed-preview-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') root.setAttribute('data-theme', savedTheme);

    document.getElementById('themeBtn').addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('embed-preview-theme', next);
    });

    function esc(v) {
      return String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    function imgMarkup(url) {
      return url
        ? '<img src="' + esc(url) + '" alt="OG preview" class="og-img" onerror="this.outerHTML=\\'<div class=\\\\\\'og-img placeholder\\\\\\'>Image failed to load</div>\\'" />'
        : '<div class="og-img placeholder">No og:image</div>';
    }

    function render(model) {
      currentModel = model;
      const app = document.getElementById('app');
      if (!model) {
        app.innerHTML = '<div class="empty-state">Enter any domain or URL above (for example <span class="mono">youtube.com</span> or <span class="mono">localhost:3000</span>) to inspect its social cards.</div>';
        return;
      }

      const img = imgMarkup(model.image);
      const cards = {
        discord: \`
          <article class="card-wrap">
            <div class="card-label"><span>Discord</span><span class="mono">\${esc(model.themeColor)}</span></div>
            <div class="discord" style="border-left-color:\${esc(model.themeColor)}">
              <div class="site">\${esc(model.domain)}</div>
              <div class="title">\${esc(model.title)}</div>
              <div class="desc">\${esc(model.description || 'No description')}</div>
              \${img}
            </div>
          </article>\`,
        x: \`
          <article class="card-wrap">
            <div class="card-label"><span>X / Twitter</span><span class="mono">\${esc(model.twitterCard)}</span></div>
            <div class="x-card">
              \${img}
              <div class="meta">
                <div class="domain">\${esc(model.domain)}</div>
                <div class="title">\${esc(model.title)}</div>
              </div>
            </div>
          </article>\`,
        threads: \`
          <article class="card-wrap">
            <div class="card-label"><span>Threads</span><span>Link Card</span></div>
            <div class="threads-card">
              \${img}
              <div class="meta">
                <div class="domain">\${esc(model.domain)}</div>
                <div class="title">\${esc(model.title)}</div>
              </div>
            </div>
          </article>\`,
        linkedin: \`
          <article class="card-wrap">
            <div class="card-label"><span>LinkedIn</span><span>Share Card</span></div>
            <div class="linkedin-card">
              \${img}
              <div class="meta">
                <div class="title">\${esc(model.title)}</div>
                <div class="domain">\${esc(model.domain)}</div>
              </div>
            </div>
          </article>\`,
        serp: \`
          <article class="card-wrap">
            <div class="card-label"><span>Google Search</span><span>SERP</span></div>
            <div class="serp">
              <div class="serp-head">
                \${model.favicon ? '<img src="' + esc(model.favicon) + '" alt="" class="serp-fav" onerror="this.style.display=\\'none\\'" />' : ''}
                <div class="url mono">\${esc(model.url)}</div>
              </div>
              <div class="title">\${esc(model.title)}</div>
              <div class="desc">\${esc(model.description || 'No meta description provided.')}</div>
            </div>
          </article>\`
      };

      const visibleCards = activeTab === 'all'
        ? Object.values(cards).join('')
        : (cards[activeTab] || '');

      const tagEntries = Object.entries(model.tags || {});
      function tagBadge(k) {
        if (k.startsWith('og:')) return 'OG';
        if (k.startsWith('twitter:')) return 'X';
        return 'META';
      }
      function renderTags(filter = '') {
        const q = filter.trim().toLowerCase();
        const filtered = q
          ? tagEntries.filter(([k, v]) => k.toLowerCase().includes(q) || String(v).toLowerCase().includes(q))
          : tagEntries;
        if (!filtered.length) return '<div class="kv-val kv-empty">No matching meta tags.</div>';
        return filtered
          .map(([k, v]) =>
            '<div class="kv-item">' +
              '<div class="kv-head"><span class="kv-key mono">' + esc(k) + '</span><span class="kv-badge">' + tagBadge(k) + '</span></div>' +
              '<div class="kv-val ' + (v ? '' : 'kv-empty') + '">' + (v ? esc(v) : '(empty)') + '</div>' +
            '</div>'
          )
          .join('');
      }

      app.innerHTML = \`
        <div class="workspace">
          <section class="stage">
            <div class="cards-grid">\${visibleCards}</div>
          </section>

          <aside class="inspector">
            <div class="stat-row">
              <div>
                <div style="font-size:11px;color:var(--dim);text-transform:uppercase;letter-spacing:.06em">Audit Score</div>
                <div class="score-num">\${model.score}<span style="font-size:14px;color:var(--dim);font-weight:500">/100</span></div>
              </div>
              <span class="status-pill \${model.missing.length ? 'warn' : ''}">
                \${model.missing.length ? model.missing.length + ' missing' : 'All core tags present'}
              </span>
            </div>

            \${model.missing.length ? \`
              <div>
                <div class="card-label" style="margin-bottom:6px">
                  <span>Suggested Fix</span>
                  <button class="chip" type="button" id="copyFix">Copy</button>
                </div>
                <pre class="mono">\${esc(model.fixSnippet)}</pre>
              </div>\` : ''}

            <div>
              <div class="card-label" style="margin-bottom:8px">
                <span>Detected Tags</span>
                <span class="mono">\${tagEntries.length}</span>
              </div>
              <input class="tag-filter mono" id="tagFilter" type="search" placeholder="Filter tags (og:, twitter:, ...)" />
              <div class="kv-list" id="tagList">\${renderTags()}</div>
            </div>
          </aside>
        </div>
      \`;

      const tagFilter = document.getElementById('tagFilter');
      if (tagFilter) {
        tagFilter.addEventListener('input', (e) => {
          document.getElementById('tagList').innerHTML = renderTags(e.target.value);
        });
      }

      const copyBtn = document.getElementById('copyFix');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          await navigator.clipboard.writeText(model.fixSnippet);
          copyBtn.textContent = 'Copied';
          setTimeout(() => (copyBtn.textContent = 'Copy'), 1400);
        });
      }
    }

    async function loadUrl(target) {
      const btn = document.getElementById('submitBtn');
      const errBox = document.getElementById('errorBox');
      errBox.style.display = 'none';
      btn.disabled = true;
      btn.textContent = 'Loading...';
      try {
        const res = await fetch('/api/meta?url=' + encodeURIComponent(target));
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch URL');
        history.replaceState(null, '', '/?url=' + encodeURIComponent(target));
        document.getElementById('urlInput').value = data.url || target;
        render(data);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.style.display = 'block';
      } finally {
        btn.disabled = false;
        btn.textContent = 'Preview';
      }
    }

    document.getElementById('urlForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('urlInput').value.trim();
      if (val) loadUrl(val);
    });

    document.querySelectorAll('.chip[data-url]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const url = chip.getAttribute('data-url');
        document.getElementById('urlInput').value = url;
        loadUrl(url);
      });
    });

    document.querySelectorAll('#platformTabs .chip').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#platformTabs .chip').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        activeTab = tab.getAttribute('data-tab');
        render(currentModel);
      });
    });

    render(INITIAL_MODEL);
  </script>
</body>
</html>`;
}
