# DokuArchiv

Digitales Dokumenten-Management mit KI-Analyse. PDFs reinwerfen, automatisch erkennen, archivieren, Garantie tracken, Laborwerte verfolgen.

## Features

- **PDF Upload** per Drag & Drop
- **KI-Analyse** mit Claude Sonnet: Typ, Absender, Datum, Betrag automatisch erkennen
- **Automatische Umbenennung** der Dateien
- **Kategorien-Baum** (frei konfigurierbar)
- **Garantie-Tracking** mit 2-Jahres-Default und Ablauf-Warnung
- **Laborwerte-Verlauf** mit Grafik und Referenzwerten
- **Archiv-Funktion** (nicht loeschen, sondern archivieren)
- **Personen-Filter** (mehrere Familienmitglieder)
- **Suchfunktion** ueber alle Dokumente

## Setup

```bash
# 1. Repo klonen
git clone https://github.com/DEIN-USER/DokuArchiv.git
cd DokuArchiv

# 2. Dependencies installieren
npm install

# 3. API-Key konfigurieren
cp .env.example .env
# .env editieren und deinen Anthropic API-Key eintragen

# 4. Datenbank + Kategorien anlegen
npm run seed

# 5. Starten
npm start
```

App laeuft auf **http://localhost:3001**

## Anpassen

- **seed.js** — Kategorien und Zuordnungen an deine Beduerfnisse anpassen
- **analyzer.js** — KI-Prompt fuer Dokumenterkennung (Personen-Mapping etc.)
- **laborwerte_referenz.js** — Medizinische Referenzwerte

## Tech-Stack

- Express.js + SQLite (better-sqlite3)
- Claude Sonnet API fuer PDF-Analyse
- Vanilla HTML/CSS/JS Frontend (Dark Mode)
