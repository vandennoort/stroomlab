import type { OnderdeelKaart } from '../../../model/kaart'

export const dht11Kaart: OnderdeelKaart = {
  sleutel: 'dht11',
  type: 'sensor',
  inHandleiding: ['5.13', '6.8'],
  naam: 'Temperatuur en vocht (DHT11)',
  beeldspraak: 'Een weerstation met een telegraaf: hij meet zelf en seint het antwoord over één draad',
  soort: 'sensor',
  richting: {
    heeft: true,
    uitleg: 'Met de roosterkant naar je toe is het linker pootje VCC en het rechter GND. Verkeerd om wordt hij heet en kan hij stukgaan.',
  },
  inHetKort: {
    simpel:
      'De DHT11 meet hoe warm het is en hoeveel vocht er in de lucht zit. Binnenin zit een chipje dat alles al voor je uitrekent. De ESP32 vraagt: "hoe is het?" en krijgt een antwoord van 40 enen en nullen terug.',
    verdieping:
      'Een digitale sensor met een vochtgevoelige weerstand, een NTC en een 8-bits microcontroller. Het antwoord bestaat uit vijf bytes: twee voor vocht, twee voor temperatuur en een controlegetal. Klopt de optelsom niet, dan is er iets misgegaan.',
  },
  speeltuin: {
    titel: 'Lees het telegram',
    opdracht: 'Stel temperatuur en vocht in en bekijk de vijf bytes. Kun je narekenen hoe het controlegetal ontstaat? Stuur daarna een storing mee.',
  },
  herkennen: [
    { id: 'rooster', label: 'Rooster', uitleg: 'Hierdoor komt de lucht bij de sensor. Dek het niet af.' },
    { id: 'vcc', label: 'Pootje 1: VCC', uitleg: 'De voeding, in de les 3,3 V.' },
    { id: 'data', label: 'Pootje 2: DATA', uitleg: 'De ene draad waarover vraag en antwoord gaan.' },
    { id: 'leeg', label: 'Pootje 3: leeg', uitleg: 'Dit pootje doet niets. Laat het los.' },
    { id: 'gnd', label: 'Pootje 4: GND', uitleg: 'De weg terug.' },
  ],
  letOp: [
    'Vraag niet vaker dan één keer per seconde: de sensor heeft tijd nodig om te meten.',
    'Een foutmelding af en toe is normaal. De code probeert het gewoon opnieuw.',
    'Hij is niet heel precies: reken op 2 graden en 5 procent verschil.',
  ],
  verdieping: {
    tekst: [
      'Luchtvochtigheid is een percentage: hoeveel water er in de lucht zit, vergeleken met het meeste dat erin past bij die temperatuur. Adem maar eens zachtjes over de sensor.',
      'Het controlegetal is de som van de eerste vier bytes. Wordt die groter dan 255, dan telt alleen het deel dat in één byte past.',
    ],
    tabel: {
      kop: ['Meting', 'Bereik', 'Nauwkeurigheid'],
      rijen: [['Temperatuur', '0 – 60 °C', '± 2 °C'], ['Luchtvochtigheid', '20 – 90%', '± 5%']],
      bron: 'SunFounder-handleiding, onderdeel DHT11',
    },
  },
  vragen: [
    {
      vraag: 'Waar is het controlegetal voor?',
      opties: ['Om te tellen hoe vaak je gemeten hebt', 'Om te zien of het bericht goed is overgekomen', 'Om de sensor aan te zetten'],
      juist: 1,
      waarom: 'De ESP32 telt de vier getallen zelf op. Komt er iets anders uit, dan is er onderweg een bit omgevallen.',
    },
    {
      vraag: 'Hoeveel pootjes van de DHT11 gebruik je echt?',
      opties: ['3', '4', '2'],
      juist: 0,
      waarom: 'VCC, DATA en GND. Het derde pootje is nergens op aangesloten.',
    },
  ],
}
