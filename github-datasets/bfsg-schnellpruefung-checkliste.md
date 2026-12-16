# BFSG-Schnellprüfung: Checkliste für Unternehmenswebsites

Offene Praxischekliste der **Deutsche Stadtmarketing Gesellschaft mbH** für einen strukturierten Erstcheck von Websites nach dem **Barrierefreiheitsstärkungsgesetz (BFSG)** und den Web Content Accessibility Guidelines (**WCAG**).

- **Kostenloser Online-Schnelltest (ohne Anmeldung):** https://www.deutsche-stadtmarketing.de/kostenlose-barrierefreiheitspruefung/
- **Vollständiger Website-Digitalcheck:** https://www.deutsche-stadtmarketing.de/digitalcheck/
- **Umsetzung barrierefreier Websites:** https://www.deutsche-stadtmarketing.de/barrierefreie-websites/

> **Hinweis zur Aussagegrenze:** Ein automatischer Vorcheck erkennt typische technische Barrieren sofort, ersetzt jedoch keine manuelle Prüfung (Kontraste, Tastaturbedienung, Vorleseprogramme, Verständlichkeit) und stellt keine Konformitätsbescheinigung oder Rechtsberatung dar.

---

## Teil 1: Gilt das BFSG für meine Website? (3 Kernfragen)

Seit dem **28. Juni 2025** gilt das BFSG für Dienstleistungen im elektronischen Geschäftsverkehr (§ 2 Nr. 26 BFSG).

1. **Richtet sich die Website an Verbraucher (B2C)?**
   - *Nein:* Reine B2B-Angebote fallen nicht unter das BFSG.
2. **Schließen Verbraucher über die Website einen Vertrag (z. B. Online-Shop, verbindliche Termin- oder Leistungsbuchung)?**
   - *Nein:* Reine Informationswebsites ohne elektronischen Vertragsabschluss fallen nach dem Wortlaut regelmäßig nicht darunter (Grenzfälle bei Buchungs- oder Bestellformularen individuell prüfen).
3. **Hat das Unternehmen mindestens 10 Beschäftigte ODER mehr als 2 Millionen Euro Jahresumsatz und Bilanzsumme?**
   - *Nein:* Kleinstunternehmen (§ 2 Nr. 17, § 3 Abs. 3 BFSG) sind bei Dienstleistungen ausgenommen (nicht bei Produkten).

*Alle drei Fragen mit „Ja“ beantwortet? Dann greifen die BFSG-Anforderungen. Die rechtliche Einzelfallprüfung übernimmt eine Anwältin oder ein Anwalt.*

---

## Teil 2: Die 9 automatisch prüfbaren Kriterien der Startseite

Diese neun Kriterien prüft der kostenlose BFSG-Check von Deutsche Stadtmarketing (sowie die API `/api/v1/check.php` und das MCP-Tool `dsm_bfsg_check`) deterministisch im HTML-Dokument:

| Nr. | Kennung (`id`) | Prüfpunkt | Zielzustand | Typischer Fehler |
| --- | --- | --- | --- | --- |
| 1 | `sprache` | Sprache der Seite angegeben | `<html lang="de">` gesetzt | Fehlendes `lang`-Attribut führt zu falscher Aussprache im Screenreader. |
| 2 | `titel` | Seitentitel vorhanden | Nicht-leeres `<title>`-Element | Fehlender Seitentitel erschwert Orientierung in Tabs und Vorleseprogrammen. |
| 3 | `bilder` | Bilder mit Alternativtext | Jedes Inhaltsbild trägt sinnvolles `alt`-Attribut; Schmuckbilder `alt=""` oder `aria-hidden="true"` | Fehlendes `alt`-Attribut bei `<img>`-Elementen. |
| 4 | `links` | Links mit erkennbarem Ziel | Jeder `<a href>` hat sichtbaren Text, `aria-label`, `title`, Bild-`alt` oder SVG-`<title>` | Reine Icon-Links (Lupe, Social-Symbole, Pfeile) ohne Beschriftung. |
| 5 | `formulare` | Formularfelder beschriftet | Jedes sichtbare `<input>`, `<select>`, `<textarea>` mit `<label for>`, umgebendem `<label>` oder `aria-label` | Nur ein grauer `placeholder` ohne echtes Label. |
| 6 | `ueberschriften` | Überschriften gegliedert | Genau eine `<h1>`, lückenlose Stufung (`h1` → `h2` → `h3`) | Keine `<h1>`, mehrere `<h1>` oder übersprungene Ebenen (z. B. `h2` → `h4`). |
| 7 | `zoom` | Vergrößern erlaubt | Keine Sperre im `viewport`-Meta-Tag | `user-scalable=no` oder `maximum-scale < 2` blockiert Zoom am Smartphone. |
| 8 | `hauptbereich` | Hauptbereich ausgezeichnet | `<main>` oder `role="main"` vorhanden | Screenreader-Nutzer können nicht direkt zum Hauptinhalt springen. |
| 9 | `erklaerung` | Erklärung zur Barrierefreiheit verlinkt | Verweis auf Barrierefreiheits-/Zugänglichkeitserklärung im Menü oder Fußbereich | Kein erkennbarer Link zur gesetzlich geforderten Erklärung. |

---

## Teil 3: Der manuelle 5-Minuten-Test (ergänzend zum Vorcheck)

Was automatische Scanner nicht zuverlässig beurteilen können, prüfen Sie in fünf Minuten selbst:

- [ ] **Tabulatortaste:** In die Adresszeile klicken und mit `Tab` durch Menü, Links, Formular und Absenden-Knopf springen. Ist der Fokus-Rahmen jederzeit sichtbar? Ist jede Funktion ohne Maus erreichbar?
- [ ] **Vergrößerung auf 200 %:** Im Browser `Strg` + `+` bis 200 % vergrößern. Bleiben alle Texte lesbar, ohne dass Inhalte überlappen oder seitliches Scrollen nötig wird?
- [ ] **Kontraste prüfen:** Normaler Fließtext braucht nach WCAG 2.2 (SC 1.4.3) mindestens ein Kontrastverhältnis von **4,5 : 1** zum Hintergrund.
- [ ] **Vorlesen lassen:** Auf dem Smartphone VoiceOver (iOS) oder TalkBack (Android) aktivieren und über die Startseite wischen. Werden Bilder, Knöpfe und Formularfelder sinnvoll angesagt?
- [ ] **Formular leer absenden:** Nennt die Fehlermeldung in verständlichen Worten, welches Feld fehlt? Eine rein rote Umrandung genügt nicht.

---

## Zitierhinweis / Citation

**Deutsch:**
> Deutsche Stadtmarketing Gesellschaft mbH (2026): *BFSG-Schnellprüfung: Checkliste für Unternehmenswebsites*. Online verfügbar unter: https://www.deutsche-stadtmarketing.de/kostenlose-barrierefreiheitspruefung/

**English:**
> Deutsche Stadtmarketing Gesellschaft mbH (2026). *BFSG Accessibility Quick-Check Checklist for German Business Websites*. Available at: https://www.deutsche-stadtmarketing.de/kostenlose-barrierefreiheitspruefung/
