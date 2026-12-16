import type { Les } from '../../../model/types'

/**
 * Les 5.11 — Joystick.
 * Bron: MicroPython-les 5.11 "Toggle the Joystick", bedrading afgelezen van
 * `_images/5.11_joystick_bb.png` en gecontroleerd met `circuit_5.11_joystick.png`.
 */
export const joystick: Les = {
  id: '5.11-joystick',
  nummer: '5.11',
  titel: 'Joystick',
  hoofdstuk: 'sensoren',
  duurMinuten: 20,
  leerdoelen: [
    'Een joystick is twee draaiknoppen en een drukknop in één',
    'Twee analoge en één digitale ingang tegelijk lezen',
    'Een interne pull-up-weerstand gebruiken',
  ],
  missie: {
    simpel:
      'Onder de hendel van een joystick zitten twee draaiknoppen: een voor links–rechts en een voor onder–boven. Druk je de hendel in, dan klikt er ook nog een knop. De ESP32 leest alle drie en print ze.',
    verdieping:
      'VRX en VRY zijn de lopers van twee potmeters van 10 kΩ tussen GND en VCC: in het midden ± 1,65 V. IO34 en IO35 meten ze met de ADC. SW trekt IO33 naar GND als je drukt; de interne pull-up houdt hem anders op 1.',
  },
  bronAfbeelding: '5.11_joystick_bb.png',

  onderdelen: [
    { id: 'joy1', type: 'module', model: 'joystick' },
    { id: 'd1', type: 'draad', kleur: 'zwart', van: 'mod:joystick:GND', naar: 'esp32:GND' },
    { id: 'd2', type: 'draad', kleur: 'rood', van: 'mod:joystick:VCC', naar: 'esp32:3V3' },
    { id: 'd3', type: 'draad', kleur: 'blauw', van: 'mod:joystick:VRX', naar: 'esp32:IO34' },
    { id: 'd4', type: 'draad', kleur: 'groen', van: 'mod:joystick:VRY', naar: 'esp32:IO35' },
    { id: 'd5', type: 'draad', kleur: 'oranje', van: 'mod:joystick:SW', naar: 'esp32:IO33' },
  ],
  signalen: [
    { pin: 'IO34', richting: 'in', analoog: true },
    { pin: 'IO35', richting: 'in', analoog: true },
    { pin: 'IO33', richting: 'in' },
  ],

  bouwstappen: [
    {
      titel: 'Leg de joystick klaar',
      plaats: ['joy1'],
      simpel: 'Leg de joystick naast het bord, met de pinnen naar het bord toe.',
    },
    {
      titel: 'Voeding',
      plaats: ['d1', 'd2'],
      simpel: 'GND naar GND (zwart) en VCC naar 3V3 (rood).',
      valkuil: 'Op de print staat +5V, maar sluit hem aan op 3V3: dan blijft de spanning binnen wat de ESP32 kan meten.',
    },
    {
      titel: 'De drie signalen',
      plaats: ['d3', 'd4', 'd5'],
      simpel: 'VRX naar IO34 (blauw), VRY naar IO35 (groen) en SW naar IO33 (oranje).',
    },
  ],

  code: {
    bestand: '5.11_joystick.py',
    bron: `from machine import ADC,Pin
import time

xAxis = ADC(Pin(34, Pin.IN)) # create an ADC object acting on a pin
xAxis.atten(xAxis.ATTN_11DB)
yAxis = ADC(Pin(35, Pin.IN)) # create an ADC object acting on a pin
yAxis.atten(yAxis.ATTN_11DB)
button = Pin(33, Pin.IN, Pin.PULL_UP)

while True:
    xValue = xAxis.read()  # read a raw analog value in the range 0-4095
    yValue = yAxis.read()  # read a raw analog value in the range 0-4095
    btnValue = button.value()
    print(f"X:{xValue}, Y:{yValue}, Button:{btnValue}")
    time.sleep(0.1)
`,
    idee: {
      kort: { simpel: 'Tien keer per seconde lezen: hoe ver links of rechts (X), hoe ver onder of boven (Y), en is de hendel ingedrukt. Alle drie printen op één regel.' },
      stappen: [
        { titel: 'Twee meters en een knop', regels: [4, 5, 6, 7, 8], simpel: 'Een ADC op pin 34 en 35, en pin 33 als ingang met pull-up.' },
        { titel: 'Lezen en printen', regels: [10, 11, 12, 13, 14, 15], simpel: 'Lees X, Y en de knop, print ze, en wacht.' },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'ADC en Pin laden, en de tijd.' },
      { regels: [4, 5], simpel: 'Een spanningsmeter op pin 34 voor links–rechts.', koppeling: ['esp32:IO34'] },
      { regels: [6, 7], simpel: 'Een spanningsmeter op pin 35 voor onder–boven.', koppeling: ['esp32:IO35'] },
      { regels: [8], simpel: 'Pin 33 leest de knop.', verdieping: 'PULL_UP: los leest hij 1, ingedrukt trekt de joystick hem naar 0.', koppeling: ['esp32:IO33'] },
      { regels: [10], simpel: 'Steeds opnieuw.' },
      { regels: [11, 12], simpel: 'Lees X en Y: 0 tot 4095, in het midden ± 2000.' },
      { regels: [13], simpel: 'Lees de knop: 1 los, 0 ingedrukt.' },
      { regels: [14], simpel: 'Print alle drie op één regel.' },
      { regels: [15], simpel: 'Wacht 0,1 seconde.' },
    ],
  },

  gedrag: { soort: 'lees' },
  uitvoer: (m) => [`X:${m.analoog('IO34')}, Y:${m.analoog('IO35')}, Button:${m.werkt('joy1') ? m.digitaal('IO33') : 1}`],

  verwachting: {
    simpel: 'Beweeg de hendel (in de app: de schuifjes): X en Y lopen van 0 tot 4095. Druk de hendel in: Button wordt 0.',
  },

  probleemoplossing: [
    {
      symptoom: 'X en Y zijn verwisseld',
      controleer: ['Draai de joystick een kwartslag, of wissel de blauwe en de groene draad.'],
    },
    {
      symptoom: 'Button blijft 1',
      controleer: ['Druk de hendel recht naar beneden in tot hij klikt.', 'SW zit niet aan IO33.'],
    },
  ],

  uitdagingen: [
    { titel: 'Richting', opdracht: 'Print "links", "rechts", "boven", "onder" of "midden" in plaats van getallen.' },
    { titel: 'Servo sturen', opdracht: 'Laat de servo uit les 4.3 meedraaien met X.' },
  ],
}
