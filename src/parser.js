const META_RE = /<meta\b([^>]*?)\/?>/gi;
const ATTR_RE = /([a-zA-Z_:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
const TITLE_RE = /<title\b[^>]*>([\s\S]*?)<\/title>/i;
const ICON_RE = /<link\b[^>]*rel\s*=\s*(?:"[^"]*\bicon\b[^"]*"|'[^']*\bicon\b[^']*'|icon)[^>]*>/i;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function decode(str) {
  return str.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (full, e) => {
    if (e.startsWith('#x') || e.startsWith('#X')) {
      const n = Number.parseInt(e.slice(2), 16);
      return Number.isFinite(n) ? String.fromCodePoint(n) : full;
    }
    if (e.startsWith('#')) {
      const n = Number.parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : full;
    }
    return ENTITIES[e.toLowerCase()] ?? full;
  });
}

function parseAttrs(raw) {
  const out = {};
  for (const m of raw.matchAll(ATTR_RE)) {
    out[m[1].toLowerCase()] = decode((m[2] ?? m[3] ?? m[4] ?? '').trim());
  }
  return out;
}

export function resolveUrl(maybeRelative, baseUrl) {
  if (!maybeRelative) return '';
  try {
    return baseUrl ? new URL(maybeRelative, baseUrl).href : maybeRelative;
  } catch {
    return maybeRelative;
  }
}

export function buildPreviewModel(html, sourceUrl = 'https://example.com') {
  const tags = {};
  for (const m of html.matchAll(META_RE)) {
    const attrs = parseAttrs(m[1]);
    const key = (attrs.property || attrs.name || '').toLowerCase();
    if (key && attrs.content !== undefined) tags[key] = attrs.content;
  }

  const titleMatch = html.match(TITLE_RE);
  const docTitle = titleMatch ? decode(titleMatch[1].trim()) : '';

  const title = tags['og:title'] || tags['twitter:title'] || docTitle || 'Untitled Page';
  const description = tags['og:description'] || tags['twitter:description'] || tags.description || '';
  const url = tags['og:url'] || sourceUrl;
  const rawImage = tags['og:image'] || tags['twitter:image'] || '';
  const image = resolveUrl(rawImage, url);
  const iconMatch = html.match(ICON_RE);
  const rawIcon = iconMatch ? parseAttrs(iconMatch[0]).href || '' : '/favicon.ico';
  const favicon = resolveUrl(rawIcon, url);
  const siteName = tags['og:site_name'] || (() => {
    try { return new URL(url).hostname; } catch { return 'example.com'; }
  })();
  const themeColor = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(tags['theme-color'] || '')
    ? tags['theme-color']
    : '#5865F2';
  const twitterCard = tags['twitter:card'] || (image ? 'summary_large_image' : 'summary');

  const missing = [];
  if (!tags['og:title']) missing.push('og:title');
  if (!tags['og:description']) missing.push('og:description');
  if (!tags['og:image']) missing.push('og:image');
  if (!tags['og:url']) missing.push('og:url');
  if (!tags['twitter:card']) missing.push('twitter:card');
  if (!tags['theme-color']) missing.push('theme-color');

  const fixSnippet = missing
    .map((tag) => {
      if (tag === 'theme-color') return '<meta name="theme-color" content="#0f172a" />';
      if (tag === 'twitter:card') return '<meta name="twitter:card" content="summary_large_image" />';
      return `<meta property="${tag}" content="..." />`;
    })
    .join('\n');

  return {
    sourceUrl,
    url,
    domain: siteName,
    title,
    description,
    image,
    favicon,
    themeColor,
    twitterCard,
    tags,
    missing,
    fixSnippet,
    score: Math.max(0, 100 - missing.length * 12),
  };
}
