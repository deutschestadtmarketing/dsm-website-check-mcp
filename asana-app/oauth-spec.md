# Asana OAuth 2.0 & App Components Technical Specification

This specification documents how **DSM Website & BFSG Audit** integrates with Asana's Developer Platform (`app.asana.com/0/my-apps`) and App Components framework, backed by the Deutsche Stadtmarketing REST API v1 (`https://www.deutsche-stadtmarketing.de/api/v1/check.php`).

---

## 1. Architecture Overview

1. **User installs app in Asana** (OAuth 2.0 authorization code flow).
2. **Task attachment / Entry Point / Rule Action:** Inside a task such as *"Website-Launch / Kunden-Audit"*, the user clicks **Add App → DSM Website & BFSG Audit** (or triggers an Asana Rule when moving a task into *"Pre-Launch QA"*).
3. **Modal Form / URL Lookup:** The user enters a public client URL (e.g., `https://kunde-beispiel.de`) or pastes a `https://www.deutsche-stadtmarketing.de/digitalcheck/` link.
4. **Backend Audit Call:** The Asana App Adapter invokes `POST https://www.deutsche-stadtmarketing.de/api/v1/check.php` with:
   ```json
   {
     "url": "https://kunde-beispiel.de",
     "checks": ["digitalcheck", "bfsg", "mail"]
   }
   ```
5. **Widget Rendering:** Asana requests the Widget Metadata endpoint whenever the task is opened, and renders `summary_with_details_v0` (see [`widget-payload-example.json`](./widget-payload-example.json)) showing Overall Score, BFSG Accessibility Pass Count, E-Mail Security (SPF/DMARC/DKIM), and Top Action Item — plus a direct link to the full browser audit.

---

## 2. OAuth 2.0 Flow (Asana Standards)

| Parameter | Value |
| --- | --- |
| Authorization Endpoint | `https://app.asana.com/-/oauth_authorize` |
| Token Endpoint | `https://app.asana.com/-/oauth_token` |
| Grant Type | `authorization_code` (with PKCE `S256` recommended) |
| Refresh Grant | `refresh_token` |
| Requested Scopes | Minimal (`default`, scoped strictly to reading/attaching widgets on user-selected tasks) |
| Redirect URI | `https://www.deutsche-stadtmarketing.de/api/asana/callback.php` (also the App Components Authentication URL) |
| Token Storage | None. The code is exchanged once to confirm the login (only if the client secret is configured), Asana tokens are discarded immediately |

### Required Auth Verification Checks
- Verify `state` parameter on OAuth callback (CSRF protection).
- Verify Asana's request signature header `X-Asana-Request-Signature` (HMAC-SHA256 using the Asana App Client Secret) on every App Component callback (`Get Form Metadata`, `On Submit`, `Get Widget Metadata`, `Lookup`, `Run Action`).
- Verify `expires_at` timestamp (reject replayed requests older than 5 minutes).

---

## 3. App Component Endpoints & Contracts

| Asana Component Hook | HTTP Method | Behavior |
| --- | --- | --- |
| **Attach Resource / Form Metadata** | `GET` | Returns modal form asking for `url` and `checks` (`all`, `bfsg`, `mail`). |
| **On Submit Callback** | `POST` | Validates URL against SSRF policy via `/api/v1/check.php`, creates an Asana resource attachment URL `https://www.deutsche-stadtmarketing.de/digitalcheck/?url=<encoded>`, returns `{ resource_name, resource_url }`. |
| **Get Widget Metadata** | `GET` | Runs the audit (cached 5 min per target; up to 24 h the last card is returned instantly and refreshed in the background) and maps it to `summary_with_details_v0` (see `widget-payload-example.json`). |
| **Rule Action (`Run DSM Audit`)** | `POST` | Reads URL from a mapped Asana custom field or task description, runs `/api/v1/check.php`, attaches the widget, and optionally posts a concise summary comment. |

---

## 3a. Live Endpoints (enter these in the Asana developer console)

| Console field | URL |
| --- | --- |
| OAuth redirect URL | `https://www.deutsche-stadtmarketing.de/api/asana/callback.php` |
| Authentication URL | `https://www.deutsche-stadtmarketing.de/api/asana/callback.php` |
| Modal form: Form metadata URL | `https://www.deutsche-stadtmarketing.de/api/asana/form.php` |
| Modal form: on submit (returned in the form metadata) | `https://www.deutsche-stadtmarketing.de/api/asana/attach.php` |
| Lookup: Resource attach URL | `https://www.deutsche-stadtmarketing.de/api/asana/attach.php` |
| Lookup: Resource typeahead URL | `https://www.deutsche-stadtmarketing.de/api/asana/lookup.php` |
| Widget: Widget metadata URL | `https://www.deutsche-stadtmarketing.de/api/asana/metadata.php` |
| Widget: Match URL pattern | `https:\/\/www\.deutsche-stadtmarketing\.de\/digitalcheck\/\?url=.*` |

Implementation: `dsm-website-final/public/api/asana/` (PHP 8.3). The request signature (`x-asana-request-signature`, HMAC-SHA256 with the client secret over the GET query string or the POST `data` field) and `expires_at` are enforced as soon as `/var/www/vhosts/deutsche-stadtmarketing.de/.dsm-asana.secret` exists (or env `DSM_ASANA_CLIENT_SECRET`). The authentication popup runs Asana OAuth with `state` (bound to an HttpOnly cookie) and PKCE `S256`, then calls `window.opener.postMessage("success", "https://app.asana.com")`. Rule actions are not implemented yet.

## 4. Data Minimization & Privacy (Asana App Review Readiness)

- **No customer PII stored:** The underlying API (`/api/v1/check.php`) audits only publicly reachable HTML and public DNS records (`MX`, `TXT`).
- **Strict SSRF protection:** Private IPs, `localhost`, cloud metadata endpoints (`169.254.169.254`), and non-HTTP(S) schemes are blocked with HTTP `400`.
- **No external AI billing leak:** All v1 checks are deterministic server-side checks; no task text or user data is forwarded to third-party LLMs.
- **Privacy Policy:** https://www.deutsche-stadtmarketing.de/datenschutzerklaerung/
- **Support Contact:** info@deutsche-stadtmarketing.de / https://www.deutsche-stadtmarketing.de/kontakt/
