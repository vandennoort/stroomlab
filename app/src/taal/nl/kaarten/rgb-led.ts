import type { OnderdeelKaart } from '../../../model/kaart'

export const rgbLedKaart: OnderdeelKaart = {
  sleutel: 'rgb-led',
  type: 'rgb-led',
  inHandleiding: ['2.3'],
  naam: 'RGB-LED',
  beeldspraak: 'Drie verfpotten van licht in één lampje: meng rood, groen en blauw tot elke kleur',
  soort: 'lichtbron',
  richting: {
    heeft: true,
    uitleg: 'De langste poot is GND. Houd je hem zo dat die de tweede van links is, dan is de volgorde: rood, GND, groen, blauw.',
  },
  inHetKort: {
    simpel:
      'In een RGB-LED zitten drie kleine LEDs: rood, groen en blauw. Ze zitten zo dicht bij elkaar dat je oog er één kleur van maakt. Door elk van de drie feller of zachter te zetten, meng je bijna elke kleur.',
    verdieping:
      'Drie LEDs met een gemeenschappelijke kathode (common cathode): de drie minnen zitten samen aan één poot. Met PWM regel je per kleur de helderheid. Met 256 stappen per kleur zijn er 16.777.216 combinaties.',
  },
  speeltuin: {
    titel: 'Meng je kleur',
    opdracht: 'Schuif met rood, groen en blauw. Kun je geel maken zonder gele LED? En wit?',
  },
  herkennen: [
    { id: 'rood', label: 'Eerste poot: rood', uitleg: 'De buitenste poot naast de langste. Via een weerstand van 220 Ω naar een pin.' },
    { id: 'gnd', label: 'Langste poot: GND', uitleg: 'De gedeelde min van alle drie de kleuren. Deze gaat naar GND, zonder weerstand.' },
    { id: 'groen', label: 'Derde poot: groen', uitleg: 'Ook met een eigen weerstand.' },
    { id: 'blauw', label: 'Vierde poot: blauw', uitleg: 'Ook met een eigen weerstand.' },
  ],
  letOp: [
    'Elke kleur heeft een eigen weerstand nodig. Eén weerstand bij GND werkt niet goed: de kleuren beïnvloeden elkaar dan.',
    'Kloppen de kleuren niet? Dan zit de LED waarschijnlijk omgedraaid, of zijn twee draden verwisseld.',
    'Er bestaan ook RGB-LEDs met een gedeelde plus. Daarbij werkt alles andersom. In deze kit zit de soort met een gedeelde min.',
  ],
  verdieping: {
    tekst: [
      'Licht mengen gaat anders dan verf mengen. Verf neemt licht weg, dus alles door elkaar wordt donker. Licht tel je bij elkaar op, dus alles samen wordt wit.',
      'Groen en blauw hebben een hogere drempel dan rood. Op 3,3 V brandt rood daardoor vaak feller, en is "alles vol" niet precies wit.',
    ],
    tabel: {
      kop: ['Kleur', 'Vf (drempel)'],
      rijen: [['Rood', '2,0 – 2,2 V'], ['Groen', '3,0 – 3,2 V'], ['Blauw', '3,0 – 3,2 V']],
      bron: 'SunFounder-handleiding, onderdeel RGB LED',
    },
  },
  vragen: [
    {
      vraag: 'Welke twee kleuren licht geven samen geel?',
      opties: ['Rood en blauw', 'Rood en groen', 'Groen en blauw'],
      juist: 1,
      waarom: 'Rood en groen licht samen ziet je oog als geel. Bij verf werkt het anders, want verf neemt licht weg.',
    },
    {
      vraag: 'Waar gaat de langste poot naartoe?',
      opties: ['Naar 3,3 V', 'Naar een pin van de ESP32', 'Naar GND'],
      juist: 2,
      waarom: 'Het is de gedeelde min van de drie kleuren. De andere drie poten gaan via een weerstand naar een pin.',
    },
  ],
}
