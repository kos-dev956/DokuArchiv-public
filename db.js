const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'dokuarchiv.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Schema erstellen
db.exec(`
  -- Kategorien (Ordnerstruktur als Baum)
  CREATE TABLE IF NOT EXISTS kategorien (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    parent_id INTEGER,
    name TEXT NOT NULL,
    pfad TEXT NOT NULL,
    typ TEXT DEFAULT 'ordner',
    FOREIGN KEY (parent_id) REFERENCES kategorien(id)
  );

  -- Dokumente (jedes eingeworfene Dokument)
  CREATE TABLE IF NOT EXISTS dokumente (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kategorie_id INTEGER,
    dateiname TEXT NOT NULL,
    dateiname_original TEXT,
    dateipfad TEXT,
    datum TEXT,
    absender TEXT,
    betrag REAL,
    beschreibung TEXT,
    typ TEXT,
    status TEXT DEFAULT 'neu',
    person TEXT,
    erstellt_am TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (kategorie_id) REFERENCES kategorien(id)
  );

  -- Zuordnungen (Regelwerk: bekannte Absender → Kategorie)
  CREATE TABLE IF NOT EXISTS zuordnungen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    absender_pattern TEXT NOT NULL,
    kategorie_id INTEGER NOT NULL,
    notiz TEXT,
    FOREIGN KEY (kategorie_id) REFERENCES kategorien(id)
  );

  -- Laborwerte (Gesundheit)
  CREATE TABLE IF NOT EXISTS laborwerte (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dokument_id INTEGER,
    person TEXT NOT NULL,
    datum TEXT,
    wert_name TEXT NOT NULL,
    ergebnis TEXT,
    einheit TEXT,
    referenz_min TEXT,
    referenz_max TEXT,
    auffaellig INTEGER DEFAULT 0,
    FOREIGN KEY (dokument_id) REFERENCES dokumente(id)
  );

  -- Verträge (für Erinnerungen)
  CREATE TABLE IF NOT EXISTS vertraege (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dokument_id INTEGER,
    kategorie_id INTEGER,
    anbieter TEXT,
    vertragsart TEXT,
    vertragsnr TEXT,
    beginn TEXT,
    ende TEXT,
    kuendigungsfrist TEXT,
    kosten REAL,
    intervall TEXT,
    erinnerung_tage INTEGER DEFAULT 60,
    FOREIGN KEY (dokument_id) REFERENCES dokumente(id),
    FOREIGN KEY (kategorie_id) REFERENCES kategorien(id)
  );

  -- Garantien
  CREATE TABLE IF NOT EXISTS garantien (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dokument_id INTEGER,
    geraet TEXT NOT NULL,
    kaufdatum TEXT,
    garantie_bis TEXT,
    haendler TEXT,
    person TEXT,
    FOREIGN KEY (dokument_id) REFERENCES dokumente(id)
  );

  -- Arztrechnungen (Detail-Extraktion)
  CREATE TABLE IF NOT EXISTS arztrechnungen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dokument_id INTEGER,
    person TEXT NOT NULL,
    fachrichtung TEXT,
    arztname TEXT,
    datum TEXT,
    betrag REAL,
    leistungen TEXT,
    abrechnungsstelle TEXT,
    FOREIGN KEY (dokument_id) REFERENCES dokumente(id)
  );
`);

module.exports = db;
