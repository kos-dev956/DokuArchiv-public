require('dotenv').config();
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./db');
const { analyzeDokument } = require('./analyzer');
const LABORWERTE_REFERENZ = require('./laborwerte_referenz');

const app = express();
const PORT = 3001;

// Upload-Ordner (immer absolut, egal von wo gestartet)
const APP_ROOT = path.dirname(require.resolve('./package.json'));
const UPLOAD_DIR = path.join(APP_ROOT, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);
console.log('UPLOAD_DIR:', UPLOAD_DIR);

// Multer für Datei-Upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9äöüÄÖÜß_-]/g, '_');
    cb(null, `${timestamp}_${name}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.jpg', '.jpeg', '.png', '.tiff', '.bmp', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Nicht unterstütztes Dateiformat'));
  }
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// API: Kategorien
// ==========================================

// Alle Kategorien als Baum
app.get('/api/kategorien', (req, res) => {
  const rows = db.prepare('SELECT * FROM kategorien ORDER BY pfad').all();
  res.json(rows);
});

// Kategorien als Baum-Struktur
app.get('/api/kategorien/baum', (req, res) => {
  const rows = db.prepare(`
    SELECT k.*,
      (SELECT COUNT(*) FROM dokumente d
       LEFT JOIN kategorien k2 ON d.kategorie_id = k2.id
       WHERE k2.pfad LIKE k.pfad || '/%' OR d.kategorie_id = k.id) as doc_count
    FROM kategorien k ORDER BY pfad
  `).all();
  const map = {};
  const roots = [];

  rows.forEach(r => { map[r.id] = { ...r, children: [] }; });
  rows.forEach(r => {
    if (r.parent_id && map[r.parent_id]) {
      map[r.parent_id].children.push(map[r.id]);
    } else if (!r.parent_id) {
      roots.push(map[r.id]);
    }
  });
  res.json(roots);
});

// ==========================================
// API: Dokumente
// ==========================================

// Dokumente für eine Kategorie inkl. Unterkategorien
app.get('/api/dokumente/kategorie/:id', (req, res) => {
  const kat = db.prepare('SELECT pfad FROM kategorien WHERE id = ?').get(req.params.id);
  if (!kat) return res.json([]);
  const docs = db.prepare(`
    SELECT d.*, k.pfad as kategorie_pfad, k.name as kategorie_name,
    g.geraet as garantie_geraet, g.garantie_bis, g.kaufdatum as garantie_kaufdatum, g.haendler as garantie_haendler
    FROM dokumente d
    LEFT JOIN kategorien k ON d.kategorie_id = k.id
    LEFT JOIN garantien g ON g.dokument_id = d.id
    WHERE (k.pfad LIKE ? OR d.kategorie_id = ?) AND d.status != 'archiviert'
    ORDER BY d.datum DESC
  `).all(kat.pfad + '/%', req.params.id);
  res.json(docs);
});

// Alle Dokumente (mit Filter)
app.get('/api/dokumente', (req, res) => {
  const { kategorie_id, person, status, suche, limit } = req.query;
  let sql = `SELECT d.*, k.pfad as kategorie_pfad, k.name as kategorie_name,
             g.geraet as garantie_geraet, g.garantie_bis, g.kaufdatum as garantie_kaufdatum, g.haendler as garantie_haendler
             FROM dokumente d
             LEFT JOIN kategorien k ON d.kategorie_id = k.id
             LEFT JOIN garantien g ON g.dokument_id = d.id
             WHERE 1=1`;
  const params = [];

  if (kategorie_id) { sql += ' AND d.kategorie_id = ?'; params.push(kategorie_id); }
  if (person && !suche) { sql += " AND (d.person = ? OR d.status = 'neu')"; params.push(person); }
  if (status) { sql += ' AND d.status = ?'; params.push(status); }
  else { sql += " AND d.status != 'archiviert'"; }
  if (suche) {
    sql += ` AND (d.absender LIKE ? OR d.beschreibung LIKE ? OR d.dateiname_original LIKE ? OR d.dateiname LIKE ?
             OR d.id IN (SELECT dokument_id FROM garantien WHERE geraet LIKE ?))`;
    params.push(`%${suche}%`, `%${suche}%`, `%${suche}%`, `%${suche}%`, `%${suche}%`);
  }

  sql += ' ORDER BY d.erstellt_am DESC';
  if (limit) { sql += ' LIMIT ?'; params.push(parseInt(limit)); }
  res.json(db.prepare(sql).all(...params));
});

// Dokument hochladen
app.post('/api/dokumente/upload', upload.single('datei'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Keine Datei' });

  const result = db.prepare(`
    INSERT INTO dokumente (dateiname, dateiname_original, dateipfad, status)
    VALUES (?, ?, ?, 'neu')
  `).run(req.file.filename, req.file.originalname, req.file.path);

  res.json({
    id: result.lastInsertRowid,
    dateiname: req.file.filename,
    original: req.file.originalname,
    message: 'Dokument hochgeladen — bereit zur Analyse'
  });
});

// Dokument analysieren mit KI
app.post('/api/dokumente/:id/analyze', async (req, res) => {
  try {
    const result = await analyzeDokument(parseInt(req.params.id));
    res.json(result);
  } catch (err) {
    console.error('Analyse-Fehler:', err);
    res.status(500).json({ error: err.message });
  }
});

// Dokument aktualisieren (nach KI-Analyse oder manueller Korrektur)
app.put('/api/dokumente/:id', (req, res) => {
  const { kategorie_id, datum, absender, betrag, beschreibung, typ, status, person } = req.body;
  db.prepare(`
    UPDATE dokumente SET
      kategorie_id = COALESCE(?, kategorie_id),
      datum = COALESCE(?, datum),
      absender = COALESCE(?, absender),
      betrag = COALESCE(?, betrag),
      beschreibung = COALESCE(?, beschreibung),
      typ = COALESCE(?, typ),
      status = COALESCE(?, status),
      person = COALESCE(?, person)
    WHERE id = ?
  `).run(kategorie_id, datum, absender, betrag, beschreibung, typ, status, person, req.params.id);

  res.json({ success: true });
});

// Dokument löschen
app.delete('/api/dokumente/:id', (req, res) => {
  const doc = db.prepare('SELECT * FROM dokumente WHERE id = ?').get(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Nicht gefunden' });

  // Datei löschen
  if (doc.dateipfad && fs.existsSync(doc.dateipfad)) {
    fs.unlinkSync(doc.dateipfad);
  }
  db.prepare('DELETE FROM dokumente WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Datei abrufen (Original ansehen)
app.get('/api/dokumente/:id/datei', (req, res) => {
  const doc = db.prepare('SELECT * FROM dokumente WHERE id = ?').get(req.params.id);
  if (!doc || !doc.dateipfad) return res.status(404).json({ error: 'Nicht gefunden' });
  const absPath = path.join(UPLOAD_DIR, doc.dateiname);
  console.log('sendFile:', absPath, 'exists:', fs.existsSync(absPath));
  res.sendFile(absPath);
});

// ==========================================
// API: Zuordnungen
// ==========================================

app.get('/api/zuordnungen', (req, res) => {
  const rows = db.prepare(`
    SELECT z.*, k.pfad as kategorie_pfad
    FROM zuordnungen z
    LEFT JOIN kategorien k ON z.kategorie_id = k.id
    ORDER BY z.absender_pattern
  `).all();
  res.json(rows);
});

// ==========================================
// API: Dashboard / Statistiken
// ==========================================

app.get('/api/stats', (req, res) => {
  const { person } = req.query;
  const personFilter = person ? ' AND person = ?' : '';
  const params = person ? [person] : [];
  const total = db.prepare(`SELECT COUNT(*) as c FROM dokumente WHERE 1=1${personFilter}`).get(...params).c;
  const neu = db.prepare(`SELECT COUNT(*) as c FROM dokumente WHERE status = 'neu'${personFilter}`).get(...params).c;
  const geprueft = db.prepare(`SELECT COUNT(*) as c FROM dokumente WHERE status = 'geprueft'${personFilter}`).get(...params).c;
  const laborwerte = db.prepare(`SELECT COUNT(*) as c FROM laborwerte WHERE 1=1${personFilter}`).get(...params).c;
  const auffaellig = db.prepare(`SELECT COUNT(*) as c FROM laborwerte WHERE auffaellig = 1${personFilter}`).get(...params).c;
  const kategorien = db.prepare('SELECT COUNT(*) as c FROM kategorien').get().c;
  const zuordnungen = db.prepare('SELECT COUNT(*) as c FROM zuordnungen').get().c;

  res.json({ total, neu, geprueft, laborwerte, auffaellig, kategorien, zuordnungen });
});

// ==========================================
// API: Laborwerte
// ==========================================

app.get('/api/laborwerte', (req, res) => {
  const { person, wert_name } = req.query;
  let sql = 'SELECT * FROM laborwerte WHERE 1=1';
  const params = [];
  if (person) { sql += ' AND person = ?'; params.push(person); }
  if (wert_name) { sql += ' AND wert_name = ?'; params.push(wert_name); }
  sql += ' ORDER BY datum DESC';
  res.json(db.prepare(sql).all(...params));
});

// Alle vorhandenen Wert-Namen (für Dropdown)
app.get('/api/laborwerte/namen', (req, res) => {
  const { person } = req.query;
  let sql = 'SELECT DISTINCT wert_name FROM laborwerte';
  const params = [];
  if (person) { sql += ' WHERE person = ?'; params.push(person); }
  sql += ' ORDER BY wert_name';
  res.json(db.prepare(sql).all(...params).map(r => r.wert_name));
});

// Verlauf eines bestimmten Werts
app.get('/api/laborwerte/verlauf/:wertName', (req, res) => {
  const { person } = req.query;
  let sql = 'SELECT * FROM laborwerte WHERE wert_name = ?';
  const params = [req.params.wertName];
  if (person) { sql += ' AND person = ?'; params.push(person); }
  sql += ' ORDER BY datum ASC';
  const werte = db.prepare(sql).all(...params);
  const referenz = LABORWERTE_REFERENZ[req.params.wertName] || null;
  res.json({ werte, referenz });
});

// Garantien-Übersicht
app.get('/api/garantien', (req, res) => {
  const { person } = req.query;
  let sql = `
    SELECT g.*, d.dateiname_original
    FROM garantien g
    LEFT JOIN dokumente d ON g.dokument_id = d.id
    WHERE 1=1
  `;
  const params = [];
  if (person) { sql += ' AND g.person = ?'; params.push(person); }
  sql += ' ORDER BY g.garantie_bis ASC';
  res.json(db.prepare(sql).all(...params));
});

// Befunde-Übersicht (gruppiert nach Dokument)
app.get('/api/befunde', (req, res) => {
  const { person } = req.query;
  let sql = `
    SELECT d.id, d.dateiname_original, d.datum, d.absender, d.beschreibung, d.typ, d.person, d.erstellt_am,
           COUNT(l.id) as laborwerte_count,
           SUM(l.auffaellig) as auffaellig_count
    FROM dokumente d
    LEFT JOIN laborwerte l ON l.dokument_id = d.id
    WHERE d.typ = 'laborwerte'
  `;
  const params = [];
  if (person) { sql += ' AND d.person = ?'; params.push(person); }
  sql += ' GROUP BY d.id ORDER BY d.datum DESC';
  res.json(db.prepare(sql).all(...params));
});

// Referenzwerte-Katalog
app.get('/api/laborwerte/referenz', (req, res) => {
  res.json(LABORWERTE_REFERENZ);
});

// ==========================================
// Start
// ==========================================

app.listen(PORT, () => {
  console.log(`DokuArchiv läuft auf http://localhost:${PORT}`);
});
