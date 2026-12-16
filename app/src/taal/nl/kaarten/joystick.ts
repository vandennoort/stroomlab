import type { OnderdeelKaart } from '../../../model/kaart'

export const joystickKaart: OnderdeelKaart = {
  sleutel: 'joystick',
  type: 'module',
  inHandleiding: ['5.11'],
  naam: 'Joystick',
  beeldspraak: 'Twee draaiknoppen onder één hendel, en een drukknop als toetje',
  soort: 'sensor',
  richting: {
    heeft: true,
    uitleg: 'De vijf pinnen hebben elk een eigen taak, en het staat erbij geschreven. Draai je de module, dan draaien links, rechts, boven en onder mee.',
  },
  inHetKort: {
    simpel:
      'Beweeg je de hendel, dan draai je eigenlijk aan twee potmeters tegelijk: een voor links en rechts (X), een voor onder en boven (Y). Druk je de hendel in, dan klikt er ook nog een knop. Zo weet de ESP32 precies waar je hendel staat.',
    verdieping:
      'VRX en VRY zijn analoge uitgangen. In ruststand staan ze ongeveer op de helft van de voeding. SW is een schakelaar naar GND: met een pull-up leest hij 1 als je niets doet en 0 als je drukt.',
  },
  speeltuin: {
    titel: 'Stuur de stip',
    opdracht: 'Sleep de hendel rond en kijk naar de twee getallen. Wat lees je in het midden? Houd ook de drukknop eens in.',
  },
  herkennen: [
    { id: 'hendel', label: 'Hendel', uitleg: 'Veert vanzelf terug naar het midden. Recht naar beneden drukken kan ook.' },
    { id: 'voeding', label: 'GND en +5V', uitleg: 'Er staat +5V bij, maar sluit hem aan op 3V3. Dan blijft het signaal veilig voor de ESP32.' },
    { id: 'assen', label: 'VRX en VRY', uitleg: 'De twee meetsignalen. Ze moeten naar pinnen die spanning kunnen meten, zoals IO34 en IO35.' },
    { id: 'sw', label: 'SW: de knop', uitleg: 'Maakt verbinding met GND als je drukt. Daarom is ingedrukt hier 0.' },
  ],
  letOp: [
    'Sluit +5V aan op 3V3. Met 5 V komt er te veel spanning op de meetpinnen.',
    'In het midden lees je zelden precies 2048. Neem in je code een ruime zone voor "stil".',
    'Vergeet de pull-up bij SW niet: Pin.PULL_UP in de code is genoeg.',
  ],
  verdieping: {
    tekst: [
      'De hendel zit in twee beugels die haaks op elkaar staan. Elke beugel draait zijn eigen potmeter, en zo blijven X en Y netjes gescheiden.',
      'De zone rond het midden waarin je niets doet, heet de dode zone. Zonder dode zone gaat een spelpoppetje vanzelf een beetje lopen.',
    ],
    tabel: {
      kop: ['Pin', 'Geeft', 'In rust'],
      rijen: [['VRX', 'links – rechts, 0–4095', '± 2000'], ['VRY', 'onder – boven, 0–4095', '± 2000'], ['SW', '0 of 1', '1']],
      bron: 'SunFounder-handleiding, onderdeel Joystick Module en les 5.11',
    },
  },
  vragen: [
    {
      vraag: 'Welke onderdelen zitten er onder de hendel?',
      opties: ['Vier drukknoppen', 'Een kompas', 'Twee potmeters en een drukknop'],
      juist: 2,
      waarom: 'Eén potmeter voor links en rechts, één voor onder en boven, en een knop voor het indrukken.',
    },
    {
      vraag: 'Je drukt de hendel in. Wat leest de pin aan SW?',
      opties: ['0', '1', '4095'],
      juist: 0,
      waarom: 'De knop verbindt de pin met GND. Laat je los, dan trekt de pull-up hem weer naar 1.',
    },
  ],
}
