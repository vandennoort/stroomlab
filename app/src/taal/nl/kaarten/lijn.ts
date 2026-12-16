import type { OnderdeelKaart } from '../../../model/kaart'

export const lijnKaart: OnderdeelKaart = {
  sleutel: 'lijn',
  type: 'module',
  inHandleiding: ['5.4'],
  naam: 'Lijnvolger',
  beeldspraak: 'Een zaklamp in het donker: van een witte muur komt licht terug, van een zwarte bijna niets',
  soort: 'sensor',
  richting: {
    heeft: true,
    uitleg: 'Drie pinnen, met de letters op de print: S is het signaal, V+ de voeding en G de GND.',
  },
  inHetKort: {
    simpel:
      'De sensor schijnt met onzichtbaar licht naar beneden en kijkt hoeveel er terugkomt. Wit kaatst het licht terug, zwart slikt het in. Zo weet een robot of hij nog boven de zwarte lijn rijdt.',
    verdieping:
      'Een TCRT5000: een infrarood-LED en een fototransistor naast elkaar. Een vergelijker (LM393) vergelijkt het gemeten licht met een grens die je met de potmeter instelt. Zwart geeft 1, wit geeft 0.',
  },
  speeltuin: {
    titel: 'Rijd over de lijn',
    opdracht: 'Schuif de sensor over het papier. Let op het licht dat terugkomt en op de uitgang. Til hem daarna eens van het papier: wat denkt hij dan?',
  },
  herkennen: [
    { id: 'zender', label: 'Zender (blauw)', uitleg: 'De infrarood-LED. Hij brandt, maar je ziet het niet.' },
    { id: 'ontvanger', label: 'Ontvanger (zwart)', uitleg: 'Vangt het licht op dat terugkaatst.' },
    { id: 'potmeter', label: 'Draaiknopje', uitleg: 'Hiermee stel je in hoe donker iets moet zijn om "zwart" te heten.' },
    { id: 'pinnen', label: 'S, V+ en G', uitleg: 'Signaal, voeding en GND.' },
  ],
  letOp: [
    'Houd de sensor heel dicht bij het papier: 1 tot 8 millimeter, het liefst 2,5.',
    'Hang je hem in de lucht, dan komt er geen licht terug en denkt hij dat hij zwart ziet.',
    'Glanzend zwart kan toch licht terugkaatsen. Dof zwart tape of stift werkt beter.',
  ],
  verdieping: {
    tekst: [
      'Het lampje op de module is een handige hulp: het brandt als hij wit ziet. Draai aan de potmeter tot het precies uitgaat boven de lijn.',
      'Een robot met twee of drie van deze sensoren naast elkaar kan ook zien aan welke kant hij van de lijn afraakt.',
    ],
    tabel: {
      kop: ['Onder de sensor', 'Licht terug', 'S'],
      rijen: [['Wit', 'veel', '0'], ['Zwart', 'weinig', '1'], ['Niets (opgetild)', 'weinig', '1']],
      bron: 'SunFounder-handleiding, onderdeel Line Tracking Module',
    },
  },
  vragen: [
    {
      vraag: 'Je tilt de sensor hoog op van wit papier. Wat geeft hij?',
      opties: ['0, want het papier is wit', '1, want er komt geen licht terug', 'Niets'],
      juist: 1,
      waarom: 'Hij kan niet zien waarom er weinig licht terugkomt. Zwart of te ver weg is voor hem hetzelfde.',
    },
    {
      vraag: 'Wat doet zwart met het licht van de sensor?',
      opties: ['Het slikt het in', 'Het kaatst het terug', 'Het maakt het rood'],
      juist: 0,
      waarom: 'Daarom is iets zwart: het neemt het meeste licht op in plaats van het terug te sturen.',
    },
  ],
}
