import type { OnderdeelKaart } from '../../../model/kaart'

export const draadKaart: OnderdeelKaart = {
  sleutel: 'draad',
  type: 'draad',
  inHandleiding: ['2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7', '3.1', '3.2', '4.1', '4.2', '4.3', '5.1', '5.2', '5.3', '5.4', '5.5', '5.6', '5.7', '5.8', '5.9', '5.10', '5.11', '5.12', '5.13', '5.14', '6.1', '6.2', '6.3', '6.4', '6.5', '6.6', '6.7', '6.8'],
  naam: 'Verbindingsdraden',
  beeldspraak: 'Een weg voor de stroom: van A naar B, zonder iets te veranderen',
  soort: 'verbinder',
  richting: { heeft: false, uitleg: 'Stroom kan er beide kanten door. Welk uiteinde waar zit, maakt niet uit.' },
  inHetKort: {
    simpel:
      'Met draden verbind je de ESP32, het breadboard en losse modules. Alle kleuren werken hetzelfde. Kies ze wel slim: rood voor de plus, zwart voor GND. Dan zie je in één oogopslag wat wat is.',
    verdieping:
      'Een draad heeft bijna geen weerstand, dus aan beide kanten staat dezelfde spanning. Er zijn drie soorten uiteinden: mannetje-mannetje, mannetje-vrouwtje en vrouwtje-vrouwtje. Een mannetje heeft een pinnetje, een vrouwtje een gaatje.',
  },
  speeltuin: {
    titel: 'Welke draad past?',
    opdracht: 'Kies wat je met elkaar wilt verbinden en zoek de draad die aan allebei de kanten past.',
  },
  herkennen: [
    { id: 'pin', label: 'Pinnetje (mannetje)', uitleg: 'Past in een gaatje: van het breadboard of van het uitbreidingsbord.' },
    { id: 'huls', label: 'Plastic huls', uitleg: 'Pak de draad hieraan vast, niet aan de draad zelf. Zo trek je hem niet stuk.' },
    { id: 'kleur', label: 'Kleur', uitleg: 'Alleen voor jou. Voor de stroom zijn alle kleuren gelijk.' },
  ],
  letOp: [
    'Trek aan de huls, niet aan het snoer.',
    'Verbind rood (plus) en zwart (GND) nooit rechtstreeks met elkaar: dat is kortsluiting.',
    'Doet niets het meer? Vervang eens een draad. Vanbinnen kan er een breuk zitten die je niet ziet.',
  ],
  verdieping: {
    tekst: [
      'In Stroomlab volgen we een vaste afspraak: rood en oranje voor de plus, zwart voor GND en andere kleuren voor signalen. Zo lees je een schakeling alsof het een kaart is.',
      'De uiteinden hebben een afstand van 2,54 mm, precies een tiende inch. Dat is ook de afstand tussen de gaatjes van het breadboard en de pinnen van een module.',
    ],
  },
  vragen: [
    {
      vraag: 'Je hebt geen rode draad meer. Mag je een groene gebruiken voor de plus?',
      opties: ['Ja, de kleur doet niets met de stroom', 'Nee, groen geleidt slechter', 'Alleen bij 5 V'],
      juist: 0,
      waarom: 'Het plastic heeft een kleurtje, het koper is hetzelfde. Een vaste kleur is alleen handig om het overzicht te houden.',
    },
    {
      vraag: 'Een module heeft uitstekende pinnetjes. Welk uiteinde heeft de draad aan die kant?',
      opties: ['Een mannetje (pinnetje)', 'Een vrouwtje (gaatje)'],
      juist: 1,
      waarom: 'Een pinnetje past in een gaatje. Twee pinnetjes kun je niet op elkaar klikken.',
    },
  ],
}
