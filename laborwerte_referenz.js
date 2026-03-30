// Referenzwerte für gängige Blutwerte
// Quellen: Standard-Labormedizin Referenzbereiche (Erwachsene)
// Zonen: optimal (grün), grenzwertig (gelb), kritisch (rot)

const LABORWERTE_REFERENZ = {
  // ==================== BLUTBILD ====================
  'Leukozyten': {
    name: 'Leukozyten', kuerzel: 'WBC', gruppe: 'Blutbild',
    einheit: 'Tsd/µl', min: 4.0, max: 10.0,
    zonen: { kritisch_tief: 2.0, grenz_tief: 4.0, grenz_hoch: 10.0, kritisch_hoch: 15.0 },
    beschreibung: 'Weiße Blutkörperchen — Immunsystem',
    empfehlung_hoch: 'Kann auf Infektion oder Entzündung hindeuten',
    empfehlung_tief: 'Geschwächte Immunabwehr möglich'
  },
  'Erythrozyten': {
    name: 'Erythrozyten', kuerzel: 'RBC', gruppe: 'Blutbild',
    einheit: 'Mio/µl', min: 4.3, max: 5.7,
    zonen: { kritisch_tief: 3.5, grenz_tief: 4.3, grenz_hoch: 5.7, kritisch_hoch: 6.5 },
    beschreibung: 'Rote Blutkörperchen — Sauerstofftransport',
    empfehlung_hoch: 'Kann auf Dehydration oder Polyglobulie hindeuten',
    empfehlung_tief: 'Mögliche Anämie'
  },
  'Hämoglobin': {
    name: 'Hämoglobin', kuerzel: 'Hb', gruppe: 'Blutbild',
    einheit: 'g/dl', min: 13.5, max: 17.5,
    zonen: { kritisch_tief: 10.0, grenz_tief: 13.5, grenz_hoch: 17.5, kritisch_hoch: 19.0 },
    beschreibung: 'Roter Blutfarbstoff — Sauerstoffbindung',
    empfehlung_hoch: 'Dehydration oder Polyzythämie prüfen',
    empfehlung_tief: 'Eisenmangel oder Anämie möglich'
  },
  'Hämatokrit': {
    name: 'Hämatokrit', kuerzel: 'Hkt', gruppe: 'Blutbild',
    einheit: '%', min: 40, max: 52,
    zonen: { kritisch_tief: 30, grenz_tief: 40, grenz_hoch: 52, kritisch_hoch: 60 },
    beschreibung: 'Anteil der roten Blutkörperchen am Blutvolumen',
    empfehlung_hoch: 'Kann auf Dehydration hindeuten',
    empfehlung_tief: 'Mögliche Anämie oder Überhydratation'
  },
  'Thrombozyten': {
    name: 'Thrombozyten', kuerzel: 'PLT', gruppe: 'Blutbild',
    einheit: 'Tsd/µl', min: 150, max: 400,
    zonen: { kritisch_tief: 100, grenz_tief: 150, grenz_hoch: 400, kritisch_hoch: 500 },
    beschreibung: 'Blutplättchen — Blutgerinnung',
    empfehlung_hoch: 'Thrombozytose — erhöhtes Thromboserisiko',
    empfehlung_tief: 'Erhöhte Blutungsneigung möglich'
  },
  'MCV': {
    name: 'MCV', kuerzel: 'MCV', gruppe: 'Blutbild',
    einheit: 'fl', min: 80, max: 96,
    zonen: { kritisch_tief: 70, grenz_tief: 80, grenz_hoch: 96, kritisch_hoch: 110 },
    beschreibung: 'Mittleres Zellvolumen der Erythrozyten',
    empfehlung_hoch: 'Vitamin B12/Folsäure-Mangel möglich',
    empfehlung_tief: 'Eisenmangel möglich'
  },
  'MCH': {
    name: 'MCH', kuerzel: 'MCH', gruppe: 'Blutbild',
    einheit: 'pg', min: 28, max: 33,
    zonen: { kritisch_tief: 24, grenz_tief: 28, grenz_hoch: 33, kritisch_hoch: 38 },
    beschreibung: 'Mittlerer Hämoglobingehalt pro Erythrozyt',
    empfehlung_hoch: 'Makrozytäre Anämie prüfen',
    empfehlung_tief: 'Eisenmangelanämie möglich'
  },
  'MCHC': {
    name: 'MCHC', kuerzel: 'MCHC', gruppe: 'Blutbild',
    einheit: 'g/dl', min: 32, max: 36,
    zonen: { kritisch_tief: 28, grenz_tief: 32, grenz_hoch: 36, kritisch_hoch: 38 },
    beschreibung: 'Mittlere Hämoglobinkonzentration der Erythrozyten',
    empfehlung_hoch: 'Sphärozytose möglich',
    empfehlung_tief: 'Eisenmangel oder Thalassämie'
  },

  // ==================== LEBER ====================
  'GOT': {
    name: 'GOT (AST)', kuerzel: 'AST', gruppe: 'Leber',
    einheit: 'U/l', min: 0, max: 50,
    zonen: { kritisch_tief: 0, grenz_tief: 0, grenz_hoch: 50, kritisch_hoch: 100 },
    beschreibung: 'Leberenzym — auch in Herz und Muskeln',
    empfehlung_hoch: 'Leberschäden, Herzinfarkt oder Muskelschäden prüfen',
    empfehlung_tief: ''
  },
  'GPT': {
    name: 'GPT (ALT)', kuerzel: 'ALT', gruppe: 'Leber',
    einheit: 'U/l', min: 0, max: 50,
    zonen: { kritisch_tief: 0, grenz_tief: 0, grenz_hoch: 50, kritisch_hoch: 100 },
    beschreibung: 'Leberenzym — leberspezifisch',
    empfehlung_hoch: 'Leberentzündung oder Fettleber möglich',
    empfehlung_tief: ''
  },
  'GGT': {
    name: 'Gamma-GT', kuerzel: 'GGT', gruppe: 'Leber',
    einheit: 'U/l', min: 0, max: 60,
    zonen: { kritisch_tief: 0, grenz_tief: 0, grenz_hoch: 60, kritisch_hoch: 120 },
    beschreibung: 'Leberenzym — empfindlich bei Alkohol/Medikamenten',
    empfehlung_hoch: 'Leber- oder Gallenwegserkrankung, Alkoholkonsum prüfen',
    empfehlung_tief: ''
  },
  'Bilirubin': {
    name: 'Bilirubin (gesamt)', kuerzel: 'Bili', gruppe: 'Leber',
    einheit: 'mg/dl', min: 0.1, max: 1.2,
    zonen: { kritisch_tief: 0, grenz_tief: 0, grenz_hoch: 1.2, kritisch_hoch: 3.0 },
    beschreibung: 'Abbauprodukt des Hämoglobins',
    empfehlung_hoch: 'Gelbsucht, Leber- oder Gallenprobleme möglich',
    empfehlung_tief: ''
  },
  'Alkalische Phosphatase': {
    name: 'Alkalische Phosphatase', kuerzel: 'AP', gruppe: 'Leber',
    einheit: 'U/l', min: 40, max: 130,
    zonen: { kritisch_tief: 20, grenz_tief: 40, grenz_hoch: 130, kritisch_hoch: 250 },
    beschreibung: 'Enzym aus Leber und Knochen',
    empfehlung_hoch: 'Gallenstau oder Knochenerkrankung prüfen',
    empfehlung_tief: 'Selten relevant'
  },

  // ==================== NIERE ====================
  'Kreatinin': {
    name: 'Kreatinin', kuerzel: 'Krea', gruppe: 'Niere',
    einheit: 'mg/dl', min: 0.7, max: 1.2,
    zonen: { kritisch_tief: 0.3, grenz_tief: 0.7, grenz_hoch: 1.2, kritisch_hoch: 2.0 },
    beschreibung: 'Nierenfunktionsmarker',
    empfehlung_hoch: 'Eingeschränkte Nierenfunktion möglich',
    empfehlung_tief: 'Geringe Muskelmasse'
  },
  'Harnstoff': {
    name: 'Harnstoff', kuerzel: 'BUN', gruppe: 'Niere',
    einheit: 'mg/dl', min: 10, max: 50,
    zonen: { kritisch_tief: 5, grenz_tief: 10, grenz_hoch: 50, kritisch_hoch: 80 },
    beschreibung: 'Eiweißstoffwechsel-Endprodukt — Nierenfunktion',
    empfehlung_hoch: 'Nierenfunktion oder Dehydration prüfen',
    empfehlung_tief: 'Leberinsuffizienz möglich'
  },
  'Harnsäure': {
    name: 'Harnsäure', kuerzel: 'UA', gruppe: 'Niere',
    einheit: 'mg/dl', min: 3.5, max: 7.0,
    zonen: { kritisch_tief: 2.0, grenz_tief: 3.5, grenz_hoch: 7.0, kritisch_hoch: 9.0 },
    beschreibung: 'Purin-Stoffwechsel — Gicht-Risiko',
    empfehlung_hoch: 'Gicht-Risiko erhöht, purinreiche Kost reduzieren',
    empfehlung_tief: 'Selten relevant'
  },
  'GFR': {
    name: 'GFR (eGFR)', kuerzel: 'GFR', gruppe: 'Niere',
    einheit: 'ml/min', min: 90, max: 999,
    zonen: { kritisch_tief: 30, grenz_tief: 60, grenz_hoch: 999, kritisch_hoch: 999 },
    beschreibung: 'Glomeruläre Filtrationsrate — Nierenleistung',
    empfehlung_hoch: '',
    empfehlung_tief: 'Eingeschränkte Nierenfunktion — Nephrologe konsultieren'
  },

  // ==================== FETTSTOFFWECHSEL ====================
  'Cholesterin': {
    name: 'Cholesterin (gesamt)', kuerzel: 'Chol', gruppe: 'Fettstoffwechsel',
    einheit: 'mg/dl', min: 0, max: 200,
    zonen: { kritisch_tief: 0, grenz_tief: 0, grenz_hoch: 200, kritisch_hoch: 280 },
    beschreibung: 'Gesamtcholesterin',
    empfehlung_hoch: 'Erhöhtes kardiovaskuläres Risiko, Ernährung anpassen',
    empfehlung_tief: ''
  },
  'HDL-Cholesterin': {
    name: 'HDL-Cholesterin', kuerzel: 'HDL', gruppe: 'Fettstoffwechsel',
    einheit: 'mg/dl', min: 40, max: 999,
    zonen: { kritisch_tief: 30, grenz_tief: 40, grenz_hoch: 999, kritisch_hoch: 999 },
    beschreibung: 'Gutes Cholesterin — schützt Gefäße',
    empfehlung_hoch: '',
    empfehlung_tief: 'Erhöhtes Herz-Kreislauf-Risiko, Bewegung empfohlen'
  },
  'LDL-Cholesterin': {
    name: 'LDL-Cholesterin', kuerzel: 'LDL', gruppe: 'Fettstoffwechsel',
    einheit: 'mg/dl', min: 0, max: 130,
    zonen: { kritisch_tief: 0, grenz_tief: 0, grenz_hoch: 130, kritisch_hoch: 190 },
    beschreibung: 'Schlechtes Cholesterin — Arteriosklerose-Risiko',
    empfehlung_hoch: 'Erhöhtes Arteriosklerose-Risiko, Ernährung/Bewegung',
    empfehlung_tief: ''
  },
  'Triglyceride': {
    name: 'Triglyceride', kuerzel: 'TG', gruppe: 'Fettstoffwechsel',
    einheit: 'mg/dl', min: 0, max: 150,
    zonen: { kritisch_tief: 0, grenz_tief: 0, grenz_hoch: 150, kritisch_hoch: 300 },
    beschreibung: 'Blutfette — Ernährung und Alkohol',
    empfehlung_hoch: 'Ernährung anpassen, Alkohol reduzieren',
    empfehlung_tief: ''
  },

  // ==================== ZUCKER ====================
  'Glucose': {
    name: 'Glucose (nüchtern)', kuerzel: 'Glc', gruppe: 'Zucker',
    einheit: 'mg/dl', min: 70, max: 100,
    zonen: { kritisch_tief: 50, grenz_tief: 70, grenz_hoch: 100, kritisch_hoch: 126 },
    beschreibung: 'Blutzucker nüchtern',
    empfehlung_hoch: 'Diabetes-Risiko, HbA1c kontrollieren',
    empfehlung_tief: 'Unterzuckerung — Ursache abklären'
  },
  'HbA1c': {
    name: 'HbA1c', kuerzel: 'HbA1c', gruppe: 'Zucker',
    einheit: '%', min: 4.0, max: 5.7,
    zonen: { kritisch_tief: 3.0, grenz_tief: 4.0, grenz_hoch: 5.7, kritisch_hoch: 6.5 },
    beschreibung: 'Langzeit-Blutzucker (8-12 Wochen)',
    empfehlung_hoch: 'Prädiabetes/Diabetes — Diabetologe konsultieren',
    empfehlung_tief: ''
  },

  // ==================== SCHILDDRÜSE ====================
  'TSH': {
    name: 'TSH', kuerzel: 'TSH', gruppe: 'Schilddrüse',
    einheit: 'mU/l', min: 0.27, max: 4.2,
    zonen: { kritisch_tief: 0.1, grenz_tief: 0.27, grenz_hoch: 4.2, kritisch_hoch: 10.0 },
    beschreibung: 'Schilddrüsen-stimulierendes Hormon',
    empfehlung_hoch: 'Schilddrüsenunterfunktion möglich',
    empfehlung_tief: 'Schilddrüsenüberfunktion möglich'
  },
  'fT3': {
    name: 'fT3 (freies T3)', kuerzel: 'fT3', gruppe: 'Schilddrüse',
    einheit: 'pg/ml', min: 2.0, max: 4.4,
    zonen: { kritisch_tief: 1.5, grenz_tief: 2.0, grenz_hoch: 4.4, kritisch_hoch: 6.0 },
    beschreibung: 'Aktives Schilddrüsenhormon',
    empfehlung_hoch: 'Schilddrüsenüberfunktion prüfen',
    empfehlung_tief: 'Schilddrüsenunterfunktion prüfen'
  },
  'fT4': {
    name: 'fT4 (freies T4)', kuerzel: 'fT4', gruppe: 'Schilddrüse',
    einheit: 'ng/dl', min: 0.93, max: 1.7,
    zonen: { kritisch_tief: 0.5, grenz_tief: 0.93, grenz_hoch: 1.7, kritisch_hoch: 2.5 },
    beschreibung: 'Schilddrüsenhormon Vorstufe',
    empfehlung_hoch: 'Schilddrüsenüberfunktion möglich',
    empfehlung_tief: 'Schilddrüsenunterfunktion möglich'
  },

  // ==================== MINERALSTOFFE ====================
  'Eisen': {
    name: 'Eisen', kuerzel: 'Fe', gruppe: 'Mineralstoffe',
    einheit: 'µg/dl', min: 60, max: 170,
    zonen: { kritisch_tief: 30, grenz_tief: 60, grenz_hoch: 170, kritisch_hoch: 250 },
    beschreibung: 'Wichtig für Sauerstofftransport',
    empfehlung_hoch: 'Hämochromatose prüfen',
    empfehlung_tief: 'Eisenmangel — Fleisch, Hülsenfrüchte, Vitamin C'
  },
  'Ferritin': {
    name: 'Ferritin', kuerzel: 'Fer', gruppe: 'Mineralstoffe',
    einheit: 'ng/ml', min: 30, max: 400,
    zonen: { kritisch_tief: 15, grenz_tief: 30, grenz_hoch: 400, kritisch_hoch: 600 },
    beschreibung: 'Eisenspeicher — Entzündungsmarker',
    empfehlung_hoch: 'Entzündung oder Eisenüberladung prüfen',
    empfehlung_tief: 'Eisenspeicher leer — Supplementierung erwägen'
  },
  'Calcium': {
    name: 'Calcium', kuerzel: 'Ca', gruppe: 'Mineralstoffe',
    einheit: 'mg/dl', min: 8.5, max: 10.5,
    zonen: { kritisch_tief: 7.5, grenz_tief: 8.5, grenz_hoch: 10.5, kritisch_hoch: 12.0 },
    beschreibung: 'Knochen, Muskeln, Nerven',
    empfehlung_hoch: 'Nebenschilddrüse oder Vitamin D prüfen',
    empfehlung_tief: 'Vitamin D-Mangel möglich'
  },
  'Kalium': {
    name: 'Kalium', kuerzel: 'K', gruppe: 'Mineralstoffe',
    einheit: 'mmol/l', min: 3.5, max: 5.0,
    zonen: { kritisch_tief: 3.0, grenz_tief: 3.5, grenz_hoch: 5.0, kritisch_hoch: 5.5 },
    beschreibung: 'Wichtig für Herzrhythmus und Muskeln',
    empfehlung_hoch: 'Herzrhythmusstörungen möglich — sofort kontrollieren',
    empfehlung_tief: 'Muskelschwäche, Herzrhythmusstörungen möglich'
  },
  'Natrium': {
    name: 'Natrium', kuerzel: 'Na', gruppe: 'Mineralstoffe',
    einheit: 'mmol/l', min: 135, max: 145,
    zonen: { kritisch_tief: 125, grenz_tief: 135, grenz_hoch: 145, kritisch_hoch: 155 },
    beschreibung: 'Wasserhaushalt und Nervenleitung',
    empfehlung_hoch: 'Dehydration möglich',
    empfehlung_tief: 'Überhydratation oder Hormonstörung prüfen'
  },
  'Magnesium': {
    name: 'Magnesium', kuerzel: 'Mg', gruppe: 'Mineralstoffe',
    einheit: 'mg/dl', min: 1.6, max: 2.6,
    zonen: { kritisch_tief: 1.2, grenz_tief: 1.6, grenz_hoch: 2.6, kritisch_hoch: 3.5 },
    beschreibung: 'Muskeln, Nerven, Herzrhythmus',
    empfehlung_hoch: 'Nierenfunktion prüfen',
    empfehlung_tief: 'Krämpfe möglich — Magnesium supplementieren'
  },

  // ==================== VITAMINE ====================
  'Vitamin D': {
    name: 'Vitamin D (25-OH)', kuerzel: 'VitD', gruppe: 'Vitamine',
    einheit: 'ng/ml', min: 20, max: 70,
    zonen: { kritisch_tief: 10, grenz_tief: 20, grenz_hoch: 70, kritisch_hoch: 100 },
    beschreibung: 'Knochen, Immunsystem, Stimmung',
    empfehlung_hoch: 'Überdosierung möglich — Supplementierung reduzieren',
    empfehlung_tief: 'Supplementierung empfohlen (1000-2000 IE/Tag)'
  },
  'Vitamin B12': {
    name: 'Vitamin B12', kuerzel: 'B12', gruppe: 'Vitamine',
    einheit: 'pg/ml', min: 200, max: 900,
    zonen: { kritisch_tief: 150, grenz_tief: 200, grenz_hoch: 900, kritisch_hoch: 1200 },
    beschreibung: 'Nervensystem und Blutbildung',
    empfehlung_hoch: 'Selten problematisch',
    empfehlung_tief: 'Müdigkeit, Nervenschäden — Supplementierung nötig'
  },
  'Folsäure': {
    name: 'Folsäure', kuerzel: 'Fol', gruppe: 'Vitamine',
    einheit: 'ng/ml', min: 3.0, max: 17.0,
    zonen: { kritisch_tief: 2.0, grenz_tief: 3.0, grenz_hoch: 17.0, kritisch_hoch: 25.0 },
    beschreibung: 'Zellteilung und Blutbildung',
    empfehlung_hoch: 'Nicht problematisch',
    empfehlung_tief: 'Anämie möglich — grünes Gemüse, Supplementierung'
  },

  // ==================== ENTZÜNDUNG ====================
  'CRP': {
    name: 'CRP', kuerzel: 'CRP', gruppe: 'Entzündung',
    einheit: 'mg/l', min: 0, max: 5.0,
    zonen: { kritisch_tief: 0, grenz_tief: 0, grenz_hoch: 5.0, kritisch_hoch: 20.0 },
    beschreibung: 'C-reaktives Protein — Entzündungsmarker',
    empfehlung_hoch: 'Akute Entzündung oder Infektion',
    empfehlung_tief: ''
  },
  'BSG': {
    name: 'BSG (Blutsenkung)', kuerzel: 'BSG', gruppe: 'Entzündung',
    einheit: 'mm/h', min: 0, max: 15,
    zonen: { kritisch_tief: 0, grenz_tief: 0, grenz_hoch: 15, kritisch_hoch: 40 },
    beschreibung: 'Blutsenkungsgeschwindigkeit — Entzündungshinweis',
    empfehlung_hoch: 'Chronische Entzündung oder Infektion prüfen',
    empfehlung_tief: ''
  },

  // ==================== PROSTATA (UROLOGE) ====================
  'PSA': {
    name: 'PSA', kuerzel: 'PSA', gruppe: 'Prostata',
    einheit: 'ng/ml', min: 0, max: 4.0,
    zonen: { kritisch_tief: 0, grenz_tief: 0, grenz_hoch: 4.0, kritisch_hoch: 10.0 },
    beschreibung: 'Prostataspezifisches Antigen',
    empfehlung_hoch: 'Prostatavergrößerung oder -entzündung prüfen',
    empfehlung_tief: ''
  },

  // ==================== HORMONE ====================
  'Testosteron': {
    name: 'Testosteron', kuerzel: 'Testo', gruppe: 'Hormone',
    einheit: 'nmol/l', min: 12, max: 35,
    zonen: { kritisch_tief: 8, grenz_tief: 12, grenz_hoch: 35, kritisch_hoch: 50 },
    beschreibung: 'Männliches Sexualhormon',
    empfehlung_hoch: 'Selten problematisch, ggf. Tumor ausschließen',
    empfehlung_tief: 'Müdigkeit, Libidoverlust — Endokrinologe konsultieren'
  },
  'Progesteron': {
    name: 'Progesteron', kuerzel: 'Prog', gruppe: 'Hormone',
    einheit: 'ng/ml', min: 0.07, max: 1.38,
    zonen: { kritisch_tief: 0, grenz_tief: 0.07, grenz_hoch: 1.38, kritisch_hoch: 3.0 },
    beschreibung: 'Gelbkörperhormon',
    empfehlung_hoch: 'Nebennieren oder Tumordiagnostik prüfen',
    empfehlung_tief: ''
  },
  'Oestradiol': {
    name: 'Oestradiol', kuerzel: 'E2', gruppe: 'Hormone',
    einheit: 'pg/ml', min: 0, max: 47,
    zonen: { kritisch_tief: 0, grenz_tief: 0, grenz_hoch: 47, kritisch_hoch: 80 },
    beschreibung: 'Östrogen — auch beim Mann relevant',
    empfehlung_hoch: 'Erhöhtes Östrogen — Leber, Übergewicht prüfen',
    empfehlung_tief: ''
  },
  'Prolaktin': {
    name: 'Prolaktin', kuerzel: 'PRL', gruppe: 'Hormone',
    einheit: 'ng/ml', min: 2.64, max: 13.13,
    zonen: { kritisch_tief: 1.0, grenz_tief: 2.64, grenz_hoch: 13.13, kritisch_hoch: 25.0 },
    beschreibung: 'Hypophysenhormon',
    empfehlung_hoch: 'Hypophysenadenom ausschließen',
    empfehlung_tief: 'Selten relevant'
  },
  'LH': {
    name: 'LH', kuerzel: 'LH', gruppe: 'Hormone',
    einheit: 'mIU/ml', min: 1.24, max: 8.62,
    zonen: { kritisch_tief: 0.5, grenz_tief: 1.24, grenz_hoch: 8.62, kritisch_hoch: 15.0 },
    beschreibung: 'Luteinisierendes Hormon — steuert Testosteronproduktion',
    empfehlung_hoch: 'Primärer Hypogonadismus möglich',
    empfehlung_tief: 'Sekundärer Hypogonadismus möglich'
  },
  'FSH': {
    name: 'FSH', kuerzel: 'FSH', gruppe: 'Hormone',
    einheit: 'mIU/ml', min: 1.27, max: 10.0,
    zonen: { kritisch_tief: 0.5, grenz_tief: 1.27, grenz_hoch: 10.0, kritisch_hoch: 20.0 },
    beschreibung: 'Follikelstimulierendes Hormon — Fruchtbarkeit',
    empfehlung_hoch: 'Hodeninsuffizienz prüfen',
    empfehlung_tief: 'Hypophyseninsuffizienz möglich'
  },
  'SHBG': {
    name: 'SHBG', kuerzel: 'SHBG', gruppe: 'Hormone',
    einheit: 'nmol/L', min: 13.2, max: 89.5,
    zonen: { kritisch_tief: 8, grenz_tief: 13.2, grenz_hoch: 89.5, kritisch_hoch: 120 },
    beschreibung: 'Sexualhormon-bindendes Globulin',
    empfehlung_hoch: 'Weniger freies Testosteron verfügbar',
    empfehlung_tief: 'Insulinresistenz oder Übergewicht möglich'
  },
  'DHEA-S': {
    name: 'DHEA-S', kuerzel: 'DHEAS', gruppe: 'Hormone',
    einheit: 'µg/dl', min: 80, max: 560,
    zonen: { kritisch_tief: 40, grenz_tief: 80, grenz_hoch: 560, kritisch_hoch: 700 },
    beschreibung: 'Dehydroepiandrosteron-Sulfat — Nebennierenhormon',
    empfehlung_hoch: 'Nebennierentumor ausschließen',
    empfehlung_tief: 'Nebenniereninsuffizienz, Alterung'
  },
  'Freier Androgen Index': {
    name: 'Freier Androgen Index', kuerzel: 'FAI', gruppe: 'Hormone',
    einheit: 'Index', min: 30, max: 109,
    zonen: { kritisch_tief: 15, grenz_tief: 30, grenz_hoch: 109, kritisch_hoch: 150 },
    beschreibung: 'Verhältnis Testosteron/SHBG — freies Testosteron',
    empfehlung_hoch: 'Überschuss an freiem Testosteron',
    empfehlung_tief: 'Testosteronmangel möglich'
  },

  // ==================== GERINNUNG ====================
  'INR': {
    name: 'INR', kuerzel: 'INR', gruppe: 'Gerinnung',
    einheit: '', min: 0.85, max: 1.15,
    zonen: { kritisch_tief: 0.5, grenz_tief: 0.85, grenz_hoch: 1.15, kritisch_hoch: 2.0 },
    beschreibung: 'Blutgerinnungszeit',
    empfehlung_hoch: 'Erhöhte Blutungsneigung',
    empfehlung_tief: 'Erhöhte Thromboseneigung'
  }
};

module.exports = LABORWERTE_REFERENZ;
