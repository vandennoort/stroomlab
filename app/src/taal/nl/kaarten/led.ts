import type { OnderdeelKaart } from '../../../model/kaart'

export const ledKaart: OnderdeelKaart = {
  sleutel: 'led',
  type: 'led',
  inHandleiding: ['2.1', '2.2', '2.4', '5.1', '5.2', '5.5', '5.6', '5.8', '6.3'],
  naam: 'LED',
  beeldspraak: 'Een eenrichtingsdeur met een drempel, die licht geeft als je erdoor gaat',
  soort: 'lichtbron',
  richting: {
    heeft: true,
    uitleg: 'Stroom kan er maar één kant door: van de lange poot (+) naar de korte poot (−). Verkeerd om blijft hij uit, maar er gaat niets stuk.',
  },
  inHetKort: {
    simpel:
      'Een LED is een lampje dat maar één kant op werkt. De stroom moet eerst een drempel over: pas als de spanning hoog genoeg is, gaat hij aan. Hij heeft altijd een weerstand nodig, anders loopt er te veel stroom doorheen.',
    verdieping:
      'LED staat voor light-emitting diode. Een diode geleidt alleen van anode naar kathode, en pas boven de voorwaartse spanning (Vf). Boven Vf neemt de stroom heel snel toe, daarom beperk je hem met een serieweerstand.',
  },
  speeltuin: {
    titel: 'Over de drempel',
    opdracht: 'Schuif de spanning omhoog en kijk wanneer de LED aangaat. Probeer daarna een blauwe LED, en draai hem eens om.',
  },
  herkennen: [
    { id: 'anode', label: 'Lange poot: anode (+)', uitleg: 'Hier gaat de stroom erin. Sluit deze kant aan op de pin (via de weerstand).' },
    { id: 'kathode', label: 'Korte poot: kathode (−)', uitleg: 'Hier gaat de stroom eruit, richting GND.' },
    { id: 'plat', label: 'Platte kant', uitleg: 'De rand van de kop is aan één kant plat. Dat is de kathodekant. Handig als de poten zijn ingekort.' },
    { id: 'binnen', label: 'Binnenkant', uitleg: 'Het grote, schuine plaatje binnenin hoort meestal bij de kathode. Het kleine draadje bij de anode.' },
  ],
  letOp: [
    'Nooit zonder weerstand aansluiten: de LED (en de pin van de ESP32) trekt dan te veel stroom.',
    'Blauwe en witte LEDs hebben een hogere drempel (± 3,1 V). Op 3,3 V branden ze daardoor zwakker dan rode.',
    'Brandt hij niet? Draai hem eerst om. Dat is de meest voorkomende fout.',
  ],
  verdieping: {
    tekst: [
      'De voorwaartse spanning (Vf) is de spanning die over de LED staat als hij brandt. De rest van de spanning valt over de weerstand.',
      'De meeste 5 mm-LEDs zijn gemaakt voor ongeveer 20 mA. Met 3,3 V en 220 Ω kom je bij een rode LED op ± 6 mA: ruim genoeg om goed te zien, en veilig.',
    ],
    formule: { uitdrukking: 'I = (V − Vf) / R', betekenis: 'Stroom = (voedingsspanning − drempel van de LED) / weerstand' },
    tabel: {
      kop: ['Kleur', 'Vf (drempel)', 'Golflengte'],
      rijen: [
        ['Rood', '1,8 – 2,1 V', '620 – 625 nm'],
        ['Geel', '1,9 – 2,2 V', '580 – 590 nm'],
        ['Groen', '1,9 – 2,2 V', '520 – 530 nm'],
        ['Blauw', '3,0 – 3,2 V', '460 – 465 nm'],
        ['Wit', '3,0 – 3,2 V', 'mengsel'],
      ],
      bron: 'SunFounder-handleiding, onderdeel LED',
    },
  },
  vragen: [
    {
      vraag: 'Je zet de korte poot aan IO26 en de lange poot aan GND. Wat gebeurt er?',
      opties: ['De LED brandt gewoon', 'De LED blijft uit, er gaat niets stuk', 'De LED gaat kapot'],
      juist: 1,
      waarom: 'De stroom kan alleen van de lange naar de korte poot. Verkeerd om is de deur dicht: er loopt geen stroom, dus er gebeurt ook niets ergs.',
    },
    {
      vraag: 'Waarom brandt een blauwe LED op 3,3 V met 220 Ω zwakker dan een rode?',
      opties: ['Blauw licht is altijd zwakker', 'De drempel van blauw is hoger, dus er blijft minder spanning over voor stroom', 'De weerstand werkt anders bij blauw'],
      juist: 1,
      waarom: 'Blauw heeft een drempel van ± 3,1 V. Van de 3,3 V blijft dan maar 0,2 V over om stroom door de weerstand te duwen: (3,3 − 3,1) / 220 ≈ 1 mA, tegen ± 6 mA bij rood.',
    },
  ],
}
