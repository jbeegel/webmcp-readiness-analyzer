# WebMCP Agentic Readiness Analyzer

> A business development pitch tool that audits any website for AI agent readiness — mapping every user action, scoring it, identifying blockers, and generating a fix roadmap.

![Grade: C — Agent-Possible](https://img.shields.io/badge/Example%20Score-C%20%E2%80%94%20Agent--Possible-f59e0b?style=flat-square)

---

## What It Does

Paste any URL. The tool calls Claude to analyze the site and returns:

- **Overall agent readiness score** (0–100) with letter grade
- **8–10 mapped user actions** — each scored on Executability, Discoverability, Auth, and Schema
- **Roadmap Matrix** — Quick Wins / Strategic Bets / Easy Fills / Reconsider quadrants
- **By Category** — averaged scores per action category
- **Infrastructure checklist** — 10 technical items (API, OAuth, OpenAPI spec, webhooks, llms.txt, etc.)
- **Export to CSV and JSON**

---

## Quickstart — GitHub Pages (No Build Step)

This is a **zero-dependency, single-file app**. No npm, no bundler needed.

### 1. Fork or clone

```bash
git clone https://github.com/YOUR_USERNAME/webmcp-analyzer.git
cd webmcp-analyzer
```

### 2. Enable GitHub Pages

1. Go to your repo → **Settings → Pages**
2. Source: **Deploy from a branch**
3. Branch: `main` / `(root)`
4. Save — your site will be live at `https://YOUR_USERNAME.github.io/webmcp-analyzer/`

### 3. Add your Anthropic API key

When the app loads, click **SET API KEY** in the top-right nav and paste your key. It's stored in `localStorage` on your device only.

Get a key at [console.anthropic.com](https://console.anthropic.com).

---

## ⚠️ CORS / API Key Security Note

The Anthropic API does **not** allow direct browser requests from arbitrary origins (CORS restriction). This tool works in two configurations:

### Option A — Local file (dev/demo use)
Open `index.html` directly in your browser (`file://`). The key is stored in localStorage. This works for demos and internal pitches.

### Option B — Proxy server (recommended for production)

Deploy a lightweight proxy that:
1. Receives requests from the frontend
2. Injects your API key server-side
3. Forwards to `https://api.anthropic.com/v1/messages`

Example with **Cloudflare Workers** (free tier):

```js
// worker.js
export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Allow-Methods': 'POST'
        }
      });
    }

    const body = await request.json();
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': YOUR_SECRET_API_KEY,      // set as Cloudflare secret
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(body)
    });

    const data = await resp.json();
    return new Response(JSON.stringify(data), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });
  }
};
```

Then update the fetch URL in `index.html`:
```js
// find this line:
const resp = await fetch('https://api.anthropic.com/v1/messages', {
// replace with:
const resp = await fetch('https://YOUR_WORKER.workers.dev/', {
// and remove the x-api-key header from the headers object
```

### Option C — Netlify / Vercel with a serverless function

Same concept as the Cloudflare Worker but using `/api/audit` as your function endpoint.

---

## File Structure

```
webmcp-analyzer/
├── index.html        ← entire app (React via CDN, no build step)
└── README.md
```

---

## Scoring Model

| Axis             | Weight |
|------------------|--------|
| Executability    | 35%    |
| Discoverability  | 25%    |
| Auth             | 25%    |
| Schema           | 15%    |

| Grade | Score   | Label           |
|-------|---------|-----------------|
| A     | 85–100  | Agent-Native    |
| B     | 70–84   | Agent-Friendly  |
| C     | 50–69   | Agent-Possible  |
| D     | 30–49   | Agent-Resistant |
| F     | 0–29    | Agent-Blocked   |

Most real-world sites score **25–55**.

---

## Action Categories

Authentication · Search & Discovery · Forms & Data Entry · Commerce & Transactions · Booking & Scheduling · Navigation & Wayfinding · Content Interaction · Account & Profile Management · Communication & Support · File & Media Operations · Data Export & Reporting · Configuration & Settings

---

## Tech Stack

- **React 18** — via CDN (no build step)
- **Claude claude-sonnet-4-20250514** — analysis engine
- **Geist** + **Courier Prime** — Google Fonts
- Zero npm dependencies

---

## License

MIT — use freely for client pitches, internal tools, and agency BD.
