import type { OnderdeelKaart } from '../../../model/kaart'

export const irKaart: OnderdeelKaart = {
  sleutel: 'ir',
  type: 'sensor',
  inHandleiding: ['5.14', '6.7'],
  naam: 'IR-ontvanger',
  beeldspraak: 'Een oog voor geheim licht: de afstandsbediening seint met een lamp die jij niet kunt zien',
  soort: 'sensor',
  richting: {
    heeft: true,
    uitleg: 'Met het bolletje naar je toe zijn de pootjes van links naar rechts: OUT, GND en VCC. Verkeerd om kan hij heet worden.',
  },
  inHetKort: {
    simpel:
      'Druk je op de afstandsbediening, dan knippert er voorop een lampje. Dat licht heet infrarood en is voor je ogen onzichtbaar. Elke toets heeft een eigen knipperpatroon. De ontvanger ziet dat patroon en geeft het door aan de ESP32, die opzoekt welke toets erbij hoort.',
    verdieping:
      'Het licht is gemoduleerd op 38 kHz. De ontvanger filtert al het andere licht weg en geeft een schoon digitaal signaal. De afstandsbediening gebruikt het NEC-protocol: een startpuls, een adres, een commando van 8 bits en een controle.',
  },
  speeltuin: {
    titel: 'Sein een toets',
    opdracht: 'Druk op een toets en volg de lichtflitsen. Een lange pauze na een flits is een 1, een korte pauze een 0. Verschilt elke toets?',
  },
  herkennen: [
    { id: 'lens', label: 'Bolletje', uitleg: 'Hierachter zit het lichtgevoelige deel. Richt de afstandsbediening hierop.' },
    { id: 'out', label: 'OUT (links)', uitleg: 'Het signaal naar de ESP32.' },
    { id: 'gnd', label: 'GND (midden)', uitleg: 'De weg terug.' },
    { id: 'vcc', label: 'VCC (rechts)', uitleg: 'De voeding: 3,3 V.' },
  ],
  letOp: [
    'Trek eerst het plastic lipje uit de afstandsbediening, anders maakt de batterij geen contact.',
    'Fel zonlicht bevat ook infrarood en kan storen.',
    'De map ir_rx moet op de ESP32 staan, anders stopt de code meteen.',
  ],
  verdieping: {
    tekst: [
      'Houd de afstandsbediening voor de camera van een telefoon en druk op een toets. Bij veel telefoons zie je het lampje dan paars-wit knipperen: de camera ziet infrarood wél.',
      'Houd je een toets ingedrukt, dan stuurt hij een herhaalcode in plaats van steeds het hele commando. De code in les 5.14 slaat die over.',
    ],
    tabel: {
      kop: ['Eigenschap', 'Waarde'],
      rijen: [['Frequentie', '38 kHz'], ['Voeding', '2,7 – 5 V'], ['Bereik', '8 – 10 m'], ['Toetsen', '21']],
      bron: 'SunFounder-handleiding, onderdeel IR Receiver',
    },
  },
  vragen: [
    {
      vraag: 'Hoe weet de ESP32 welke toets je indrukt?',
      opties: ['Elke toets heeft een andere kleur licht', 'Elke toets heeft een eigen knipperpatroon', 'Elke toets knippert even fel'],
      juist: 1,
      waarom: 'Het patroon staat voor een getal. In de code zoek je op welke toets bij dat getal hoort.',
    },
    {
      vraag: 'Waarom knippert het licht ook nog eens 38.000 keer per seconde?',
      opties: ['Om het verschil te zien met gewoon licht', 'Om batterij te sparen', 'Omdat het lampje kapot is'],
      juist: 0,
      waarom: 'Zonlicht en lampen bevatten ook infrarood, maar niet in dat snelle ritme. Zo haalt de ontvanger het signaal eruit.',
    },
  ],
}
