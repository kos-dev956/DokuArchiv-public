require('dotenv').config();
const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');
const db = require('./db');
const LABORWERTE_REFERENZ = require('./laborwerte_referenz');

const anthropic = new Anthropic();

// Alle Kategorien laden für den KI-Prompt
function getKategorienListe() {
  return db.prepare('SELECT id, pfad FROM kategorien ORDER BY pfad').all();
}

// Alle bekannten Zuordnungen laden
function getZuordnungen() {
  return db.prepare(`
    SELECT z.absender_pattern, k.pfad, z.notiz
    FROM zuordnungen z
    JOIN kategorien k ON z.kategorie_id = k.id
  `).all();
}

// Dokument analysieren mit Claude Sonnet
async function analyzeDokument(dokumentId) {
  const doc = db.prepare('SELECT * FROM dokumente WHERE id = ?').get(dokumentId);
  if (!doc) throw new Error('Dokument nicht gefunden');

  const filePath = doc.dateipfad;
  const ext = path.extname(filePath).toLowerCase();

  // Datei lesen
  const fileBuffer = fs.readFileSync(filePath);
  const base64 = fileBuffer.toString('base64');

  // Medientyp bestimmen
  let mediaType;
  if (ext === '.pdf') mediaType = 'application/pdf';
  else if (ext === '.jpg' || ext === '.jpeg') mediaType = 'image/jpeg';
  else if (ext === '.png') mediaType = 'image/png';
  else if (ext === '.webp') mediaType = 'image/webp';
  else if (ext === '.tiff') mediaType = 'image/tiff';
  else throw new Error('Nicht unterstütztes Format: ' + ext);

  const kategorien = getKategorienListe();
  const zuordnungen = getZuordnungen();
  const laborwerteNamen = Object.keys(LABORWERTE_REFERENZ).join(', ');

  const prompt = `Analysiere dieses Dokument und extrahiere die relevanten Informationen.

VERFÜGBARE KATEGORIEN (benutze die exakte ID):
${kategorien.map(k => `ID ${k.id}: ${k.pfad}`).join('\n')}

BEKANNTE ZUORDNUNGEN (Absender → Kategorie):
${zuordnungen.map(z => `"${z.absender_pattern}" → ${z.pfad} (${z.notiz || ''})`).join('\n')}

BEKANNTE LABORWERTE-NAMEN (bevorzugt diese Namen verwenden):
${laborwerteNamen}

Antworte NUR mit einem JSON-Objekt in folgendem Format:
{
  "dateiname": "<kurzer beschreibender Name z.B. PlayStation5Pro_MediaMarkt_011225 oder Laborbefund_DrWagner_190325 — ohne Erweiterung, ohne Leerzeichen, Underscores statt Leerzeichen>",
  "kategorie_id": <number - die passende Kategorie-ID>,
  "datum": "<YYYY-MM-DD oder null>",
  "absender": "<Absender/Aussteller>",
  "betrag": <Betrag in EUR als Zahl oder null>,
  "beschreibung": "<Kurzbeschreibung des Dokuments in 1-2 Sätzen>",
  "typ": "<rechnung|vertrag|police|laborwerte|arztrechnung|rezept|kaufvertrag|inspektion|garantie|sonstiges>",
  "person": "<alex|frau|firma>",
  "laborwerte": [
    {
      "datum": "<YYYY-MM-DD - das EXAKTE Datum aus der Spaltenüberschrift zu der dieser Wert gehört>",
      "wert_name": "<Name des Werts - bevorzugt aus der Referenzliste, sonst den Originalnamen vom Befund>",
      "ergebnis": "<Wert als String, Komma durch Punkt ersetzen>",
      "einheit": "<Einheit>",
      "referenz_min": "<Referenz-Minimum vom Befund oder null>",
      "referenz_max": "<Referenz-Maximum vom Befund oder null>"
    }
  ],
  "arztrechnung": {
    "fachrichtung": "<urologe|dermatologe|hno|zahnarzt|orthopäde|hausarzt|augenarzt|...>",
    "arztname": "<Name des Arztes>",
    "leistungen": "<Auflistung der Leistungen>"
  },
  "vertrag": {
    "vertragsart": "<versicherung|abo|wartung|miete|telefon|...>",
    "vertragsnr": "<Vertragsnummer oder null>",
    "beginn": "<YYYY-MM-DD oder null>",
    "ende": "<YYYY-MM-DD oder null>",
    "kuendigungsfrist": "<z.B. 3 Monate oder null>",
    "kosten": <monatliche/jährliche Kosten oder null>,
    "intervall": "<monatlich|quartalsweise|jaehrlich|einmalig>"
  },
  "garantie": {
    "geraet": "<Gerätename>",
    "kaufdatum": "<YYYY-MM-DD>",
    "garantie_bis": "<YYYY-MM-DD>",
    "haendler": "<Händlername>"
  }
}

REGELN:
- WICHTIG: Wenn es ein Laborbefund/Blutbild ist, extrahiere JEDEN EINZELNEN Laborwert — KEINEN auslassen!
- LABORWERT-DATUM: Jeder Laborwert bekommt sein EIGENES Datum! Laborkarten haben oft mehrere Datumsspalten (z.B. 30.03.2026, 17.03.2026, 11.02.2026). Ordne jeden Wert dem EXAKTEN Datum aus der Spalte zu, in der er steht. NICHT das Dokumentdatum für alle verwenden!
- Mapping auf Referenzliste: Thrombos/Thrombozyten→Thrombozyten, Ery/Erythrozyten→Erythrozyten, BMCV→MCV, Leukocyten→Leukozyten, Luteinisierendes Hormon→LH, Follikel stimulierendes Hormon→FSH, Sexualhormon bindendes Globulin→SHBG, Dehydroepiandrosteron→DHEA-S, freier Androgen Index→Freier Androgen Index
- Wenn ein Wert NICHT in der Referenzliste steht, verwende den Originalnamen vom Befund
- Ergebniswerte: Komma durch Punkt ersetzen (z.B. "0,04" → "0.04")
- Wenn es KEINE Laborwerte sind, setze "laborwerte" auf []
- Wenn es KEINE Arztrechnung ist, setze "arztrechnung" auf null
- Wenn es KEIN Vertrag ist, setze "vertrag" auf null
- GARANTIE: Bei JEDER Rechnung oder jedem Kaufbeleg IMMER eine Garantie eintragen! Gesetzliche Gewährleistung = 2 Jahre ab Kaufdatum. Wenn kein spezielles Garantie-Ende angegeben ist, rechne Kaufdatum + 2 Jahre. Das gilt für ALLES: Elektronik, Möbel, Kleidung, Geräte etc. Nur bei Verbrauchsmaterial (Toner, Lebensmittel etc.) oder Dienstleistungen KEINE Garantie.
- Wenn es wirklich KEINE Garantie geben kann (Laborbefund, Arztrechnung, Versicherung etc.), setze "garantie" auf null
- KATEGORIE: Rechnungen und Kaufbelege IMMER in die Kategorie "Rechnungen" einsortieren, NIEMALS in "Ratenzahlungen"! Auch wenn eine Ratenzahlung, Finanzierung oder Zinia/Klarna erwähnt wird — es bleibt eine Rechnung.
- DATUM: Verwende IMMER das RECHNUNGSDATUM, nicht das Bestelldatum oder Lieferdatum. Das Rechnungsdatum ist das offizielle Dokumentdatum.
- GARANTIE-DATUM: Die Garantie beginnt IMMER ab dem RECHNUNGSDATUM (= das Datum das du als "datum" extrahierst), NIEMALS ab dem Bestelldatum oder Auftragsdatum! kaufdatum im garantie-Objekt MUSS identisch sein mit dem "datum"-Feld.
- Prüfe die bekannten Zuordnungen: wenn der Absender bekannt ist, nutze die zugehörige Kategorie-ID
- Person bestimmen: Anhand des Namens auf dem Dokument die Person zuordnen. Verwende kurze Bezeichnungen wie "ich", "partner", "firma" o.ä. — passe dies an deine Familienmitglieder an
- Antworte NUR mit dem JSON, kein anderer Text`;

  const contentBlock = ext === '.pdf'
    ? { type: 'document', source: { type: 'base64', media_type: mediaType, data: base64 } }
    : { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } };

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 16384,
    messages: [{
      role: 'user',
      content: [contentBlock, { type: 'text', text: prompt }]
    }]
  });

  // JSON aus Antwort parsen
  let resultText = response.content[0].text.trim();
  // Alle Markdown Code-Block-Marker entfernen
  resultText = resultText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/,'');
  // Trailing commas entfernen (häufiger KI-Fehler)
  resultText = resultText.replace(/,\s*([}\]])/g, '$1');
  // Einzeilige Kommentare entfernen
  resultText = resultText.replace(/\/\/[^\n]*/g, '');
  const result = JSON.parse(resultText.trim());

  // Datei umbenennen
  let newFilename = doc.dateiname;
  if (result.dateiname) {
    const ext = path.extname(doc.dateipfad);
    const safeName = result.dateiname.replace(/[^a-zA-Z0-9äöüÄÖÜß_-]/g, '_');
    newFilename = safeName + ext;
    const newPath = path.join(path.dirname(doc.dateipfad), newFilename);
    if (!fs.existsSync(newPath)) {
      fs.renameSync(doc.dateipfad, newPath);
      doc.dateipfad = newPath;
    }
  }

  // Dokument aktualisieren
  db.prepare(`
    UPDATE dokumente SET
      kategorie_id = ?, datum = ?, absender = ?, betrag = ?,
      beschreibung = ?, typ = ?, person = ?, status = 'analysiert',
      dateiname = ?, dateipfad = ?
    WHERE id = ?
  `).run(
    result.kategorie_id, result.datum, result.absender, result.betrag,
    result.beschreibung, result.typ, result.person, newFilename, doc.dateipfad, dokumentId
  );

  // Laborwerte speichern (mit Duplikat-Check)
  let skippedDupes = 0;
  if (result.laborwerte && result.laborwerte.length > 0) {
    const insertLabor = db.prepare(`
      INSERT INTO laborwerte (dokument_id, person, datum, wert_name, ergebnis, einheit, referenz_min, referenz_max, auffaellig)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const checkDupe = db.prepare(`
      SELECT id FROM laborwerte WHERE person = ? AND datum = ? AND wert_name = ? AND ergebnis = ?
    `);

    for (const lw of result.laborwerte) {
      // Individuelles Datum pro Laborwert (Fallback: globales Dokumentdatum)
      const lwDatum = lw.datum || result.datum;

      // Duplikat-Check: gleiche Person, gleiches Datum, gleicher Wert, gleiches Ergebnis
      const dupe = checkDupe.get(result.person || 'alex', lwDatum, lw.wert_name, lw.ergebnis);
      if (dupe) {
        skippedDupes++;
        continue;
      }

      // Auffälligkeit prüfen gegen Referenzwerte
      const ref = LABORWERTE_REFERENZ[lw.wert_name];
      let auffaellig = 0;
      if (ref) {
        const val = parseFloat(lw.ergebnis);
        if (!isNaN(val) && (val < ref.min || val > ref.max)) auffaellig = 1;
      }
      insertLabor.run(
        dokumentId, result.person || 'alex', lwDatum,
        lw.wert_name, lw.ergebnis, lw.einheit,
        lw.referenz_min, lw.referenz_max, auffaellig
      );
    }
  }

  // Arztrechnung speichern
  if (result.arztrechnung) {
    db.prepare(`
      INSERT INTO arztrechnungen (dokument_id, person, fachrichtung, arztname, datum, betrag, leistungen, abrechnungsstelle)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      dokumentId, result.person || 'alex', result.arztrechnung.fachrichtung,
      result.arztrechnung.arztname, result.datum, result.betrag,
      result.arztrechnung.leistungen, result.absender
    );
  }

  // Vertrag speichern
  if (result.vertrag) {
    db.prepare(`
      INSERT INTO vertraege (dokument_id, kategorie_id, anbieter, vertragsart, vertragsnr, beginn, ende, kuendigungsfrist, kosten, intervall)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      dokumentId, result.kategorie_id, result.absender,
      result.vertrag.vertragsart, result.vertrag.vertragsnr,
      result.vertrag.beginn, result.vertrag.ende,
      result.vertrag.kuendigungsfrist, result.vertrag.kosten, result.vertrag.intervall
    );
  }

  // Garantie speichern — kaufdatum IMMER = Rechnungsdatum, Garantie = +2 Jahre
  if (result.garantie) {
    const kaufdatum = result.datum || result.garantie.kaufdatum;
    const garantieBis = kaufdatum
      ? kaufdatum.replace(/^(\d{4})-/, (m, y) => (parseInt(y) + 2) + '-')
      : result.garantie.garantie_bis;
    db.prepare(`
      INSERT INTO garantien (dokument_id, geraet, kaufdatum, garantie_bis, haendler, person)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      dokumentId, result.garantie.geraet, kaufdatum,
      garantieBis, result.garantie.haendler, result.person || 'alex'
    );
  }

  return {
    success: true,
    result,
    skippedDupes,
    usage: {
      input_tokens: response.usage.input_tokens,
      output_tokens: response.usage.output_tokens
    }
  };
}

module.exports = { analyzeDokument };
