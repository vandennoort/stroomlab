import type { OnderdeelKaart } from '../../../model/kaart'

export const lcdKaart: OnderdeelKaart = {
  sleutel: 'lcd',
  type: 'module',
  inHandleiding: ['2.6', '6.4', '6.7', '6.8'],
  naam: 'LCD1602-scherm',
  beeldspraak: 'Een prikbord met 32 vakjes: jij zegt welke letter in welk vakje moet, en hij blijft hangen',
  soort: 'lichtbron',
  richting: {
    heeft: true,
    uitleg: 'De vier pinnen hebben elk een eigen taak: GND, VCC, SDA en SCL. Verwissel GND en VCC niet, dan kan het scherm stukgaan.',
  },
  inHetKort: {
    simpel:
      'Op dit scherm passen twee regels van 16 tekens. Achterop zit een printje dat het praatwerk doet, zodat je maar twee draden nodig hebt voor alle letters. Wat je erop zet blijft staan tot je het verandert of wist.',
    verdieping:
      '16 kolommen, 2 regels: 1602. Het printje achterop (PCF8574) zet I2C om naar de aansluitingen van het scherm. I2C gebruikt twee lijnen: SDA voor de data en SCL voor de klok. Elk apparaat heeft een adres; dit scherm meestal 0x27 en soms 0x3F.',
  },
  speeltuin: {
    titel: 'Schrijf op het scherm',
    opdracht: 'Typ een tekst en kijk hoe hij over de twee regels valt. Draai daarna aan het contrast: bij welke stand is de tekst goed te lezen?',
  },
  herkennen: [
    { id: 'scherm', label: 'Scherm', uitleg: 'Twee regels van 16 vakjes. Elk vakje is 5 bij 8 puntjes.' },
    { id: 'rand', label: 'Printje met pinnen', uitleg: 'Achterop zit het I2C-printje met de vier pinnen: GND, VCC, SDA en SCL.' },
    { id: 'contrast', label: 'Blauw knopje achterop: contrast', uitleg: 'Draai eraan met een kleine schroevendraaier. Met de klok mee wordt de tekst donkerder.' },
  ],
  letOp: [
    'Brandt het scherm wel, maar zie je geen letters? Draai aan het blauwe knopje achterop.',
    'Blijft het scherm leeg? Controleer SDA (IO21) en SCL (IO22), en of lcd1602.py op de ESP32 staat.',
    'Zit het dopje op de achterkant er niet op, dan blijft de achtergrondverlichting uit.',
  ],
  verdieping: {
    tekst: [
      'Zonder het I2C-printje zou het scherm minstens zes pinnen van de ESP32 bezet houden. Nu zijn het er twee, en op diezelfde twee kun je ook nog andere I2C-apparaten aansluiten.',
      'Met \\n in je tekst ga je naar de tweede regel. Met lcd.clear() maak je alle vakjes leeg.',
    ],
    tabel: {
      kop: ['Pin', 'Functie', 'In de kit'],
      rijen: [['GND', 'Terug', 'GND'], ['VCC', 'Voeding', '5V'], ['SDA', 'Data', 'IO21'], ['SCL', 'Klok', 'IO22']],
      bron: 'SunFounder-handleiding, onderdeel I2C LCD1602 en les 2.6',
    },
  },
  vragen: [
    {
      vraag: 'Hoeveel tekens passen er op het scherm?',
      opties: ['16', '32', '1602'],
      juist: 1,
      waarom: '16 tekens per regel, 2 regels: samen 32. De naam 1602 is gewoon "16 bij 02".',
    },
    {
      vraag: 'Het scherm geeft licht, maar je ziet geen letters. Wat probeer je eerst?',
      opties: ['Het contrastknopje achterop verdraaien', 'Een nieuw scherm kopen', 'SDA en SCL aan 5V zetten'],
      juist: 0,
      waarom: 'Staat het contrast te laag, dan staan de letters er wel maar zie je ze niet.',
    },
  ],
}
