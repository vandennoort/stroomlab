import type { OnderdeelKaart } from '../../../model/kaart'

export const potmeterKaart: OnderdeelKaart = {
  sleutel: 'potmeter',
  type: 'sensor',
  inHandleiding: ['5.8', '6.5'],
  naam: 'Draaiknop (potmeter)',
  beeldspraak: 'Een glijbaan van 3,3 V naar 0: de knop bepaalt op welke hoogte jij staat',
  soort: 'sensor',
  richting: {
    heeft: false,
    uitleg: 'Wissel je de twee buitenste poten om, dan gaat er niets stuk. De knop werkt dan alleen andersom. De middelste poot is altijd het signaal.',
  },
  inHetKort: {
    simpel:
      'Binnenin zit een strookje dat de stroom remt, met een schuifje erop. Aan het ene eind staat 3,3 V, aan het andere 0 V. Draai je aan de knop, dan glijdt het schuifje erover en krijg je elke spanning daartussen.',
    verdieping:
      'Een potmeter is een weerstand met een verplaatsbare aftakking: de loper. Hij werkt als spanningsdeler. De ESP32 meet de spanning op de loper met een ADC en maakt er een getal van 0 tot 4095 van.',
  },
  speeltuin: {
    titel: 'Draai aan de spanning',
    opdracht: 'Draai de knop en kijk hoe de spanning en het getal van de ESP32 meelopen. Bij welke stand lees je precies de helft?',
  },
  herkennen: [
    { id: 'knop', label: 'Draaiknop', uitleg: 'Draait ongeveer driekwart rond en stopt dan. Draai niet door.' },
    { id: 'buiten', label: 'Buitenste poot', uitleg: 'De ene buitenste poot gaat naar 3,3 V, de andere naar GND.' },
    { id: 'loper', label: 'Middelste poot: de loper', uitleg: 'Hier komt de ingestelde spanning uit. Deze gaat naar een meetpin, zoals IO35.' },
  ],
  letOp: [
    'De middelste poot hoort bij de meetpin, niet bij de voeding.',
    'Gebruik 3,3 V en geen 5 V: een pin van de ESP32 kan geen 5 V aan.',
    'Het getal springt altijd een beetje, ook als je de knop stilhoudt. Dat is normaal.',
  ],
  verdieping: {
    tekst: [
      'Tussen de twee buitenste poten blijft de weerstand altijd gelijk. Alleen de verdeling verandert: wat er aan de ene kant bij komt, gaat er aan de andere kant af.',
      'De ADC van de ESP32 heeft 12 bits: 4096 stappen, van 0 tot 4095. Vlak bij de uitersten is hij minder precies.',
    ],
    formule: { uitdrukking: 'V = 3,3 × getal / 4095', betekenis: 'Van het gemeten getal terug naar de spanning' },
  },
  vragen: [
    {
      vraag: 'De ESP32 leest 2048. Waar staat de knop ongeveer?',
      opties: ['Helemaal links', 'In het midden', 'Helemaal rechts'],
      juist: 1,
      waarom: '2048 is de helft van 4095. Op de loper staat dan ongeveer 1,65 V.',
    },
    {
      vraag: 'Je wisselt de twee buitenste poten om. Wat gebeurt er?',
      opties: ['De knop werkt andersom', 'De potmeter gaat stuk', 'Je leest altijd 0'],
      juist: 0,
      waarom: 'De glijbaan loopt nu de andere kant op: wat eerst hoog was, is nu laag.',
    },
  ],
}
