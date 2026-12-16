# Chrome Web Store Listing: DSM Website & BFSG Schnellcheck

## Store Metadata
- **Name (max 45 chars):** DSM Website & BFSG Schnellcheck
- **Summary (DE, max 132 chars):** Ein-Klick-Prüfung jeder Website auf SEO, KI-Lesbarkeit, HTTPS, Datenschutz, BFSG-Barrierefreiheit und SPF/DMARC/DKIM.
- **Category:** Developer Tools (Entwicklertools) / Productivity
- **Primary Language:** Deutsch (plus Englisch in der Beschreibung)
- **Official Website:** `https://www.deutsche-stadtmarketing.de/digitalcheck/`
- **Support URL:** `https://www.deutsche-stadtmarketing.de/kontakt/`
- **Privacy Policy URL:** `https://www.deutsche-stadtmarketing.de/datenschutzerklaerung/`

## Detailed Description (DE + EN)

### Deutsch
Prüfen Sie die aktuell geöffnete Unternehmenswebsite mit einem Klick direkt aus der Chrome-Symbolleiste, ohne Anmeldung und ohne Datenspeicherung.

**Was der DSM Website & BFSG Schnellcheck misst:**
- **Google & KI-Sichtbarkeit:** Titel, Meta-Beschreibung, H1-Struktur, Schema.org-Unternehmensdaten, XML-Sitemap, Unterseiten-SEO und ob KI-Suchhelfer (ChatGPT, Claude, Perplexity) die `robots.txt` lesen dürfen.
- **Technik & Sicherheit:** HTTPS, Weiterleitung von HTTP auf HTTPS, SSL-Zertifikatslaufzeit, HSTS, Server-Antwortzeit (TTFB), Handy-Viewport und moderne Bildformate (WebP/AVIF).
- **Recht & Datenschutz-Signale:** Links zu Impressum & Datenschutzerklärung, externe Google Fonts im Quelltext, aktive Tracking-Skripte, Einbettungen (YouTube/Maps) und Formular-Datenschutzhinweise.
- **BFSG-Barrierefreiheit (9 automatische Punkte):** Sprache (`lang`), Seitentitel, Alternativtexte, Linktexte, Formularbeschriftungen, Überschriften-Gliederung, Zoom-Sperre, `<main>`-Bereich und Link zur Erklärung zur Barrierefreiheit.
- **E-Mail-Sicherheit (DNS):** MX-Einträge, Mail-Anbieter, SPF (inkl. 10-Abfragen-Grenze nach RFC 7208), DMARC-Richtlinie, gängige DKIM-Selektoren, MTA-STS und BIMI.

Für den vollständigen interaktiven Bericht öffnet ein Klick den kostenlosen Digitalcheck unter https://www.deutsche-stadtmarketing.de/digitalcheck/.

---

### English
Audit the currently open website in one click for SEO, AI crawler access, HTTPS/TLS security, German GDPR signals, 9 automated BFSG/WCAG accessibility criteria, and SPF/DKIM/DMARC e-mail security, powered by Deutsche Stadtmarketing (`https://www.deutsche-stadtmarketing.de/digitalcheck/`).

## Chrome Web Store Privacy & Permission Justification

- **Single Purpose:** On-demand website audit (SEO, technical security, BFSG accessibility, and DNS e-mail security) for the user's active tab URL.
- **`activeTab` Permission Justification:** Required solely to read the URL of the active browser tab when the user explicitly clicks the extension icon. No background scripts, no tab history access, no page content injection.
- **Host Permission (`https://www.deutsche-stadtmarketing.de/*`):** Required solely to submit the user-selected URL to the Deutsche Stadtmarketing REST API (`/api/v1/check.php`).
- **Data Collection Disclosure:** Does **not** collect, store, or sell personally identifiable information, browsing history, cookies, or authentication credentials.
