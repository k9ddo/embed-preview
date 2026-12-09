# embed-preview

**Preview how your site looks on Discord, X/Twitter, Threads, LinkedIn, and Google Search — locally, with an interactive URL bar.**

Zero runtime dependencies. Start the UI and paste any `https://` or `http://localhost:3000` URL right in the browser, or pass a URL/HTML file at startup.

## Quickstart

```bash
npx embed-preview
npx embed-preview http://localhost:3000 --port 4173
npx embed-preview https://example.com --json
```

## Features

- Interactive web UI with **URL input bar**, quick-test presets, and **Dark / Light theme toggle**
- Live embed previews for **Discord** (`theme-color` accent), **X/Twitter**, **Threads**, **LinkedIn**, and **Google SERP**
- Full extracted meta tags inspector + 1-click copyable `<meta>` fix snippets
- Built-in `/api/meta?url=...` JSON endpoint and `--json` CLI mode
- Zero dependencies (Node.js >= 20)

## License

MIT
