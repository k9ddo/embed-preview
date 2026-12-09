import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPreviewModel } from '../src/parser.js';
import { renderPreviewHtml } from '../src/render.js';
import { normalizeTarget } from '../src/server.js';

test('buildPreviewModel resolves relative og:image and computes fix snippets', () => {
  const html = `
    <head>
      <title>Example Studio</title>
      <meta property="og:title" content="Example Studio" />
      <meta property="og:image" content="/og.jpg" />
    </head>
  `;
  const model = buildPreviewModel(html, 'https://example.com/work');
  assert.equal(model.image, 'https://example.com/og.jpg');
  assert.equal(model.domain, 'example.com');
  assert.ok(model.missing.includes('og:description'));
  assert.match(model.fixSnippet, /og:description/);
});

test('renderPreviewHtml renders Discord, X, and Google SERP panels safely', () => {
  const model = buildPreviewModel(
    `<head><title>Demo &amp; Co</title><meta name="theme-color" content="#6366f1" /></head>`,
    'https://example.com/',
  );
  const out = renderPreviewHtml(model);
  assert.match(out, /Discord/);
  assert.match(out, /Google Search/);
  assert.match(out, /#6366f1/);
  assert.match(out, /id="urlInput"/);
});

test('renderPreviewHtml supports null initial model for interactive URL entry', () => {
  const out = renderPreviewHtml(null);
  assert.match(out, /id="urlForm"/);
  assert.match(out, /id="themeBtn"/);
});

test('normalizeTarget adds https:// for bare domains and http:// for localhost', () => {
  assert.equal(normalizeTarget('youtube.com'), 'https://youtube.com');
  assert.equal(normalizeTarget('localhost:3000'), 'http://localhost:3000');
  assert.equal(normalizeTarget('https://example.com'), 'https://example.com');
  assert.equal(normalizeTarget('./dist/index.html'), './dist/index.html');
});
