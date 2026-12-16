import type { OnderdeelKaart } from '../../../model/kaart'

export const kantelKaart: OnderdeelKaart = {
  sleutel: 'kantel',
  type: 'sensor',
  inHandleiding: ['5.2'],
  naam: 'Kantelschakelaar',
  beeldspraak: 'Een knop met een knikker erin: de zwaartekracht drukt, niet jouw vinger',
  soort: 'sensor',
  richting: {
    heeft: false,
    uitleg: 'De twee pootjes mag je omwisselen. Wel belangrijk is hoe hij staat: rechtop, met de pootjes naar beneden, maakt hij contact.',
  },
  inHetKort: {
    simpel:
      'In het busje zit een metalen balletje. Staat het rechtop, dan ligt het balletje op de twee contacten en is de verbinding dicht. Kantel je het, dan rolt het balletje weg en is de verbinding open. Voor de ESP32 is het gewoon een knop.',
    verdieping:
      'Een SW520D-balschakelaar. Hij geeft alleen aan of uit, geen hoek. Je leest hem dus digitaal, met een pull-down-weerstand van 10 kΩ, net als een drukknop.',
  },
  speeltuin: {
    titel: 'Laat de knikker rollen',
    opdracht: 'Kantel het busje langzaam. Bij welke hoek rolt het balletje weg van de contacten?',
  },
  herkennen: [
    { id: 'huis', label: 'Metalen busje', uitleg: 'Daarbinnen rolt het balletje. Schud maar: je hoort het.' },
    { id: 'voet', label: 'Voet met contacten', uitleg: 'Hier ligt het balletje op als de schakelaar rechtop staat.' },
    { id: 'poten', label: 'Twee pootjes', uitleg: 'Het maakt niet uit welke waar zit.' },
  ],
  letOp: [
    'Hij meet geen hoek, alleen rechtop of gekanteld.',
    'Bij trillingen stuitert het balletje. Je leest dan snel achter elkaar 0 en 1.',
    'Vergeet de weerstand van 10 kΩ naar GND niet, net als bij de drukknop.',
  ],
  verdieping: {
    tekst: [
      'Je vindt dit soort schakelaars in apparaten die uit moeten als ze omvallen, zoals een straalkachel, en in schoenen met lampjes.',
      'Wil je weten hoe schuin iets staat, dan heb je een versnellingsmeter nodig. Die zit bijvoorbeeld in je telefoon.',
    ],
  },
  vragen: [
    {
      vraag: 'Waarom kun je dezelfde code gebruiken als bij de drukknop?',
      opties: ['Allebei zijn ze een schakelaar: open of dicht', 'Ze zijn van hetzelfde merk', 'De ESP32 herkent zelf wat eraan zit'],
      juist: 0,
      waarom: 'De pin ziet alleen of er verbinding is. Of een vinger of een balletje dat doet, maakt niet uit.',
    },
    {
      vraag: 'Kun je met deze schakelaar meten of iets 10 of 20 graden schuin staat?',
      opties: ['Ja, met een spanningsmeter', 'Nee, hij kent alleen dicht of open'],
      juist: 1,
      waarom: 'Het balletje ligt op de contacten of niet. Daartussen zit niets.',
    },
  ],
}
