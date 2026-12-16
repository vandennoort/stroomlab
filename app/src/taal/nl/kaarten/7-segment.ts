import type { OnderdeelKaart } from '../../../model/kaart'

export const zevenSegmentKaart: OnderdeelKaart = {
  sleutel: '7-segment',
  type: 'cijfer',
  inHandleiding: ['2.5', '6.6'],
  naam: '7-segmentdisplay',
  beeldspraak: 'Een 8 van zeven lichtstreepjes: laat je er een paar uit, dan staat er een ander cijfer',
  soort: 'lichtbron',
  richting: {
    heeft: true,
    uitleg: 'De punt hoort rechtsonder. Ondersteboven kloppen de streepjes niet meer met de draden.',
  },
  inHetKort: {
    simpel:
      'Dit display is niets meer dan acht LEDs in een doosje: zeven streepjes en een punt. Elk streepje heeft een letter, van a tot en met g. Voor een 1 zet je alleen de twee rechter streepjes aan, voor een 8 allemaal.',
    verdieping:
      'Een display met gemeenschappelijke kathode: de minnen van alle segmenten zitten samen op de middelste pinnen. Een segment brandt als zijn eigen pin hoog is. Acht segmenten passen precies in één byte, en dus op één 74HC595.',
  },
  speeltuin: {
    titel: 'Teken een cijfer',
    opdracht: 'Tik op de streepjes en maak een 4. Kijk hoe de bits meeveranderen: dat getal stuurt de code naar de chip. Kun je ook een letter maken?',
  },
  herkennen: [
    { id: 'segment', label: 'Segmenten a tot en met g', uitleg: 'a is het bovenste streepje. Daarna met de klok mee: b, c, d, e, f. g is het midden.' },
    { id: 'punt', label: 'Punt (dp)', uitleg: 'Het achtste lampje, rechtsonder. Daaraan zie je ook wat onder is.' },
    { id: 'com', label: 'Middelste pinnen: GND', uitleg: 'De middelste pin boven en onder is de gedeelde min. Je hoeft er maar één aan te sluiten.' },
  ],
  letOp: [
    'Elk segment is een LED en heeft dus een weerstand van 220 Ω nodig.',
    'Zet het display over het middenkanaal van het breadboard, met de punt rechtsonder.',
    'Zie je rare tekens? Dan zijn er twee draden verwisseld. Zet de segmenten één voor één aan en zoek uit welke.',
  ],
  verdieping: {
    tekst: [
      'Schrijf de segmenten op van dp naar a, met een 1 voor aan en een 0 voor uit. Een 2 wordt dan 01011011. In hexadecimaal is dat 0x5B, en dat zie je terug in de code van les 2.5.',
      'Op de zijkant staat een typenummer. Meestal betekent een A dat de min gedeeld is (common cathode) en een B dat de plus gedeeld is (common anode).',
    ],
    tabel: {
      kop: ['Cijfer', 'dp g f e d c b a', 'Hex'],
      rijen: [
        ['0', '0 0 1 1 1 1 1 1', '0x3F'], ['1', '0 0 0 0 0 1 1 0', '0x06'], ['2', '0 1 0 1 1 0 1 1', '0x5B'], ['3', '0 1 0 0 1 1 1 1', '0x4F'],
        ['4', '0 1 1 0 0 1 1 0', '0x66'], ['5', '0 1 1 0 1 1 0 1', '0x6D'], ['6', '0 1 1 1 1 1 0 1', '0x7D'], ['7', '0 0 0 0 0 1 1 1', '0x07'],
        ['8', '0 1 1 1 1 1 1 1', '0x7F'], ['9', '0 1 1 0 1 1 1 1', '0x6F'],
      ],
      bron: 'SunFounder-handleiding, onderdeel 7-segment Display',
    },
  },
  vragen: [
    {
      vraag: 'Welke segmenten branden bij een 1?',
      opties: ['b en c', 'e en f', 'a en d'],
      juist: 0,
      waarom: 'b en c zijn de twee streepjes aan de rechterkant.',
    },
    {
      vraag: 'Waarom passen de segmenten zo goed bij een 74HC595?',
      opties: ['Ze werken allebei op 5 V', 'Het display heeft 8 lampjes en de chip 8 uitgangen', 'De chip kan zelf tellen'],
      juist: 1,
      waarom: 'Zeven streepjes en een punt zijn acht LEDs. Eén byte is acht bits. Elke bit stuurt één streepje.',
    },
  ],
}
