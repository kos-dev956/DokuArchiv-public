const fs = require('fs');
const path = require('path');
const db = require('./db');

const docs = db.prepare("SELECT * FROM dokumente WHERE dateiname LIKE '2026-%' ORDER BY id").all();

for (const doc of docs) {
  const absender = (doc.absender || 'Unbekannt').replace(/[^a-zA-Z0-9äöüÄÖÜß]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
  const datum = doc.datum ? doc.datum.replace(/-/g, '') : 'ohneDatum';
  const typ = doc.typ || 'dokument';
  const ext = path.extname(doc.dateipfad);

  let prefix = '';
  if (typ === 'laborwerte') prefix = 'Laborbefund';
  else if (typ === 'rechnung') prefix = 'Rechnung';
  else if (typ === 'arztrechnung') prefix = 'Arztrechnung';
  else if (typ === 'vertrag') prefix = 'Vertrag';
  else prefix = typ.charAt(0).toUpperCase() + typ.slice(1);

  const newName = prefix + '_' + absender + '_' + datum + ext;
  const newPath = path.join(path.dirname(doc.dateipfad), newName);

  if (!fs.existsSync(newPath) && fs.existsSync(doc.dateipfad)) {
    fs.renameSync(doc.dateipfad, newPath);
    db.prepare('UPDATE dokumente SET dateiname = ?, dateipfad = ? WHERE id = ?').run(newName, newPath, doc.id);
    console.log(doc.id, ':', doc.dateiname, ' →  ', newName);
  } else {
    console.log(doc.id, ': SKIP');
  }
}
console.log('Fertig!');
