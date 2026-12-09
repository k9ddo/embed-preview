import http from 'node:http';
import https from 'node:https';
import { readFile } from 'node:fs/promises';
import { buildPreviewModel } from './parser.js';
import { renderPreviewHtml } from './render.js';

export function normalizeTarget(raw) {
  const target = String(raw || '').trim();
  if (!target) return '';
  if (/^https?:\/\//i.test(target)) return target;
  if (/^(localhost|127\.0\.0\.1)(:\d+)?(\/.*)?$/i.test(target)) {
    return `http://${target}`;
  }
  const looksLikeFile =
    /^(?:\.\.?[\\/]|[\\/]|[A-Za-z]:[\\/])/.test(target) || /\.html?$/i.test(target);
  if (!looksLikeFile && /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(:\d+)?(\/.*)?$/.test(target)) {
    return `https://${target}`;
  }
  return target;
}

function fetchHtml(targetUrl, redirectsLeft = 5) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(targetUrl);
    const transport = parsed.protocol === 'https:' ? https : http;
    const req = transport.request(
      parsed,
      {
        method: 'GET',
        maxHeaderSize: 65536,
        timeout: 10_000,
        headers: {
          'user-agent': 'Mozilla/5.0 (compatible; embed-preview/1.0; +https://github.com/k9ddo/embed-preview)',
          accept: 'text/html,application/xhtml+xml',
        },
      },
      (res) => {
        const status = res.statusCode || 0;
        if (status >= 300 && status < 400 && res.headers.location && redirectsLeft > 0) {
          res.resume();
          const nextUrl = new URL(res.headers.location, targetUrl).href;
          fetchHtml(nextUrl, redirectsLeft - 1).then(resolve, reject);
          return;
        }
        if (status < 200 || status >= 400) {
          res.resume();
          reject(new Error(`HTTP ${status} fetching ${targetUrl}`));
          return;
        }
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => resolve({ html: Buffer.concat(chunks).toString('utf8'), finalUrl: targetUrl }));
      },
    );
    req.on('timeout', () => {
      req.destroy(new Error(`Request timed out fetching ${targetUrl}`));
    });
    req.on('error', reject);
    req.end();
  });
}

export async function loadTargetModel(rawTarget) {
  const target = normalizeTarget(rawTarget);
  if (/^https?:\/\//i.test(target)) {
    const { html, finalUrl } = await fetchHtml(target);
    return buildPreviewModel(html, finalUrl);
  }
  const html = await readFile(target, 'utf8');
  return buildPreviewModel(html, `file://${target}`);
}

export async function handleRequest(req, res, defaultTarget = '') {
  const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');

  if (reqUrl.pathname === '/api/meta') {
    const target = normalizeTarget(reqUrl.searchParams.get('url') || defaultTarget || '');
    if (!target) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Enter a domain or URL, e.g. youtube.com or http://localhost:3000.' }));
      return;
    }
    try {
      const model = await loadTargetModel(target);
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(model, null, 2));
    } catch (err) {
      res.writeHead(502, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: err.cause?.message || err.message }));
    }
    return;
  }

  if (reqUrl.pathname === '/' || reqUrl.pathname === '/api/index') {
    let initialModel = null;
    let initialError = '';
    const initialTarget = normalizeTarget(reqUrl.searchParams.get('url') || defaultTarget || '');
    if (initialTarget) {
      try {
        initialModel = await loadTargetModel(initialTarget);
      } catch (err) {
        initialError = err.cause?.message || err.message;
      }
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(renderPreviewHtml(initialModel, { initialTarget, initialError }));
    return;
  }

  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('Not found');
}

export function createPreviewServer(defaultTarget = '') {
  return http.createServer((req, res) => handleRequest(req, res, defaultTarget));
}

export default function handler(req, res) {
  return handleRequest(req, res);
}
