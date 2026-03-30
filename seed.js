const db = require('./db');

// Hilfsfunktion: Kategorie anlegen und ID zurückgeben
function kat(parentId, name, pfad, typ = 'ordner') {
  const existing = db.prepare('SELECT id FROM kategorien WHERE pfad = ?').get(pfad);
  if (existing) return existing.id;
  const result = db.prepare('INSERT INTO kategorien (parent_id, name, pfad, typ) VALUES (?, ?, ?, ?)').run(parentId, name, pfad, typ);
  return result.lastInsertRowid;
}

// Hilfsfunktion: Zuordnung anlegen
function zuordnung(pattern, pfad, notiz) {
  const existing = db.prepare('SELECT id FROM zuordnungen WHERE absender_pattern = ?').get(pattern);
  if (existing) return;
  const kategorie = db.prepare('SELECT id FROM kategorien WHERE pfad = ?').get(pfad);
  if (!kategorie) { console.log(`WARNUNG: Pfad nicht gefunden: ${pfad}`); return; }
  db.prepare('INSERT INTO zuordnungen (absender_pattern, kategorie_id, notiz) VALUES (?, ?, ?)').run(pattern, kategorie.id, notiz);
}

console.log('Seed: Kategorien anlegen...');

// ==========================================
// BEISPIEL-KATEGORIEN (an eigene Beduerfnisse anpassen!)
// ==========================================

// Privat
const privat = kat(null, 'Privat', 'Privat');

const privatFz = kat(privat, 'Fahrzeuge', 'Privat/Fahrzeuge');
// Beispiel: eigenes Auto anlegen
// const meinAuto = kat(privatFz, 'VW Golf (XX-YY 123)', 'Privat/Fahrzeuge/VW Golf (XX-YY 123)', 'fahrzeug');
// kat(meinAuto, 'Kaufvertrag', 'Privat/Fahrzeuge/VW Golf (XX-YY 123)/Kaufvertrag');
// kat(meinAuto, 'Versicherung', 'Privat/Fahrzeuge/VW Golf (XX-YY 123)/Versicherung');
// kat(meinAuto, 'Inspektionen', 'Privat/Fahrzeuge/VW Golf (XX-YY 123)/Inspektionen');

const privatGes = kat(privat, 'Gesundheit', 'Privat/Gesundheit');
kat(privatGes, 'Laborbefunde', 'Privat/Gesundheit/Laborbefunde');
kat(privatGes, 'Arztrechnungen', 'Privat/Gesundheit/Arztrechnungen');
kat(privatGes, 'Rezepte', 'Privat/Gesundheit/Rezepte');

kat(privat, 'Rechnungen', 'Privat/Rechnungen');
kat(privat, 'Ratenzahlungen', 'Privat/Ratenzahlungen');
kat(privat, 'Kindergeld', 'Privat/Kindergeld');
kat(privat, 'Software & Abos', 'Privat/Software & Abos');
kat(privat, 'Steuern', 'Privat/Steuern');
kat(privat, 'Streaming & Abos', 'Privat/Streaming & Abos');
kat(privat, 'Telefon & Internet', 'Privat/Telefon & Internet');

const privatVers = kat(privat, 'Versicherungen', 'Privat/Versicherungen');
kat(privatVers, 'Haftpflicht', 'Privat/Versicherungen/Haftpflicht');
kat(privatVers, 'Hausrat', 'Privat/Versicherungen/Hausrat');
kat(privatVers, 'Krankenversicherung', 'Privat/Versicherungen/Krankenversicherung');

const privatWohn = kat(privat, 'Wohnen', 'Privat/Wohnen');
kat(privatWohn, 'Miete & Nebenkosten', 'Privat/Wohnen/Miete & Nebenkosten');
kat(privatWohn, 'Strom', 'Privat/Wohnen/Strom');
kat(privatWohn, 'Gas', 'Privat/Wohnen/Gas');
kat(privatWohn, 'Wasser', 'Privat/Wohnen/Wasser');

// ==========================================
// BEISPIEL-ZUORDNUNGEN (Absender → Kategorie)
// ==========================================
zuordnung('Amazon', 'Privat/Rechnungen', 'Online-Bestellungen');
zuordnung('MediaMarkt', 'Privat/Rechnungen', 'Elektronik');
zuordnung('Saturn', 'Privat/Rechnungen', 'Elektronik');
zuordnung('Apple', 'Privat/Rechnungen', 'Apple Produkte');
zuordnung('IKEA', 'Privat/Rechnungen', 'Moebel');

console.log('Seed: Fertig! Passe die Kategorien und Zuordnungen in seed.js an deine Beduerfnisse an.');
