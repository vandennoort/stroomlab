import type { Les } from '../../../model/types'

/**
 * Les 5.2 — Kantel het!
 * Bron: MicroPython-les 5.2 "Tilt It!", bedrading afgelezen van `_images/5.2_tilt_switch_bb.png`
 * en gecontroleerd met `circuit_5.2_tilt.png`.
 */
export const kantel: Les = {
  id: '5.2-kantel',
  nummer: '5.2',
  titel: 'Kantel het!',
  hoofdstuk: 'sensoren',
  duurMinuten: 20,
  leerdoelen: [
    'Een kantelschakelaar werkt als een knop die je niet indrukt maar scheef houdt',
    'Dezelfde pull-down-weerstand als bij de knop houdt de ingang vast',
    'Een ingang lezen en een LED laten volgen',
  ],
  missie: {
    simpel:
      'In een kantelschakelaar zit een metalen balletje. Staat hij rechtop, dan rust het balletje op twee contacten en is de kring dicht. Kantel je hem, dan rolt het weg. De LED laat zien hoe hij staat.',
    verdieping:
      'De kantelschakelaar zit tussen 3,3 V en IO14, met 10 kΩ van IO14 naar GND. Rechtop leest IO14 HIGH (1), gekanteld trekt de weerstand hem naar LOW (0). De code zet IO26 gelijk aan wat IO14 leest.',
  },
  bronAfbeelding: '5.2_tilt_switch_bb.png',
  bordKolom: 16,

  onderdelen: [
    { id: 'kantel1', type: 'sensor', model: 'kantel', pootjes: { a: 'f25', b: 'f26' } },
    { id: 'd1', type: 'draad', kleur: 'rood', van: 'i26', naar: 'esp32:3V3' },
    { id: 'd2', type: 'draad', kleur: 'blauw', van: 'h25', naar: 'esp32:IO14' },
    { id: 'r1', type: 'weerstand', ohm: 10000, pootjes: { a: 'i25', b: 'onder-:25' } },
    { id: 'led1', type: 'led', kleur: 'rood', pootjes: { anode: 'f30', kathode: 'f29' } },
    { id: 'r2', type: 'weerstand', ohm: 220, pootjes: { a: 'g30', b: 'g34' } },
    { id: 'd3', type: 'draad', kleur: 'geel', van: 'j34', naar: 'esp32:IO26' },
    { id: 'd4', type: 'draad', kleur: 'zwart', van: 'j29', naar: 'onder-:29' },
    { id: 'd5', type: 'draad', kleur: 'zwart', van: 'onder-:17', naar: 'esp32:GND' },
  ],
  signalen: [
    { pin: 'IO26', richting: 'uit' },
    { pin: 'IO14', richting: 'in' },
  ],

  bouwstappen: [
    {
      titel: 'Zet de kantelschakelaar neer',
      plaats: ['kantel1'],
      simpel: 'De twee pootjes in f25 en f26, rechtop.',
      verdieping: 'Hij heeft geen plus of min: het maakt niet uit welk pootje waar zit.',
    },
    {
      titel: 'Naar 3,3 V en IO14',
      plaats: ['d1', 'd2'],
      simpel: 'Rode draad van i26 naar 3V3, blauwe draad van h25 naar IO14.',
      verdieping: 'Rechtop komt 3,3 V via het balletje op IO14.',
    },
    {
      titel: 'De pull-down-weerstand',
      plaats: ['r1'],
      simpel: '10 kΩ van i25 naar de min-rail onderaan.',
      verdieping: 'Gekanteld trekt deze weerstand IO14 naar 0 V, net als bij de knop in les 5.1.',
      valkuil: '10 kΩ is bruin · zwart · zwart · rood · bruin. Neem niet de 220 Ω.',
    },
    {
      titel: 'De LED en zijn weerstand',
      plaats: ['led1', 'r2'],
      simpel: 'LED met de lange poot in f30, korte poot in f29. Weerstand van g30 naar g34.',
    },
    {
      titel: 'LED naar IO26 en GND',
      plaats: ['d3', 'd4', 'd5'],
      simpel: 'Gele draad van j34 naar IO26, zwarte draad van j29 naar de min-rail, en de min-rail naar GND op het bord.',
    },
  ],

  code: {
    bestand: '5.2_tilt_switch.py',
    bron: `import machine
import time

switch = machine.Pin(14, machine.Pin.IN) # Tilt switch pin
led = machine.Pin(26, machine.Pin.OUT) # LED pin

while True:
    # Check if the switch is tilted by reading its value
    if switch.value() == 1:
        # Turn on the LED by setting its value to 1
        led.value(1)
    else:
        # Turn off the LED
        led.value(0)
`,
    idee: {
      kort: { simpel: 'Precies de code van de knop: lees IO14, en zet de LED zoals hij leest. Alleen de "knop" is nu een balletje dat rolt.' },
      stappen: [
        { titel: 'Eén pin leest, één pin stuurt', regels: [4, 5], simpel: 'Pin 14 leest de kantelschakelaar, pin 26 stuurt de LED.' },
        { titel: 'Steeds opnieuw kijken', regels: [7, 9, 11, 12, 14], simpel: 'Rechtop (1): LED aan. Gekanteld (0): LED uit.' },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'De modules voor pinnen en tijd laden.' },
      { regels: [4], simpel: 'Pin 14 wordt een ingang voor de kantelschakelaar.', koppeling: ['esp32:IO14'] },
      { regels: [5], simpel: 'Pin 26 wordt een uitgang voor de LED.', koppeling: ['esp32:IO26'] },
      { regels: [7], simpel: 'Steeds opnieuw, zonder pauze.' },
      { regels: [9], simpel: 'Staat hij rechtop? Dan leest de pin 1.', verdieping: 'switch.value() geeft 1 bij 3,3 V en 0 bij 0 V.' },
      { regels: [11], simpel: 'Ja: LED aan.', koppeling: ['stroompad'] },
      { regels: [12, 14], simpel: 'Nee: LED uit.' },
    ],
  },

  gedrag: { soort: 'volg', ingang: 'IO14', uitgang: 'IO26' },

  verwachting: {
    simpel: 'Rechtop brandt de LED. Kantel je de schakelaar (in de app met de schakelaar rechtsonder), dan gaat hij uit.',
  },

  probleemoplossing: [
    {
      symptoom: 'De LED reageert niet op kantelen',
      controleer: ['Kantel ver genoeg: het balletje moet echt wegrollen.', 'De blauwe draad zit in dezelfde kolom (25) als de weerstand.'],
    },
    {
      symptoom: 'De LED knippert onrustig',
      controleer: ['De 10 kΩ of de zwarte draad naar GND ontbreekt: IO14 zweeft.', 'Een balletje dat stuitert geeft even 0 en 1 door elkaar; dat is normaal.'],
    },
  ],

  uitdagingen: [
    { titel: 'Omgekeerd', opdracht: 'Laat de LED juist branden als je de schakelaar kantelt.' },
    { titel: 'Alarm', opdracht: 'Gebruik de zoemer uit les 3.1: piep als iemand het kastje omgooit.' },
  ],
}
