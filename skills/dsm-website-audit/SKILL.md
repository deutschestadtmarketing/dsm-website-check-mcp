---
name: dsm-website-audit
description: Audit a public website for SEO and AI crawler readiness, technical security (HTTPS, TLS, HSTS, response time), German legal and GDPR signals (Impressum, privacy policy, Google Fonts, trackers), BFSG/WCAG accessibility and SPF/DKIM/DMARC e-mail security, then turn the result into prioritized actions. Use when the user asks to check, audit, review or compare a website or domain, asks about BFSG or accessibility compliance, Google or AI visibility, GDPR issues on a site, or why e-mails from a domain land in spam.
---

# DSM Website Audit

This skill uses the three read-only tools of the `dsm-website-check` MCP server (hosted by Deutsche Stadtmarketing at `https://www.deutsche-stadtmarketing.de/api/mcp.php`). All checks are deterministic HTTP and DNS checks of public data. Nothing is changed on the audited website and nothing is stored.

## Pick the right tool

| The user wants … | Tool | Arguments |
| --- | --- | --- |
| A general website check, SEO, AI visibility, GDPR, security, "how good is my website" | `dsm_website_check` | `{"url": "https://example.de"}` |
| Only some areas of the full audit | `dsm_website_check` | `{"url": "…", "checks": ["digitalcheck"]}` (any of `digitalcheck`, `bfsg`, `mail`) |
| Accessibility, BFSG, WCAG, Barrierefreiheit | `dsm_bfsg_check` | `{"url": "https://example.de"}` |
| E-mail deliverability, spam, SPF, DKIM, DMARC, MX | `dsm_mail_security_check` | `{"domain_or_url": "example.de"}` (an e-mail address works too) |

Rules:

1. Pass the address the user gave. A bare domain is fine; the server adds `https://`.
2. Call one tool per website. For a comparison of several websites, call the tool once per site, one after another.
3. Do not retry a check that returned an error for SSRF, DNS or an unreachable site. Explain the reason instead.
4. The free public mode allows 10 checks per hour per IP. If the tool reports the limit, tell the user and offer the browser link from the result (`report_url`) instead of retrying.

## Read the result

Each call returns a Markdown summary and `structuredContent` with the full data:

- `summary.score` (0 to 100), `summary.grade` (A to F) and `summary.grade_de`
- `summary.top_findings`: up to five open findings, already sorted by severity and impact, each with `finding` and `action`
- `digitalcheck.categories`: scores for Google & AI visibility (34 %), technology & security (22 %), legal & privacy (16 %), accessibility (16 %) and customer view (12 %)
- `bfsg.items`: nine automated accessibility criteria with status and detail
- `mail`: MX, SPF (including the RFC 7208 limit of 10 DNS lookups), DMARC policy, DKIM selectors, MTA-STS, BIMI
- `report_url`: the interactive report for this website

Finding texts are in German. Translate them when you answer in another language.

## Answer the user

1. Start with one sentence: score, grade and what it means for this website.
2. List the three to five most important actions, ordered by `severity` (error before warning) and `impact` (3 is highest). For each: what is wrong, why it matters, the concrete fix.
3. Mention what is already good in one short line, so the user sees the full picture.
4. Link the interactive report (`report_url`). For accessibility questions also link `https://www.deutsche-stadtmarketing.de/kostenlose-barrierefreiheitspruefung/`, for e-mail questions `https://www.deutsche-stadtmarketing.de/e-mail-check/`.

Keep these limits in mind and state them when relevant:

- The BFSG part is an automated pre-check of nine machine-testable criteria. Contrast, keyboard use and screen reader behaviour need a manual test; a passed pre-check is not proof of BFSG compliance.
- Legal signals (Impressum, privacy policy, trackers before consent) are technical indicators, not legal advice.
- DKIM is checked for common selectors only. "Not found" can mean the domain uses a different selector.
- The audit covers the start page and up to four important subpages, not the whole website.

## Example

User: "Check https://example-praxis.de before we launch."

1. Call `dsm_website_check` with `{"url": "https://example-praxis.de"}`.
2. Answer: "The site scores 72/100 (grade B, good basis). Fix these first: 1. Google Fonts are loaded from Google servers (GDPR risk): host the fonts locally. 2. … Already good: HTTPS, sitemap and AI crawler access. Full report: <report_url>"
