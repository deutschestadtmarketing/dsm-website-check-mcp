# Open Research Datasets & Checklists — Deutsche Stadtmarketing

Öffentliche, aggregierte Forschungsdaten und Praxisleitfäden der **Deutsche Stadtmarketing Gesellschaft mbH** (Krefeld, Deutschland) zur freien Nutzung mit Quellenangabe (**CC BY 4.0**).

> **Datenschutz-Hinweis:** Dieser Ordner enthält **ausschließlich bereits öffentlich publizierte, vollständig aggregierte Kennzahlen** und allgemeine Checklisten. Es sind keinerlei Kundendaten, Einzel-Domains, URLs oder personenbezogene Angaben enthalten.

---

## Enthaltene Dateien

### 1. [`ki-text-merkmale-2026.csv`](./ki-text-merkmale-2026.csv)
Aggregierte Ergebnisse der empirischen Messung **„KI-Texte erkennen: Was in Website-Texten auf KI hinweist und was nicht“** (Stand: November 2026).

- **Stichprobe Unternehmen (`n = 189`):** Startseiten von kleinen und mittleren Unternehmen aus sechs Branchen (Tischlereien, Friseure, Restaurants, Pflegedienste, Fahrradläden, Metallbauer) in Dresden, Düsseldorf, Krefeld und Leipzig aus OpenStreetMap (365 gezogene Adressen, 323 abrufbar, 189 mit mindestens 120 Wörtern und sechs Sätzen Fließtext auf der Startseite).
- **Vergleichsgruppe KI-Entwürfe (`n = 12`):** Startseiten aus zwei verbreiteten KI-Werkzeugen (November 2026) für eine Tischlerei, eine Steuerkanzlei, einen Pflegedienst und einen Metallbaubetrieb.
- **Kernergebnis:** Am stärksten trennten **Dreierreihen („X, Y und Z“)** — sie traten in **100 %** der KI-Entwürfe mit einem Median von **13,13 je 1.000 Wörter** auf, gegenüber **68,3 %** und **4,63 je 1.000 Wörter** auf Unternehmens-Startseiten (**2,84-fache Dichte**). Gedankenstriche, Kontrastformeln und die Satzlängen-Streuung (Median `0,462` vs. `0,447`) trennten auf Startseiten hingegen nicht zuverlässig.
- **Originalstudie:** https://www.deutsche-stadtmarketing.de/ki-texte-erkennen/

### 2. [`bfsg-schnellpruefung-checkliste.md`](./bfsg-schnellpruefung-checkliste.md)
Strukturierte Checkliste zur Barrierefreiheitsprüfung nach dem **Barrierefreiheitsstärkungsgesetz (BFSG)**:
- 3 Fragen zur gesetzlichen Anwendbarkeit (§ 2 Nr. 17 & 26, § 3 Abs. 3 BFSG)
- 9 maschinell prüfbare Kriterien auf der Startseite (synchron zum Online-BFSG-Check und der REST API v1)
- 5-Minuten-Test von Hand (Tastatur, 200 %-Zoom, Kontraste, Screenreader, Formularfehler)
- **Kostenloser Online-Check:** https://www.deutsche-stadtmarketing.de/kostenlose-barrierefreiheitspruefung/

---

## Zitierweise / How to Cite

### Text-Zitat (Deutsch)
> Deutsche Stadtmarketing Gesellschaft mbH (2026): *KI-Texte erkennen — Sprachmerkmale auf 189 Unternehmenswebsites im Vergleich zu KI-Entwürfen (November 2026)*. Abgerufen unter: https://www.deutsche-stadtmarketing.de/ki-texte-erkennen/

### Citation (English)
> Deutsche Stadtmarketing Gesellschaft mbH (2026). *Linguistic Indicators of AI-Generated Website Copy: Aggregated Benchmark of 189 German SMB Homepages vs. 12 AI Drafts (November 2026)*. Available at: https://www.deutsche-stadtmarketing.de/ki-texte-erkennen/

### BibTeX
```bibtex
@dataset{dsm_ki_text_merkmale_2026,
  author       = {{Deutsche Stadtmarketing Gesellschaft mbH}},
  title        = {KI-Texte erkennen: Aggregierte Sprachmerkmale auf 189 Unternehmenswebsites (November 2026)},
  year         = {2026},
  month        = nov,
  publisher    = {Deutsche Stadtmarketing Gesellschaft mbH},
  url          = {https://www.deutsche-stadtmarketing.de/ki-texte-erkennen/}
}
```

## Lizenz / License
Die Datensätze und Checklisten in `github-datasets/` stehen unter **Creative Commons Attribution 4.0 International (CC BY 4.0)** — freie Weiterverwendung bei Nennung von **Deutsche Stadtmarketing** mit Link auf die jeweilige Originalquelle.
