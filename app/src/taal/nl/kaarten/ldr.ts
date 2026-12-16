import type { OnderdeelKaart } from '../../../model/kaart'

export const ldrKaart: OnderdeelKaart = {
  sleutel: 'ldr',
  type: 'sensor',
  inHandleiding: ['5.7', '6.3', '6.8'],
  naam: 'Lichtsensor (LDR)',
  beeldspraak: 'Een deur die opengaat voor licht: hoe lichter, hoe makkelijker de stroom erdoor kan',
  soort: 'sensor',
  richting: { heeft: false, uitleg: 'Het is een weerstand, dus hij werkt beide kanten op hetzelfde.' },
  inHetKort: {
    simpel:
      'Een LDR is een weerstand die op licht reageert. In het donker remt hij de stroom heel sterk, in fel licht bijna niet. Samen met een gewone weerstand maak je daar een spanning van, en die kan de ESP32 meten.',
    verdieping:
      'Light-dependent resistor. Licht maakt in het materiaal extra ladingsdragers vrij, waardoor de weerstand daalt: van megaohms in het donker tot honderden ohms in fel licht. Met 10 kΩ vormt hij een spanningsdeler.',
  },
  speeltuin: {
    titel: 'Doe het licht aan',
    opdracht: 'Schuif van donker naar fel licht. Kijk naar de weerstand en naar het getal dat de ESP32 leest. Gaan ze allebei dezelfde kant op?',
  },
  herkennen: [
    { id: 'baan', label: 'Kronkelbaan', uitleg: 'Het lichtgevoelige deel. De kronkel maakt het oppervlak groot.' },
    { id: 'poten', label: 'Twee poten', uitleg: 'Even lang, en welke waar zit maakt niet uit.' },
  ],
  letOp: [
    'Altijd samen met een weerstand van 10 kΩ gebruiken. Een losse LDR geeft geen spanning die je kunt meten.',
    'In les 5.7 betekent meer licht een kleiner getal. Dat komt door de plek van de LDR in de schakeling.',
    'Schijnt er een LED vlakbij, dan meet je die mee.',
  ],
  verdieping: {
    tekst: [
      'In les 5.7 loopt de stroom van 3,3 V door 10 kΩ naar de meetpin, en daarna door de LDR naar GND. Remt de LDR minder, dan zakt de spanning op de meetpin.',
      'Een LDR is wat traag: na een flits duurt het even voordat hij weer op zijn oude waarde is. Voor dag en nacht is dat prima, voor snelle lichtsignalen niet.',
    ],
    formule: { uitdrukking: 'V = 3,3 × Rldr / (10 kΩ + Rldr)', betekenis: 'Spanning op de meetpin in les 5.7' },
  },
  vragen: [
    {
      vraag: 'Wat gebeurt er met de weerstand van een LDR als het licht feller wordt?',
      opties: ['Die wordt kleiner', 'Die wordt groter', 'Die blijft gelijk'],
      juist: 0,
      waarom: 'Licht opent de deur: de stroom komt er makkelijker door.',
    },
    {
      vraag: 'Waarom heb je een extra weerstand van 10 kΩ nodig?',
      opties: ['Om de LDR te beschermen tegen licht', 'Om de ESP32 sneller te maken', 'Samen verdelen ze de spanning, en die kan de ESP32 meten'],
      juist: 2,
      waarom: 'De ESP32 meet spanning, geen weerstand. Met twee weerstanden achter elkaar wordt de verandering een spanning.',
    },
  ],
}
