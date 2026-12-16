import type { Les } from '../../../model/types'

/**
 * Les 5.6 — Twee soorten transistors.
 * Bron: MicroPython-les 5.6 "Two Kinds of Transistors", bedrading afgelezen van
 * `_images/5.6_s8050_bb.png` en gecontroleerd met `circuit_5.6_S8050.png`. De bron toont ook een
 * variant met een S8550 (PNP); die bouwen we hier niet na.
 */
export const transistors: Les = {
  id: '5.6-transistor',
  nummer: '5.6',
  titel: 'Twee soorten transistors',
  hoofdstuk: 'sensoren',
  duurMinuten: 25,
  leerdoelen: [
    'Een transistor als schakelaar: een kleine stroom zet een grotere aan',
    'Het verschil tussen een NPN (S8050) en een PNP (S8550)',
    'Een knop lezen en daarmee de transistor sturen',
  ],
  missie: {
    simpel:
      'Je drukt op een knop, de ESP32 ziet dat, en stuurt een klein stroompje naar een transistor. Die zet dan de weg open voor de LED. Zo kan een zwakke pin later ook iets zwaars aansturen, zoals een motor.',
    verdieping:
      'IO26 stuurt via 1 kΩ de basis van de S8050. Met ± 2 mA basisstroom gaat de weg van collector naar emitter open en loopt de LED-stroom van 3,3 V via 220 Ω en de LED naar GND. Die stroom loopt niet door de ESP32-pin. Met een S8550 (PNP) is het andersom: die gaat open als de basis laag is.',
  },
  bronAfbeelding: '5.6_s8050_bb.png',
  bordKolom: 16,

  onderdelen: [
    { id: 'knop1', type: 'knop', pootjes: { a1: 'e23', a2: 'f23', b1: 'e25', b2: 'f25' } },
    { id: 'd1', type: 'draad', kleur: 'blauw', van: 'g23', naar: 'esp32:IO14' },
    { id: 'r1', type: 'weerstand', ohm: 10000, pootjes: { a: 'i23', b: 'onder-:23' } },
    { id: 'd2', type: 'draad', kleur: 'rood', van: 'j25', naar: 'onder+:25' },
    { id: 'q1', type: 'transistor', pootjes: { e: 'f31', b: 'f32', c: 'f33' } },
    { id: 'd3', type: 'draad', kleur: 'zwart', van: 'g31', naar: 'onder-:31' },
    { id: 'r2', type: 'weerstand', ohm: 1000, pootjes: { a: 'i32', b: 'i36' } },
    { id: 'd4', type: 'draad', kleur: 'geel', van: 'j36', naar: 'esp32:IO26' },
    { id: 'led1', type: 'led', kleur: 'rood', pootjes: { anode: 'f39', kathode: 'f38' } },
    { id: 'd5', type: 'draad', kleur: 'groen', van: 'g33', naar: 'g38' },
    { id: 'r3', type: 'weerstand', ohm: 220, pootjes: { a: 'j39', b: 'onder+:39' } },
    { id: 'd6', type: 'draad', kleur: 'zwart', van: 'onder-:18', naar: 'esp32:GND' },
    { id: 'd7', type: 'draad', kleur: 'rood', van: 'onder+:16', naar: 'esp32:3V3' },
  ],
  signalen: [
    { pin: 'IO26', richting: 'uit' },
    { pin: 'IO14', richting: 'in' },
  ],

  bouwstappen: [
    {
      titel: 'De knop met zijn pull-down',
      plaats: ['knop1', 'd1', 'r1', 'd2'],
      simpel: 'Knop over het middenkanaal (e23, e25, f23, f25). Blauwe draad van g23 naar IO14, 10 kΩ van i23 naar de min-rail, rode draad van j25 naar de plus-rail.',
      verdieping: 'Dezelfde knop als in les 5.1: ingedrukt leest IO14 1, los trekt de 10 kΩ hem naar 0.',
    },
    {
      titel: 'De transistor',
      plaats: ['q1'],
      simpel: 'De S8050 met de platte kant naar je toe in f31, f32 en f33.',
      verdieping: 'Van links naar rechts: emitter, basis, collector.',
      valkuil: 'Pak de S8050, niet de S8550: ze zien er hetzelfde uit. Lees de opdruk.',
    },
    {
      titel: 'Emitter naar GND, basis naar IO26',
      plaats: ['d3', 'r2', 'd4'],
      simpel: 'Zwarte draad van g31 naar de min-rail. 1 kΩ van i32 naar i36, gele draad van j36 naar IO26.',
      verdieping: 'De 1 kΩ beperkt de basisstroom tot ± 2,6 mA.',
    },
    {
      titel: 'De LED aan de collector',
      plaats: ['led1', 'd5', 'r3'],
      simpel: 'LED met de lange poot in f39, korte poot in f38. Groene draad van g33 naar g38. 220 Ω van j39 naar de plus-rail.',
    },
    {
      titel: 'De rails aan het bord',
      plaats: ['d6', 'd7'],
      simpel: 'Min-rail naar GND (zwart), plus-rail naar 3V3 (rood).',
    },
  ],

  code: {
    bestand: '5.6_transistor.py',
    bron: `import machine

button = machine.Pin(14, machine.Pin.IN)   # Button
led = machine.Pin(26, machine.Pin.OUT)  # LED

# Start an infinite loop
while True:
    # Read the current value of the 'button' object (0 or 1) and store it in the 'button_status' variable
    button_status = button.value()
    # If the button is pressed (value is 1)
    if button_status == 1:
        led.value(1) # Turn the LED on
    # If the button is not pressed (value is 0)
    else:
        led.value(0)            # turn the LED off
`,
    idee: {
      kort: { simpel: 'Dezelfde code als bij de knop: ingedrukt zet pin 26 aan. Alleen gaat pin 26 nu niet naar de LED, maar naar de transistor, en die zet de LED aan.' },
      stappen: [
        { titel: 'Eén pin leest, één pin stuurt', regels: [3, 4], simpel: 'Pin 14 leest de knop, pin 26 stuurt de transistor.' },
        { titel: 'Lezen en doorgeven', regels: [7, 9, 11, 12, 15], simpel: 'Ingedrukt (1): pin 26 aan. Los: uit.' },
      ],
    },
    annotaties: [
      { regels: [1], simpel: 'De module voor pinnen laden.' },
      { regels: [3], simpel: 'Pin 14 wordt een ingang voor de knop.', koppeling: ['esp32:IO14'] },
      { regels: [4], simpel: 'Pin 26 wordt een uitgang, naar de basis van de transistor.', koppeling: ['esp32:IO26'] },
      { regels: [7, 9], simpel: 'Steeds opnieuw: lees de knop.' },
      { regels: [11, 12], simpel: 'Ingedrukt: pin 26 aan. De transistor gaat open en de LED brandt.', koppeling: ['stroompad'] },
      { regels: [14, 15], simpel: 'Los: pin 26 uit, transistor dicht, LED uit.' },
    ],
  },

  gedrag: { soort: 'volg', ingang: 'IO14', uitgang: 'IO26' },

  verwachting: {
    simpel: 'Houd de knop ingedrukt: de LED brandt. Laat los: hij gaat uit.',
    verdieping: 'Met een S8550 op dezelfde plek (en de LED-kring omgedraaid zoals in de handleiding) is het andersom: de LED brandt als je de knop loslaat.',
  },

  probleemoplossing: [
    {
      symptoom: 'De LED gaat nooit aan',
      controleer: ['De transistor zit andersom: de platte kant hoort naar je toe.', 'Je gebruikt een S8550 in plaats van een S8050.'],
    },
    {
      symptoom: 'De LED brandt altijd',
      controleer: ['De groene draad zit aan de emitter (kolom 31) in plaats van de collector (kolom 33).'],
    },
  ],

  uitdagingen: [
    { titel: 'Zoemer', opdracht: 'Vervang de LED door de actieve zoemer uit les 3.1.' },
    { titel: 'Omgekeerd', opdracht: 'Laat de LED juist branden als de knop los is, zonder iets aan de bedrading te veranderen.' },
  ],
}
