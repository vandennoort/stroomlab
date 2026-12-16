import type { OnderdeelKaart } from '../../../model/kaart'

export const pirKaart: OnderdeelKaart = {
  sleutel: 'pir',
  type: 'module',
  inHandleiding: ['5.5'],
  naam: 'Bewegingssensor (PIR)',
  beeldspraak: 'Een wachter met twee ogen voor warmte: ziet het ene oog iets anders dan het andere, dan slaat hij alarm',
  soort: 'sensor',
  richting: {
    heeft: true,
    uitleg: 'Drie pinnen: voeding, signaal en GND. Kijk onder de witte kap of op de print welke welke is.',
  },
  inHetKort: {
    simpel:
      'Alles wat warm is, straalt infrarood uit: mensen en dieren ook. De PIR heeft twee vakjes die dat voelen. Loop je langs, dan ziet eerst het ene vakje je en dan het andere. Dat verschil merkt hij op. Sta je stil, dan zien ze allebei evenveel en blijft hij rustig.',
    verdieping:
      'Passive infrared: hij zendt zelf niets uit. De twee vakjes zitten tegengesteld aangesloten, zodat gelijke straling elkaar opheft. De witte kap is een fresnellens die het beeld in stroken verdeelt, zodat een bewegend lichaam steeds van vakje wisselt.',
  },
  speeltuin: {
    titel: 'Sluip langs de wachter',
    opdracht: 'Laat iemand lopen of stilstaan en kijk wat de twee vakjes zien. Lukt het om langs te komen zonder alarm? Probeer ook een rollende doos.',
  },
  herkennen: [
    { id: 'kap', label: 'Witte kap', uitleg: 'Een lens van plastic. Je kunt hem er voorzichtig afhalen, maar dan ziet hij veel minder ver.' },
    { id: 'print', label: 'Print met twee draaiknopjes', uitleg: 'Een voor de afstand (3 tot 7 meter) en een voor hoe lang het signaal aan blijft (5 tot 300 seconden).' },
    { id: 'pinnen', label: 'Drie pinnen', uitleg: 'VCC, OUT en GND. OUT wordt hoog bij beweging.' },
  ],
  letOp: [
    'Wacht na het aanzetten een minuut. In die tijd stelt hij zich in en geeft hij soms vals alarm.',
    'Draai de twee knopjes tegen de klok in voor een snelle test: korte afstand, korte tijd.',
    'Niet richten op een verwarming, een raam met zon of een ventilator.',
  ],
  verdieping: {
    tekst: [
      'Na een melding blijft OUT een tijdje hoog. Met het dopje op H begint die tijd opnieuw als er weer iets beweegt, op L wacht hij eerst tot de tijd voorbij is.',
      'Achter glas werkt een PIR niet: gewoon glas laat deze warmtestraling niet door.',
    ],
    tabel: {
      kop: ['Instelling', 'Tegen de klok in', 'Met de klok mee'],
      rijen: [['Afstand', '± 3 m', '± 7 m'], ['Tijd', '5 s', '300 s']],
      bron: 'SunFounder-handleiding, onderdeel PIR Motion Sensor Module',
    },
  },
  vragen: [
    {
      vraag: 'Je staat doodstil voor de sensor. Wat ziet hij?',
      opties: ['Niets bijzonders: beide vakjes zien evenveel warmte', 'Beweging, want je bent warm', 'Een foutmelding'],
      juist: 0,
      waarom: 'Hij reageert op het verschil tussen de vakjes. Zonder beweging is er geen verschil.',
    },
    {
      vraag: 'Direct na het aanzetten geeft de sensor alarm, maar er is niemand. Wat doe je?',
      opties: ['De sensor weggooien', 'Een minuut wachten', 'Meer spanning geven'],
      juist: 1,
      waarom: 'Hij moet eerst leren hoe de kamer eruitziet. Dat duurt ongeveer een minuut.',
    },
  ],
}
