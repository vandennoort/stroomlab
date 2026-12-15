import type { Les } from '../../../model/types'

/**
 * Les 5.1 — Knop lezen.
 * Bron: MicroPython-les 5.1 "Reading Button Value", bedrading afgelezen van `_images/5.1_button_bb.png`.
 */
export const drukknop: Les = {
  id: '5.1-drukknop',
  nummer: '5.1',
  titel: 'Knop lezen',
  hoofdstuk: 'sensoren',
  duurMinuten: 20,
  leerdoelen: [
    'Het verschil tussen een uitgang (iets aansturen) en een ingang (iets lezen)',
    'Waarom een ingang een vaste stand nodig heeft: de pull-down-weerstand',
    'Met een if in de code beslissen wat er gebeurt',
  ],
  missie: {
    simpel:
      'Tot nu toe vertelde de ESP32 de LED wat hij moest doen. Nu leest hij ook iets in: druk je op de knop, dan gaat de LED aan. Zo werkt elke knop op een apparaat.',
    verdieping:
      'IO14 is een digitale ingang. De knop verbindt hem met 3,3 V (HIGH); losgelaten trekt een 10 kΩ-weerstand hem naar GND (LOW). De code leest de ingang en zet IO26 (uitgang) hetzelfde.',
  },
  bronAfbeelding: '5.1_button_bb.png',
  bordKolom: 20,

  onderdelen: [
    // De knop staat over het middenkanaal. Links (kolom 25) en rechts (kolom 27) zijn binnenin elk één geheel;
    // indrukken verbindt links met rechts.
    { id: 'knop1', type: 'knop', pootjes: { a1: 'e25', a2: 'f25', b1: 'e27', b2: 'f27' } },
    { id: 'r1', type: 'weerstand', ohm: 10000, pootjes: { a: 'i21', b: 'i25' } },
    { id: 'd1', type: 'draad', kleur: 'zwart', van: 'j21', naar: 'onder-:21' },
    { id: 'd2', type: 'draad', kleur: 'blauw', van: 'j25', naar: 'esp32:IO14' },
    { id: 'd3', type: 'draad', kleur: 'rood', van: 'j27', naar: 'esp32:3V3' },
    { id: 'led1', type: 'led', kleur: 'rood', pootjes: { anode: 'f32', kathode: 'f31' } },
    { id: 'r2', type: 'weerstand', ohm: 220, pootjes: { a: 'g32', b: 'g36' } },
    { id: 'd4', type: 'draad', kleur: 'zwart', van: 'j31', naar: 'onder-:31' },
    { id: 'd5', type: 'draad', kleur: 'geel', van: 'j36', naar: 'esp32:IO26' },
    { id: 'd6', type: 'draad', kleur: 'zwart', van: 'onder-:19', naar: 'esp32:GND' },
  ],
  signalen: [
    { pin: 'IO26', richting: 'uit' },
    { pin: 'IO14', richting: 'in' },
  ],

  bouwstappen: [
    {
      titel: 'Zet de knop over het middenkanaal',
      plaats: ['knop1'],
      simpel: 'De pootjes in e25, e27, f25 en f27. Hij klikt er stevig in.',
      verdieping: 'Een knop met vier pootjes heeft een H-vorm: de twee linkerpootjes zijn binnenin één geheel, de twee rechter ook. Indrukken verbindt links met rechts.',
      valkuil: 'Een kwartslag gedraaid? Dan zijn links en rechts altijd verbonden en "staat hij altijd ingedrukt".',
    },
    {
      titel: 'De pull-down-weerstand',
      plaats: ['r1', 'd1'],
      simpel: '10 kΩ van i21 naar i25, en een zwarte draad van j21 naar de min-rail.',
      verdieping: 'Losgelaten trekt de 10 kΩ IO14 rustig naar 0 V. Zonder deze weerstand "zweeft" de ingang en leest hij willekeurig 0 of 1.',
      valkuil: 'Kijk goed naar de ringen: 10 kΩ is bruin · zwart · zwart · rood · bruin. Een 220 Ω hier werkt ook, maar kost onnodig veel stroom.',
    },
    {
      titel: 'De knop naar 3,3 V en IO14',
      plaats: ['d3', 'd2'],
      simpel: 'Rode draad van j27 naar 3V3, blauwe draad van j25 naar IO14.',
      verdieping: 'Ingedrukt komt 3,3 V via de knop op IO14: die leest dan 1 (HIGH).',
    },
    {
      titel: 'De LED en zijn weerstand',
      plaats: ['led1', 'r2'],
      simpel: 'LED met de lange poot in f32, korte poot in f31. Weerstand van g32 naar g36.',
      verdieping: 'Dezelfde LED-kring als in les 2.1, alleen op een andere plek.',
    },
    {
      titel: 'LED naar GND en IO26',
      plaats: ['d4', 'd5'],
      simpel: 'Zwarte draad van j31 naar de min-rail, gele draad van j36 naar IO26.',
    },
    {
      titel: 'De min-rail naar GND',
      plaats: ['d6'],
      simpel: 'Zwarte draad van de min-rail naar GND op het bord.',
      verdieping: 'Beide kringen (knop en LED) gebruiken dezelfde min-rail als weg terug.',
    },
  ],

  code: {
    bestand: '5.1_read_button_value.py',
    bron: `import machine
import time

button = machine.Pin(14, machine.Pin.IN) # Button pin
led = machine.Pin(26, machine.Pin.OUT) # LED pin

while True:
    # If the button is pressed by reading its value
    if button.value() == 1:
        # Turn on the LED by setting its value to 1
        led.value(1)
    else:
        # Turn off the LED
        led.value(0)
`,
    idee: {
      kort: { simpel: 'De ESP32 is als een portier die steeds door het kijkgaatje kijkt: staat er iemand op de knop? Ja: licht aan. Nee: licht uit. Hij kijkt duizenden keren per seconde, dus het voelt alsof de knop de LED zelf aanzet.' },
      stappen: [
        { titel: 'Eén pin leest, één pin stuurt', regels: [4, 5], simpel: 'Pin 14 is een ingang voor de knop, pin 26 een uitgang voor de LED.' },
        { titel: 'Steeds opnieuw lezen', regels: [7, 8, 9, 10, 11, 12, 13, 14], simpel: 'In de lus: lees de knop. Is hij 1 (ingedrukt), dan LED aan, anders uit.' },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'De modules voor pinnen en tijd laden.' },
      {
        regels: [4],
        simpel: 'Pin 14 wordt een ingang: hier leest de ESP32 de knop.',
        verdieping: 'machine.Pin.IN maakt GPIO14 een digitale ingang zonder interne pull-weerstand; daarvoor zorgt de 10 kΩ.',
        koppeling: ['esp32:IO14'],
      },
      { regels: [5], simpel: 'Pin 26 wordt een uitgang, voor de LED.', koppeling: ['esp32:IO26'] },
      { regels: [7], simpel: 'Steeds opnieuw, heel snel achter elkaar.' },
      { regels: [9], simpel: 'Is de knop ingedrukt? Dan leest de pin 1.', verdieping: 'button.value() geeft 1 bij HIGH (3,3 V) en 0 bij LOW (0 V).' },
      { regels: [11], simpel: 'Ja: LED aan.', koppeling: ['stroompad'] },
      { regels: [12, 14], simpel: 'Nee: LED uit.' },
    ],
  },

  gedrag: { soort: 'volg', ingang: 'IO14', uitgang: 'IO26' },

  verwachting: { simpel: 'Houd je de knop ingedrukt, dan brandt de LED. Laat je los, dan gaat hij uit.' },

  probleemoplossing: [
    {
      symptoom: 'De LED brandt altijd, ook zonder te drukken',
      controleer: ['De knop staat een kwartslag gedraaid: draai hem.', 'De blauwe draad zit aan de kant van de rode draad (kolom 27) in plaats van kolom 25.'],
    },
    {
      symptoom: 'De LED flikkert of reageert raar',
      controleer: ['De 10 kΩ-weerstand of zijn zwarte draad ontbreekt: IO14 zweeft.'],
    },
    {
      symptoom: 'De LED gaat nooit aan',
      controleer: ['Test de LED-kring los: werkt les 2.1 nog?', 'De rode draad zit niet in 3V3.'],
    },
  ],

  uitdagingen: [
    { titel: 'Omgekeerd', opdracht: 'Laat de LED juist uitgaan als je drukt.' },
    { titel: 'Aan/uit-schakelaar', opdracht: 'Eén keer drukken: aan. Nog een keer: uit. Tip: onthoud de vorige stand.' },
    { titel: 'Wat als…', opdracht: 'Voorspel wat de LED doet als je de zwarte draad bij j21 weghaalt. Probeer het daarna.' },
  ],
}
