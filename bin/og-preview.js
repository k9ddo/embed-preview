#!/usr/bin/env node
import { createPreviewServer, loadTargetModel } from '../src/server.js';

const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith('-')) || '';
const jsonOnly = args.includes('--json');
const portIdx = args.indexOf('--port');
const port = portIdx !== -1 && args[portIdx + 1] ? Number.parseInt(args[portIdx + 1], 10) : 4173;

if (jsonOnly) {
  if (!target) {
    console.error('Usage: embed-preview <url-or-html-file> --json');
    process.exit(2);
  }
  const model = await loadTargetModel(target);
  console.log(JSON.stringify(model, null, 2));
  process.exit(0);
}

const server = createPreviewServer(target);
server.listen(port, '127.0.0.1', () => {
  console.log(`embed-preview running at http://127.0.0.1:${port}${target ? ` (initial target: ${target})` : ''}`);
});
