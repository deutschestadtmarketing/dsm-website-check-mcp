# dsm-website-check-mcp

[![deutschestadtmarketing/dsm-website-check-mcp MCP server](https://glama.ai/mcp/servers/deutschestadtmarketing/dsm-website-check-mcp/badges/score.svg)](https://glama.ai/mcp/servers/deutschestadtmarketing/dsm-website-check-mcp)

Open-source **Model Context Protocol (MCP) server** (hosted remote HTTPS endpoint and local stdio), **Cursor / Grok Marketplace plugin**, automation integrations (**Zapier**, **Asana**, **Activepieces**, **Grok Build**), **Chrome Extension (MV3)**, and **open research datasets** for the **Deutsche Stadtmarketing** Website, SEO, BFSG Accessibility & E-Mail Security Audit API.

- **Interactive Web Audit (Free, No Signup):** https://www.deutsche-stadtmarketing.de/digitalcheck/
- **BFSG Accessibility Check:** https://www.deutsche-stadtmarketing.de/kostenlose-barrierefreiheitspruefung/
- **E-Mail Security Check (SPF/DKIM/DMARC):** https://www.deutsche-stadtmarketing.de/e-mail-check/
- **Remote MCP Server (Streamable HTTP):** `https://www.deutsche-stadtmarketing.de/api/mcp.php`
- **REST API v1 & OpenAPI 3.1.0 Spec:** `https://www.deutsche-stadtmarketing.de/api/v1/openapi.json`
- **Services & Pricing:** https://www.deutsche-stadtmarketing.de/preise/

---

## What Is Included in This Repository

| Folder | Target Ecosystem | Purpose |
| --- | --- | --- |
| [`server.json`](./server.json), [`.github/workflows/publish-mcp-registry.yml`](./.github/workflows/publish-mcp-registry.yml) | **Official MCP Registry** | Registry entry `io.github.deutschestadtmarketing/dsm-website-check` for the remote server and the GitHub Actions workflow that publishes it |
| [`.cursor-plugin/plugin.json`](./.cursor-plugin/plugin.json), [`mcp.json`](./mcp.json), [`skills/`](./skills/), [`assets/`](./assets/) | **Cursor / Grok Marketplace** | Plugin manifest, remote HTTPS MCP server entry, audit skill (`dsm-website-audit`) and logo |
| `src/` (`dist/`) | **MCP (Claude Desktop, Cursor, Windsurf, VS Code, Codex)** | Local stdio MCP server exposing `dsm_website_check`, `dsm_bfsg_check`, and `dsm_mail_security_check` (optional; the hosted remote server offers the same tools) |
| [`zapier-app/`](./zapier-app/) | **Zapier Platform** | Full Zapier CLI app (`Run Website, SEO & BFSG Audit`), tests & EN/DE listing copy |
| [`asana-app/`](./asana-app/) | **Asana App Components** | Asana App Components manifest, OAuth 2.0 spec, live task widget payload & review copy |
| [`activepieces-piece/`](./activepieces-piece/) | **Activepieces Community Piece** | Upstream-ready `packages/pieces/community/dsm-website-check/` piece |
| [`grok-build/`](./grok-build/) | **Grok / xAI OpenAPI Plugin** | OpenAPI plugin manifest & EN/DE listing copy |
| [`chrome-extension/`](./chrome-extension/) | **Chrome Extension (MV3)** | Manifest V3 one-click popup extension with official DSM icons & minimal `activeTab` permission |
| [`github-datasets/`](./github-datasets/) | **Open Research Datasets** | Aggregated German AI-text benchmark (`n = 189` SMB websites, CC BY 4.0) & BFSG checklist |

---

## Remote MCP Server (HTTPS, recommended)

The same three tools run as a hosted, read-only MCP server. No installation, no API key:

```
https://www.deutsche-stadtmarketing.de/api/mcp.php
```

- **Transport:** MCP Streamable HTTP (JSON responses, JSON-RPC 2.0 with batch support). Protocol versions `2025-11-25`, `2025-06-18`, `2025-03-26` and `2024-11-05`.
- **Tools:** `dsm_website_check`, `dsm_bfsg_check`, `dsm_mail_security_check` (all `readOnlyHint: true`). Results come as Markdown text plus `structuredContent` with the full audit data and a link to the interactive report.
- **Authentication:** optional. Without a token, 10 tool calls per hour per IP are free (`initialize`, `tools/list` and `ping` do not count). An OAuth 2.0 access token or a DSM API key raises the limit.
- **Security:** only public `http(s)` targets on ports 80/443; private, loopback, link-local and reserved networks are blocked, with DNS pinning on every redirect hop. Nothing is stored.

### Cursor / Grok Marketplace plugin

This repository is a plugin as described in the [plugin reference](https://cursor.com/docs/reference/plugins):

| File | Purpose |
| --- | --- |
| [`.cursor-plugin/plugin.json`](./.cursor-plugin/plugin.json) | Manifest (`name: dsm-website-check`, version, author, logo) |
| [`mcp.json`](./mcp.json) | Remote MCP server entry with the public HTTPS URL (no local process) |
| [`skills/dsm-website-audit/SKILL.md`](./skills/dsm-website-audit/SKILL.md) | Skill: which tool to use when, how to read the result and how to present prioritized actions |
| [`assets/logo.svg`](./assets/logo.svg) | Plugin logo |

Install it from the marketplace, or add the server by hand to `.cursor/mcp.json` (Cursor) or any MCP client that supports remote servers:

```json
{
  "mcpServers": {
    "dsm-website-check": {
      "url": "https://www.deutsche-stadtmarketing.de/api/mcp.php"
    }
  }
}
```

### Claude, ChatGPT and other connectors

- **Claude (custom connector):** add `https://www.deutsche-stadtmarketing.de/api/mcp.php` as remote MCP server URL.
- **ChatGPT (developer mode connector):** use the same URL; authentication "No authentication" works, "OAuth" is supported as well (dynamic client registration).
- **Quick test with curl:**

```bash
curl -sS https://www.deutsche-stadtmarketing.de/api/mcp.php \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"dsm_mail_security_check","arguments":{"domain_or_url":"example.de"}}}'
```

### OAuth 2.0 (optional)

Clients that want their own rate limit per user can connect via OAuth 2.0 Authorization Code with PKCE (`S256`), refresh tokens and dynamic client registration (RFC 7591). Scope: `audit:read` (read-only website, SEO, BFSG and e-mail checks; no access to accounts or personal data).

| Metadata / endpoint | URL |
| --- | --- |
| Protected resource metadata (RFC 9728) | `https://www.deutsche-stadtmarketing.de/.well-known/oauth-protected-resource` |
| Authorization server metadata (RFC 8414) | `https://www.deutsche-stadtmarketing.de/.well-known/oauth-authorization-server` |
| Authorization endpoint | `https://www.deutsche-stadtmarketing.de/api/oauth/authorize.php` |
| Token endpoint | `https://www.deutsche-stadtmarketing.de/api/oauth/token.php` |
| Dynamic client registration | `https://www.deutsche-stadtmarketing.de/api/oauth/register.php` |

An invalid token is answered with `401` and `WWW-Authenticate: Bearer … resource_metadata="…/.well-known/oauth-protected-resource"`, so MCP clients can start the OAuth flow by themselves.

### Official MCP Registry

The remote server is listed in the [official MCP Registry](https://registry.modelcontextprotocol.io) as `io.github.deutschestadtmarketing/dsm-website-check`. MCP clients and sub-registries that read the registry pick it up from there.

```bash
curl -sS "https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.deutschestadtmarketing/dsm-website-check&version=latest"
```

The entry is defined in [`server.json`](./server.json) (schema `2025-12-11`, one `streamable-http` remote, no package). The workflow [`publish-mcp-registry.yml`](./.github/workflows/publish-mcp-registry.yml) validates the file, checks that the remote server answers `tools/list` and publishes via GitHub Actions OIDC, so no registry secret is stored in this repository.

To publish a new version, raise `version` in `server.json` (a published version cannot be changed), push to `main` and run:

```bash
gh workflow run publish-mcp-registry.yml --repo deutschestadtmarketing/dsm-website-check-mcp
```

---

## Local stdio MCP Server (optional)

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
- `DSM_API_BASE`: defaults to `https://www.deutsche-stadtmarketing.de/api/v1/check.php` (override e.g. to `http://127.0.0.1:8787/api/v1/check.php` for local testing).
- `DSM_API_KEY`: optional Bearer API key for higher rate limits (leave unset for the free public mode: 10 checks/hour per IP).

### 3. Available MCP Tools (identical in the remote server)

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
