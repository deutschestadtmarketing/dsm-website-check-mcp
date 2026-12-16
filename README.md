# dsm-website-check-mcp

[![deutschestadtmarketing/dsm-website-check-mcp MCP server](https://glama.ai/mcp/servers/deutschestadtmarketing/dsm-website-check-mcp/badges/score.svg)](https://glama.ai/mcp/servers/deutschestadtmarketing/dsm-website-check-mcp)

Open-source **Model Context Protocol (MCP) server**, automation integrations (**Zapier**, **Asana**, **Activepieces**, **Grok Build**), **Chrome Extension (MV3)**, and **open research datasets** for the **Deutsche Stadtmarketing** Website, SEO, BFSG Accessibility & E-Mail Security Audit API.

- **Interactive Web Audit (Free, No Signup):** https://www.deutsche-stadtmarketing.de/digitalcheck/
- **BFSG Accessibility Check:** https://www.deutsche-stadtmarketing.de/kostenlose-barrierefreiheitspruefung/
- **E-Mail Security Check (SPF/DKIM/DMARC):** https://www.deutsche-stadtmarketing.de/e-mail-check/
- **REST API v1 & OpenAPI 3.1.0 Spec:** `https://www.deutsche-stadtmarketing.de/api/v1/openapi.json`
- **Services & Pricing:** https://www.deutsche-stadtmarketing.de/preise/

---

## What Is Included in This Repository

| Folder | Target Ecosystem | Purpose |
| --- | --- | --- |
| `src/` (`dist/`) | **MCP (Claude Desktop, Cursor, Windsurf, VS Code, Codex)** | Stdio MCP server exposing `dsm_website_check`, `dsm_bfsg_check`, and `dsm_mail_security_check` |
| [`zapier-app/`](./zapier-app/) | **Zapier Platform** | Full Zapier CLI app (`Run Website, SEO & BFSG Audit`), tests & EN/DE listing copy |
| [`asana-app/`](./asana-app/) | **Asana App Components** | Asana App Components manifest, OAuth 2.0 spec, live task widget payload & review copy |
| [`activepieces-piece/`](./activepieces-piece/) | **Activepieces Community Piece** | Upstream-ready `packages/pieces/community/dsm-website-check/` piece |
| [`grok-build/`](./grok-build/) | **Grok / xAI OpenAPI Plugin** | OpenAPI plugin manifest & EN/DE listing copy |
| [`chrome-extension/`](./chrome-extension/) | **Chrome Extension (MV3)** | Manifest V3 one-click popup extension with official DSM icons & minimal `activeTab` permission |
| [`github-datasets/`](./github-datasets/) | **Open Research Datasets** | Aggregated German AI-text benchmark (`n = 189` SMB websites, CC BY 4.0) & BFSG checklist |

---

## Quick Start: MCP Server

### 1. Build Locally
```bash
npm install
npm run build
```

### 2. Configure in Claude Desktop, Cursor, or VS Code
Add to your MCP configuration (`claude_desktop_config.json` or `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "dsm-website-check": {
      "command": "node",
      "args": ["/absolute/path/to/dsm-website-check-mcp/dist/index.js"],
      "env": {
        "DSM_API_BASE": "https://www.deutsche-stadtmarketing.de/api/v1/check.php"
      }
    }
  }
}
```

Optional environment variables:
- `DSM_API_BASE` — Defaults to `https://www.deutsche-stadtmarketing.de/api/v1/check.php` (override e.g. to `http://127.0.0.1:8787/api/v1/check.php` for local testing).
- `DSM_API_KEY` — Optional Bearer API key for higher rate limits (leave unset for the free public mode: 10 checks/hour per IP).

### 3. Available MCP Tools

1. **`dsm_website_check`**
   - Input: `{ "url": "https://example.de", "checks": ["digitalcheck", "bfsg", "mail"] }`
   - Output: Overall score (0–100), grade (A–F / German grade), top 5 prioritized findings, SEO & AI crawler readiness (`robots.txt`), HTTPS/TLS/HSTS/TTFB, German GDPR signals (Impressum, Datenschutz, Google Fonts, active trackers), 9 BFSG criteria, and MX/SPF/DMARC/DKIM diagnostics.
2. **`dsm_bfsg_check`**
   - Input: `{ "url": "https://example.de" }`
   - Output: Automated 9-point BFSG/WCAG accessibility pre-check (`lang`, `<title>`, `alt`, link labels, form labels, headings, zoom, `<main>`, accessibility statement link).
3. **`dsm_mail_security_check`**
   - Input: `{ "domain_or_url": "example.de" }`
   - Output: MX provider detection, SPF validation + RFC 7208 DNS lookup count (≤ 10), DMARC policy, common DKIM selectors, MTA-STS, and BIMI.

---

## Try It on Glama

This server is listed on [Glama](https://glama.ai/mcp/servers/deutschestadtmarketing/dsm-website-check-mcp). Before installing it, you can:

- browse its tools and check its quality score on the [listing page](https://glama.ai/mcp/servers/deutschestadtmarketing/dsm-website-check-mcp)
- test MCP servers online with the [MCP Inspector](https://glama.ai/mcp/inspector)

---

## REST API v1 Example

```bash
# Health check
curl -sS "https://www.deutsche-stadtmarketing.de/api/v1/check.php?health=1"

# Run full website audit
curl -sS -X POST "https://www.deutsche-stadtmarketing.de/api/v1/check.php" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.deutsche-stadtmarketing.de","checks":["digitalcheck","bfsg","mail"]}'
```

---

## Tests

```bash
# TypeScript compile & typecheck for MCP Server
npm run build

# Zapier action unit tests
npm run test:zapier
```

---

## About & License

Developed and maintained by **Deutsche Stadtmarketing Gesellschaft mbH** (Sollbrüggenstraße 52, 47800 Krefeld, Germany), Digitalagentur für kleine und mittlere Unternehmen in Deutschland, Österreich und der Schweiz.

- Code: **MIT License** ([`LICENSE`](./LICENSE))
- Aggregated datasets in `github-datasets/`: **CC BY 4.0** (attribution to *Deutsche Stadtmarketing* with link to source study)
