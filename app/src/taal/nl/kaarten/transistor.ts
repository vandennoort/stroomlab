import type { OnderdeelKaart } from '../../../model/kaart'

export const transistorKaart: OnderdeelKaart = {
  sleutel: 'transistor',
  type: 'transistor',
  inHandleiding: ['3.1', '3.2', '5.6', '6.1', '6.3', '6.4'],
  naam: 'Transistor',
  beeldspraak: 'Een klep in een dikke waterleiding: een klein straaltje uit een dun slangetje duwt hem open',
  soort: 'chip',
  richting: {
    heeft: true,
    uitleg: 'Met de platte kant naar je toe zijn de poten van links naar rechts: emitter (E), basis (B) en collector (C). Draai je hem om, dan zitten E en C verwisseld.',
  },
  inHetKort: {
    simpel:
      'Een pin van de ESP32 kan maar weinig stroom leveren. Met een transistor laat je die kleine stroom een grotere stroom aan- en uitzetten. De ESP32 hoeft alleen het klepje open te duwen; de rest van de stroom komt rechtstreeks uit de voeding.',
    verdieping:
      'Een bipolaire transistor: een kleine stroom door de basis stuurt een veel grotere stroom tussen collector en emitter. De S8050 is een NPN (gaat open als de basis hoog is), de S8550 een PNP (gaat open als de basis laag is).',
  },
  speeltuin: {
    titel: 'Duw de klep open',
    opdracht: 'Schuif de spanning op de basis omhoog en let op de grote stroom. Wissel daarna naar de S8550: wat is er omgekeerd?',
  },
  herkennen: [
    { id: 'opdruk', label: 'Opdruk op de platte kant', uitleg: 'S8050 is een NPN, S8550 een PNP. Ze zien er verder precies hetzelfde uit, dus lees altijd de opdruk.' },
    { id: 'e', label: 'E: emitter (links)', uitleg: 'Bij een NPN gaat de stroom hier weer uit, naar GND.' },
    { id: 'b', label: 'B: basis (midden)', uitleg: 'Het dunne slangetje. Hier komt, via een weerstand, het signaal van de ESP32.' },
    { id: 'c', label: 'C: collector (rechts)', uitleg: 'Bij een NPN komt de grote stroom hier binnen.' },
  ],
  letOp: [
    'Zet altijd een weerstand (1 kΩ) tussen de pin en de basis. Zonder weerstand loopt er te veel stroom uit de pin.',
    'Lees de opdruk: met een S8550 in plaats van een S8050 werkt alles andersom.',
    'Houd de platte kant naar je toe als je E, B en C telt.',
  ],
  verdieping: {
    tekst: [
      'Tussen basis en emitter zit een soort diode met een drempel van ongeveer 0,7 V. Pas daarboven gaat er basisstroom lopen en gaat de transistor open.',
      'Met 3,3 V op de pin en 1 kΩ loopt er (3,3 − 0,7) / 1000 ≈ 2,6 mA door de basis. Dat is genoeg om de transistor helemaal open te zetten voor een LED of zoemer.',
    ],
    formule: { uitdrukking: 'Ib = (Vpin − 0,7) / Rb', betekenis: 'Basisstroom = (spanning van de pin − drempel) / basisweerstand' },
    tabel: {
      kop: ['', 'S8050', 'S8550'],
      rijen: [['Soort', 'NPN', 'PNP'], ['Open als de basis', 'hoog is', 'laag is'], ['Emitter aan', 'GND', 'de plus']],
      bron: 'SunFounder-handleiding, onderdeel Transistor',
    },
  },
  vragen: [
    {
      vraag: 'Waarom sluit je een zoemer aan via een transistor?',
      opties: ['De transistor maakt het geluid mooier', 'Zonder transistor hoor je niets', 'Dan levert de voeding de stroom en hoeft de pin alleen te schakelen'],
      juist: 2,
      waarom: 'De pin duwt alleen het klepje open. De stroom voor de zoemer komt uit de voeding en loopt niet door de ESP32.',
    },
    {
      vraag: 'Wanneer gaat een S8050 (NPN) open?',
      opties: ['Als de basis hoog is', 'Als de basis laag is', 'Altijd, zodra er voeding is'],
      juist: 0,
      waarom: 'Een NPN heeft een stroompje de basis in nodig, dus een hoge pin. Bij de S8550 (PNP) is het precies andersom.',
    },
  ],
}
