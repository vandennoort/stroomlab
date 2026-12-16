import type { OnderdeelKaart } from '../../../model/kaart'

export const breadboardKaart: OnderdeelKaart = {
  sleutel: 'breadboard',
  inHandleiding: ['2.1', '2.2', '2.3', '2.4', '2.5', '3.1', '3.2', '4.1', '4.2', '5.1', '5.2', '5.5', '5.6', '5.7', '5.8', '5.10', '5.13', '5.14', '6.1', '6.3', '6.4', '6.5', '6.6', '6.7', '6.8'],
  naam: 'Breadboard',
  beeldspraak: 'Een stekkerdoos vol verborgen verbindingen: wat in hetzelfde rijtje zit, zit aan elkaar vast',
  soort: 'verbinder',
  richting: {
    heeft: false,
    uitleg: 'Je kunt het bord draaien zoals je wilt. Let wel op de plus en min langs de rand: zo raak je niet in de war.',
  },
  inHetKort: {
    simpel:
      'Op een breadboard bouw je een schakeling zonder te solderen. Onder de gaatjes zitten metalen strips. Steek je twee pootjes in dezelfde strip, dan zijn ze met elkaar verbonden, alsof er een draad tussen zit.',
    verdieping:
      'Het bord heeft 830 gaatjes. In het middendeel zijn steeds 5 gaatjes van een kolom verbonden: a–e boven het middenkanaal en f–j eronder. De vier rails langs de randen lopen over de hele lengte door en gebruik je voor de voeding.',
  },
  speeltuin: {
    titel: 'Wat zit aan elkaar vast?',
    opdracht: 'Tik op een gaatje en zie welke gaatjes ermee verbonden zijn. Zoek daarna een gaatje aan de andere kant van het middenkanaal: hoort dat erbij?',
  },
  herkennen: [
    { id: 'plus', label: 'Plus-rail (rode lijn)', uitleg: 'Alle gaatjes langs de rode lijn zijn verbonden. Hier zet je 3,3 V of 5 V op.' },
    { id: 'min', label: 'Min-rail (blauwe lijn)', uitleg: 'Alle gaatjes langs de blauwe lijn zijn verbonden. Hier sluit je GND op aan.' },
    { id: 'kolom', label: 'Rijtje van 5', uitleg: 'a, b, c, d en e in dezelfde kolom zijn verbonden. De kolom ernaast is een nieuwe strip.' },
    { id: 'kanaal', label: 'Middenkanaal', uitleg: 'Hier stopt de verbinding. Een chip zet je er overheen, zodat de pootjes links en rechts niet aan elkaar zitten.' },
  ],
  letOp: [
    'Zet de twee pootjes van een onderdeel nooit in hetzelfde rijtje van 5: dan slaat de stroom het onderdeel over.',
    'De plus-rail boven en de plus-rail onder zitten niet aan elkaar vast.',
    'Werkt het niet? Tel de kolommen na. Eén gaatje ernaast is de meest gemaakte fout.',
    'Duw pootjes recht en helemaal naar beneden. Een half ingestoken pootje maakt soms wel en soms geen contact.',
  ],
  verdieping: {
    tekst: [
      'Elke strip is een veertje van metaal dat het pootje vastklemt. Daarom voel je een klein beetje weerstand als je iets insteekt.',
      'Het breadboard is voor proefopstellingen met een lage spanning. Er zit plakband op de achterkant: laat dat zitten, anders kunnen de veertjes eruit vallen.',
    ],
    tabel: {
      kop: ['Eigenschap', 'Waarde'],
      rijen: [['Gaatjes', '830 (630 in het midden, 200 in de rails)'], ['Afmeting', '163 × 54 × 8 mm'], ['Stroom', '3 tot 5 A'], ['Draaddikte', '20–29 AWG']],
      bron: 'SunFounder-handleiding, onderdeel Breadboard',
    },
  },
  vragen: [
    {
      vraag: 'Welke twee gaatjes zijn met elkaar verbonden?',
      opties: ['a1 en a2', 'a1 en e1', 'e1 en f1'],
      juist: 1,
      waarom: 'a tot en met e in dezelfde kolom vormen één strip. a2 is een andere kolom, en tussen e en f zit het middenkanaal.',
    },
    {
      vraag: 'Je zet beide poten van een weerstand in kolom 10, in gaatje a en c. Wat gebeurt er?',
      opties: ['De weerstand remt dubbel zo hard', 'De weerstand gaat stuk', 'De stroom loopt via de strip en slaat de weerstand over'],
      juist: 2,
      waarom: 'a10 en c10 zitten al aan elkaar vast. De strip is de makkelijkste weg, dus door de weerstand loopt bijna niets.',
    },
  ],
}
