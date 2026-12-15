import type { Les } from '../../../model/types'

/**
 * Les 2.1 — Hallo, LED!
 * Bron: MicroPython-les 2.1, bedrading afgelezen van `_images/2.1_hello_led_bb.png`.
 */
export const halloLed: Les = {
  id: '2.1-hallo-led',
  nummer: '2.1',
  titel: 'Hallo, LED!',
  hoofdstuk: 'licht',
  duurMinuten: 15,
  leerdoelen: [
    'Een stroomkring sluiten: van pin, via weerstand en LED, naar GND',
    'Waarom een LED een weerstand nodig heeft',
    'Een pin aan- en uitzetten vanuit code',
  ],
  missie: {
    simpel:
      'Je eerste LED laten knipperen. Klinkt klein, maar dit is de basis van elk elektronisch apparaat: een computer zet stroom aan en uit.',
    verdieping:
      'Het "Hello, world" van hardware: een GPIO-pin als digitale uitgang schakelen tussen 3,3 V (HIGH) en 0 V (LOW).',
  },
  bronAfbeelding: '2.1_hello_led_bb.png',

  onderdelen: [
    { id: 'led1', type: 'led', kleur: 'rood', pootjes: { anode: 'f26', kathode: 'f25' } },
    // Pootje `a` is de kant van de eerste kleurring. Zoals in de bron: rode ringen rechts (h30).
    // Elektrisch maakt de richting van een weerstand niet uit.
    { id: 'r1', type: 'weerstand', ohm: 220, pootjes: { a: 'h30', b: 'h26' } },
    { id: 'd1', type: 'draad', kleur: 'blauw', van: 'j30', naar: 'esp32:IO26' },
    { id: 'd2', type: 'draad', kleur: 'zwart', van: 'j25', naar: 'onder-:25' },
    { id: 'd3', type: 'draad', kleur: 'zwart', van: 'onder-:21', naar: 'esp32:GND' },
  ],
  signalen: [{ pin: 'IO26', richting: 'uit' }],

  bouwstappen: [
    {
      titel: 'Zet de LED in het breadboard',
      plaats: ['led1'],
      simpel: 'Lange poot in f26, korte poot in f25.',
      verdieping: 'Een LED is een diode: stroom gaat alleen van anode (+, lange poot) naar kathode (−, korte poot).',
      valkuil: 'Verkeerd om? Dan blijft hij gewoon uit. Er gaat niets stuk.',
    },
    {
      titel: 'Plaats de weerstand',
      plaats: ['r1'],
      simpel: 'Van h26 naar h30. Welke kant op maakt niet uit.',
      verdieping: '220 Ω beperkt de stroom tot ongeveer (3,3 V − 2,0 V) / 220 Ω ≈ 6 mA. Zonder weerstand trekt de LED te veel stroom.',
    },
    {
      titel: 'Signaaldraad naar IO26',
      plaats: ['d1'],
      simpel: 'Blauwe draad van j30 naar IO26 op het bord.',
      verdieping: 'Via deze draad zet de ESP32 3,3 V op de weerstand als de pin HIGH is.',
    },
    {
      titel: 'De weg terug naar GND',
      plaats: ['d2', 'd3'],
      simpel: 'Zwarte draad van j25 naar de min-rail, en van de min-rail naar GND op het bord.',
      verdieping: 'Zonder retourpad is de kring niet gesloten en loopt er geen stroom. De min-rail wordt het gedeelde GND-punt voor latere lessen.',
    },
  ],

  code: {
    bestand: '2.1_hello_led.py',
    bron: `import machine
import time

led = machine.Pin(26, machine.Pin.OUT)

while True:
    led.value(1)
    time.sleep(1)
    led.value(0)
    time.sleep(0.5)
`,
    idee: {
      kort: { simpel: 'Een pin is een kraantje voor stroom. Het programma draait het open, telt 1 seconde, draait het dicht en telt een halve seconde. Dat blijft het doen, zoals een metronoom die nooit stopt. Zo knippert de LED.' },
      stappen: [
        { titel: 'Modules laden', regels: [1, 2], simpel: 'Eerst de gereedschapskisten pakken: machine voor de pinnen, time voor de klok.' },
        { titel: 'Welke pin?', regels: [4], simpel: 'Pin 26 wordt een uitgang: daar zit de LED aan.' },
        { titel: 'Aan, wachten, uit, wachten', regels: [6, 7, 8, 9, 10], simpel: 'Een lus die nooit stopt. Hoe lang aan en hoe lang uit, bepaal je met de getallen in sleep.' },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'Twee modules laden: machine voor de pinnen, time voor het wachten.' },
      {
        regels: [4],
        simpel: 'Pin 26 wordt een uitgang: de code bepaalt of er stroom uitkomt.',
        verdieping: 'machine.Pin(26, machine.Pin.OUT) configureert GPIO26 als digitale uitgang.',
        koppeling: ['esp32:IO26'],
      },
      { regels: [6], simpel: 'Alles hieronder blijft zich eindeloos herhalen.' },
      { regels: [7], simpel: 'Stroom aan: de LED gaat aan.', verdieping: 'De pin gaat naar 3,3 V (HIGH).', koppeling: ['stroompad'] },
      { regels: [8], simpel: 'Wacht 1 seconde.' },
      { regels: [9], simpel: 'Stroom uit: de LED gaat uit.', verdieping: 'De pin gaat naar 0 V (LOW).' },
      { regels: [10], simpel: 'Wacht een halve seconde, en dan opnieuw.' },
    ],
    speelknoppen: [
      { regel: 8, waarde: 1, label: 'Hoe lang aan (s)', bereik: [0.05, 3], stap: 0.05, gedrag: 'aan' },
      { regel: 10, waarde: 0.5, label: 'Hoe lang uit (s)', bereik: [0.05, 3], stap: 0.05, gedrag: 'uit' },
    ],
  },

  gedrag: { soort: 'knipper', pin: 'IO26', aan: 1, uit: 0.5 },

  verwachting: { simpel: 'De LED knippert: 1 seconde aan, een halve seconde uit.' },

  probleemoplossing: [
    {
      symptoom: 'De LED blijft uit',
      controleer: [
        'De LED zit verkeerd om: draai hem.',
        'De blauwe draad zit niet in IO26: vergelijk met stap 3.',
        'De zwarte draad naar GND ontbreekt: de kring is niet gesloten.',
      ],
    },
    {
      symptoom: 'Thonny ziet de ESP32 niet',
      controleer: ['Rechtsonder "MicroPython (ESP32)" gekozen?', 'Een USB-kabel die ook data doet (niet alleen opladen)?'],
    },
  ],

  uitdagingen: [
    { titel: 'SOS', opdracht: 'Laat de LED SOS seinen in morse (··· ––– ···).' },
    { titel: 'Andere pin', opdracht: 'Verplaats de blauwe draad naar IO25 en pas de code aan.' },
    { titel: 'Wat als…', opdracht: 'Voorspel wat er gebeurt zonder weerstand. Niet uitproberen, alleen beredeneren.' },
  ],
}
