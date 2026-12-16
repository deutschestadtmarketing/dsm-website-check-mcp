# Grok / xAI Plugin Listing Copy: DSM Website, SEO & BFSG Audit

## Submission Metadata

- **Name:** DSM Website, SEO & BFSG Audit
- **Short Tagline (EN):** Instant SEO, AI-readiness, German BFSG accessibility & SPF/DKIM/DMARC audit for any public website.
- **Website URL:** `https://www.deutsche-stadtmarketing.de/digitalcheck/`
- **OpenAPI Spec URL:** `https://www.deutsche-stadtmarketing.de/api/v1/openapi.json`
- **Healthcheck URL:** `https://www.deutsche-stadtmarketing.de/api/v1/check.php?health=1`
- **Category:** Developer Tools / SEO & Marketing / Compliance
- **Developer:** Deutsche Stadtmarketing Gesellschaft mbH (`https://www.deutsche-stadtmarketing.de/`)
- **Privacy Policy:** `https://www.deutsche-stadtmarketing.de/datenschutzerklaerung/`
- **Support / Contact:** `https://www.deutsche-stadtmarketing.de/kontakt/` · `info@deutsche-stadtmarketing.de`

---

## English Listing Copy

### Description
**DSM Website, SEO & BFSG Audit** connects Grok directly to the deterministic website audit engine of **Deutsche Stadtmarketing** (`https://www.deutsche-stadtmarketing.de/digitalcheck/`). Pass any public website URL and get a structured 0–100 score, prioritized fixes, German BFSG/WCAG accessibility pre-check results, and DNS e-mail authentication checks (MX, SPF, DMARC, DKIM, MTA-STS, BIMI) in under two seconds.

### What it checks
1. **Google & AI Visibility (`digitalcheck`):** Title & meta description quality, H1 structure, Schema.org organization data, XML sitemap, AI search crawler permissions in `robots.txt` (ChatGPT, Claude, Perplexity), and subpage SEO checks.
2. **Technical Security & Performance (`digitalcheck`):** HTTPS & HTTP→HTTPS redirects, TLS certificate expiry, HSTS & security headers, server TTFB, mobile viewport, and modern WebP/AVIF image usage.
3. **German Legal & Privacy Signals (`digitalcheck`):** Impressum & privacy policy links, external Google Fonts detection, active tracking scripts before consent, third-party embeds, and form privacy notices.
4. **BFSG Accessibility Pre-Check (`bfsg`):** 9 machine-verifiable accessibility checks aligned with Germany's Barrierefreiheitsstärkungsgesetz (BFSG).
5. **E-Mail Security (`mail`):** MX provider detection, RFC 7208 SPF DNS lookup count (≤ 10 limit), DMARC policy, common DKIM selectors, MTA-STS, and BIMI.

### Example Prompts in Grok
- *"Audit `https://example.de` for SEO, German BFSG accessibility, and SPF/DMARC e-mail security using DSM Website Check."*
- *"Check if `https://example.de` blocks ChatGPT or Perplexity in robots.txt and whether it loads external Google Fonts."*
- *"Run an e-mail security check on `example.de` and tell me if SPF exceeds 10 DNS lookups or DMARC is missing."*

---

## Deutsche Beschreibung

### Beschreibung
**DSM Website, SEO & BFSG Audit** bindet die kostenfreie Prüf-Engine der **Deutsche Stadtmarketing** (https://www.deutsche-stadtmarketing.de/digitalcheck/) direkt als Werkzeug in Grok ein. Das Tool prüft öffentliche Websites auf Google- & KI-Lesbarkeit, HTTPS/Zertifikat/TTFB, DSGVO-Signale (u. a. Google Fonts & Tracking), neun automatisch prüfbare BFSG-Barrierefreiheitskriterien sowie MX, SPF, DMARC und DKIM im DNS.

Vollständiger Bericht im Browser: https://www.deutsche-stadtmarketing.de/digitalcheck/ · Pakete & Umsetzung: https://www.deutsche-stadtmarketing.de/preise/
