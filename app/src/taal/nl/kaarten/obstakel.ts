import type { OnderdeelKaart } from '../../../model/kaart'

export const obstakelKaart: OnderdeelKaart = {
  sleutel: 'obstakel',
  type: 'module',
  inHandleiding: ['5.3', '6.2'],
  naam: 'Obstakelsensor',
  beeldspraak: 'Een hand voor een zaklamp: zie je het licht op je hand, dan staat er iets in de weg',
  soort: 'sensor',
  richting: {
    heeft: true,
    uitleg: 'Drie pinnen: VCC, GND en OUT. De twee lampjes wijzen in de richting waarin hij kijkt.',
  },
  inHetKort: {
    simpel:
      'Het ene lampje zendt onzichtbaar licht uit, het andere kijkt of er iets terugkomt. Staat er iets voor, dan kaatst het licht terug en geeft de module een seintje. Hij zegt alleen dat er iets is, niet hoe ver weg.',
    verdieping:
      'Een infraroodzender en -ontvanger met een vergelijker. OUT is normaal hoog en wordt laag als er genoeg licht terugkomt. Met de potmeter stel je de afstand in, tussen ongeveer 2 en 30 cm.',
  },
  speeltuin: {
    titel: 'Kom eens dichterbij',
    opdracht: 'Schuif het obstakel naar de sensor toe tot hij het ziet. Draai daarna aan de gevoeligheid, en probeer ook eens een zwart voorwerp.',
  },
  herkennen: [
    { id: 'zender', label: 'Heldere LED: zender', uitleg: 'Zendt infrarood licht uit. Je ziet hem niet branden.' },
    { id: 'ontvanger', label: 'Zwarte LED: ontvanger', uitleg: 'Vangt het teruggekaatste licht op.' },
    { id: 'potmeter', label: 'Draaiknopje', uitleg: 'Stelt in vanaf welke afstand hij iets meldt.' },
    { id: 'lampje', label: 'Controlelampje', uitleg: 'Gaat branden als hij iets ziet. Handig bij het afstellen.' },
    { id: 'pinnen', label: 'Drie pinnen', uitleg: 'OUT, GND en VCC: lees de letters op de print.' },
  ],
  letOp: [
    'Let op: 0 betekent "ik zie iets" en 1 betekent "vrij". Dat is andersom dan je misschien verwacht.',
    'Zwarte en matte voorwerpen ziet hij pas van dichtbij, want die kaatsen weinig licht terug.',
    'Fel zonlicht kan hem in de war brengen.',
  ],
  verdieping: {
    tekst: [
      'Hij werkt net als de lijnvolger, maar dan vooruit in plaats van naar beneden. De lijnvolger vraagt: hoe donker is het? De obstakelsensor vraagt: is er iets?',
      'Wil je weten hoe ver iets weg is, gebruik dan de ultrasone sensor. Die meet de tijd van een echo in plaats van de hoeveelheid licht.',
    ],
    tabel: {
      kop: ['Voor de sensor', 'OUT', 'Lampje'],
      rijen: [['Niets', '1', 'uit'], ['Iets dichtbij', '0', 'aan']],
      bron: 'SunFounder-handleiding, onderdeel Obstacle Avoidance Module',
    },
  },
  vragen: [
    {
      vraag: 'De ESP32 leest 0. Wat betekent dat?',
      opties: ['Er staat niets voor de sensor', 'De sensor is stuk', 'Er staat iets voor de sensor'],
      juist: 2,
      waarom: 'OUT is normaal hoog (1) en zakt naar 0 zodra er licht terugkaatst.',
    },
    {
      vraag: 'Waarom ziet hij een zwarte sok minder goed dan een wit vel papier?',
      opties: ['Zwart kaatst minder licht terug', 'Een sok is te zacht', 'Zwart is verder weg'],
      juist: 0,
      waarom: 'De sensor kijkt naar hoeveel licht er terugkomt, en zwart slikt het meeste in.',
    },
  ],
}
