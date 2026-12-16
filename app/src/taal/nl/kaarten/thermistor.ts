import type { OnderdeelKaart } from '../../../model/kaart'

export const thermistorKaart: OnderdeelKaart = {
  sleutel: 'thermistor',
  type: 'sensor',
  inHandleiding: ['5.10'],
  naam: 'Thermistor',
  beeldspraak: 'Een weg die bij warmte breder wordt: hoe warmer, hoe makkelijker de stroom erdoor rijdt',
  soort: 'sensor',
  richting: { heeft: false, uitleg: 'Ook dit is een weerstand. Hoe je hem erin steekt, maakt niet uit.' },
  inHetKort: {
    simpel:
      'Een thermistor is een weerstand die op warmte reageert. Hoe warmer hij wordt, hoe minder hij remt. De ESP32 meet dat en rekent het om naar graden. Houd hem maar eens tussen je vingers.',
    verdieping:
      'Dit is een NTC: negative temperature coefficient, de weerstand daalt als de temperatuur stijgt. Bij 25 °C is hij 10 kΩ. Het verband is niet recht, daarom gebruikt de code een formule met een logaritme en de B-waarde 3950.',
  },
  speeltuin: {
    titel: 'Van koud naar warm',
    opdracht: 'Schuif de temperatuur omhoog en volg de weerstand. Daalt die overal even snel? En wat is hij bij precies 25 °C?',
  },
  herkennen: [
    { id: 'kop', label: 'Zwart bolletje', uitleg: 'Hier meet hij. Hoe kleiner, hoe sneller hij opwarmt.' },
    { id: 'poten', label: 'Twee dunne poten', uitleg: 'Buig ze voorzichtig. Welke waar zit, maakt niet uit.' },
  ],
  letOp: [
    'Altijd samen met een weerstand van 10 kΩ. Met 220 Ω klopt de temperatuur niet.',
    'Je vingers warmen hem op. Laat hem even los voordat je de kamer meet.',
    'Er bestaan ook PTC-thermistors. Die werken andersom.',
  ],
  verdieping: {
    tekst: [
      'De formule rekent in kelvin. Dat is de temperatuur in graden Celsius plus 273,15.',
      'Bij lage temperaturen verandert de weerstand veel per graad, bij hoge temperaturen weinig. Een thermistor is dus het gevoeligst als het koud is.',
    ],
    formule: { uitdrukking: '1/T = ln(R / 10 kΩ) / 3950 + 1/298,15', betekenis: 'Van weerstand naar temperatuur in kelvin' },
    tabel: {
      kop: ['Temperatuur', 'Weerstand'],
      rijen: [['0 °C', '± 34 kΩ'], ['25 °C', '10 kΩ'], ['50 °C', '± 3,6 kΩ']],
      bron: 'Berekend met de formule uit de SunFounder-handleiding, onderdeel Thermistor',
    },
  },
  vragen: [
    {
      vraag: 'Je houdt de thermistor tussen warme vingers. Wat doet de weerstand?',
      opties: ['Die stijgt', 'Die daalt', 'Die blijft 10 kΩ'],
      juist: 1,
      waarom: 'Het is een NTC: warmer betekent minder weerstand.',
    },
    {
      vraag: 'Bij welke temperatuur is deze thermistor precies 10 kΩ?',
      opties: ['25 °C', '0 °C', '100 °C'],
      juist: 0,
      waarom: '25 °C is het vaste meetpunt waarop de fabrikant de waarde opgeeft.',
    },
  ],
}
