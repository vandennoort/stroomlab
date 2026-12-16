import type { Les } from '../../../model/types'
import { MOTORDRIVER, MOTORDRIVER_STAPPEN } from './4.1-ventilator'

/**
 * Les 4.2 — Pompen
 * Bron: MicroPython-les 4.2 "Pumping", bedrading afgelezen van `_images/4.2_pump_l293d_bb.png`,
 * gecontroleerd tegen `_images/circuit_4.1_motor_l293d.png` (dezelfde schakeling als 4.1). De
 * motordriver zit precies zoals in 4.1; alleen zit de blauwe draad in j22 en zitten de draden van de
 * pomp in g23 (zwart) en h26 (rood).
 */
export const pomp: Les = {
  id: '4.2-pomp',
  nummer: '4.2',
  titel: 'Pompen',
  hoofdstuk: 'beweging',
  duurMinuten: 30,
  leerdoelen: [
    'Een waterpomp aan- en uitzetten met de L293D',
    'Zien dat een pomp ook gewoon een motor is',
    'Een programma met een vast ritme: vijf seconden aan, twee seconden uit',
  ],
  missie: {
    simpel:
      'Je laat water stromen. In de pomp zit een kleine motor met een schoepenrad: draait hij, dan zuigt hij water aan en duwt het door het slangetje. De schakeling is dezelfde als bij de ventilator.',
    verdieping:
      'Een dompelpomp is een gelijkstroommotor met een schoepenrad (centrifugaalpomp). Hij hoeft maar één kant op: IO13 hoog en IO14 laag zet 1Y op 5 V en 2Y aan GND, en dan loopt de stroom door de pomp.',
  },
  bronAfbeelding: '4.2_pump_l293d_bb.png',
  bordKolom: 23,

  onderdelen: [
    ...MOTORDRIVER.map((o) => (o.id === 'd5' && o.type === 'draad' ? { ...o, van: 'j22' as const } : o)),
    { id: 'p1', type: 'module', model: 'pomp' },
    { id: 'd8', type: 'draad', kleur: 'zwart', van: 'g23', naar: 'mod:pomp:zwart' },
    { id: 'd9', type: 'draad', kleur: 'rood', van: 'h26', naar: 'mod:pomp:rood' },
  ],
  signalen: [{ pin: 'IO13', richting: 'uit' }, { pin: 'IO14', richting: 'uit' }],

  bouwstappen: [
    ...MOTORDRIVER_STAPPEN.map((s) => (s.plaats.includes('d5') ? { ...s, simpel: 'Blauwe draad van j22 naar IO13, oranje draad van j27 naar IO14.', verdieping: 'j22 is ingang 1A (pin 2), j27 is ingang 2A (pin 7). Zoals in de code: motor1A = Pin(13), motor2A = Pin(14).' } : s)),
    {
      titel: 'De pomp',
      plaats: ['p1', 'd8', 'd9'],
      simpel: 'Steek de zwarte draad van de pomp in g23 en de rode in h26. Schuif het slangetje op de uitloop en zet de pomp in een bakje water.',
      verdieping: 'g23 is uitgang 1Y (pin 3), h26 is uitgang 2Y (pin 6). Zo staat het in de tekening uit de handleiding. De pomp werkt ook als je ze verwisselt.',
      valkuil: 'Laat de pomp niet droog draaien: hij moet helemaal onder water staan. En houd het water ver van de ESP32 en het breadboard.',
    },
  ],

  code: {
    bestand: '4.2_pumping.py',
    bron: `import machine
import time

# Create Pin objects representing the motor control pins and set them to output mode
motor1A = machine.Pin(13, machine.Pin.OUT)
motor2A = machine.Pin(14, machine.Pin.OUT)

# Define a function to rotate the pump
def rotate():
    motor1A.value(1)
    motor2A.value(0)

# Define a function to stop the pump
def stop():
    motor1A.value(0)
    motor2A.value(0)

try:
    while True:
        rotate()  # Rotate the motor clockwise
        time.sleep(5)  # Pause for 5 seconds
        stop()  # Stop the motor
        time.sleep(2)

except KeyboardInterrupt:
    stop()  # Stop the motor when KeyboardInterrupt is caught
`,
    idee: {
      kort: {
        simpel:
          'Bijna dezelfde code als de ventilator, maar korter: de pomp hoeft maar één kant op. Vijf seconden pompen, twee seconden rust, en dat steeds opnieuw.',
        verdieping:
          'Twee functies: rotate() zet 1A hoog en 2A laag, stop() zet ze allebei laag. De while-lus roept ze om de beurt aan. try/except zet de pomp uit als je het programma onderbreekt.',
      },
      stappen: [
        { titel: 'Twee uitgangen', regels: [5, 6], simpel: 'IO13 en IO14 worden uitgangen, naar 1A en 2A van de L293D.' },
        { titel: 'Pompen en stoppen', regels: [9, 14], simpel: 'Twee functies: rotate laat de pomp draaien, stop zet hem uit.' },
        { titel: 'Het ritme', regels: [20, 21, 22, 23], simpel: 'Vijf seconden pompen, twee seconden stil.' },
      ],
      vragen: [
        {
          vraag: 'Waarom twee pinnen als de pomp maar één kant op hoeft?',
          simpel: 'Omdat de schakeling dezelfde is als bij de ventilator. IO14 blijft gewoon laag.',
          verdieping: 'Je zou 2Y ook direct aan GND kunnen zetten en alleen IO13 gebruiken. Met de L293D zoals in 4.1 kun je de pomp desnoods ook andersom laten draaien (al pompt hij dan bijna niets).',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'machine voor de pinnen, time voor het wachten.' },
      { regels: [5], simpel: 'IO13 wordt een uitgang: die gaat naar 1A van de L293D.', koppeling: ['esp32:IO13'] },
      { regels: [6], simpel: 'IO14 wordt een uitgang: die gaat naar 2A.', koppeling: ['esp32:IO14'] },
      { regels: [9, 10, 11], simpel: 'Pompen: 1A hoog, 2A laag. De stroom gaat van 1Y door de pomp naar 2Y.', koppeling: ['stroompad'] },
      { regels: [14, 15, 16], simpel: 'Stoppen: allebei laag, er loopt geen stroom meer door de pomp.' },
      { regels: [18, 25], simpel: 'try en except: als je het programma onderbreekt, gaat de code naar except.' },
      { regels: [19], simpel: 'Alles hieronder blijft zich herhalen.' },
      { regels: [20, 21], simpel: 'Vijf seconden pompen.' },
      { regels: [22, 23], simpel: 'Twee seconden rust.' },
      { regels: [26], simpel: 'Pomp uit als je het programma stopt.' },
    ],
  },

  gedrag: { soort: 'reeks', beelden: [{ ms: 5000, pwm: { IO13: 1 } }, { ms: 2000 }] },

  verwachting: {
    simpel: 'De pomp duwt vijf seconden water door het slangetje en is dan twee seconden stil. Steeds opnieuw.',
    verdieping: 'Het duurt even voordat het water uit het slangetje komt: eerst moet de lucht eruit.',
  },

  probleemoplossing: [
    {
      symptoom: 'De pomp draait niet',
      controleer: [
        'Het batterijpakket zit erin en het schuifje op het uitbreidingsbord staat op ON.',
        'j21 (EN12) en j28 (VCC2) zitten allebei aan de plusrail, en die aan 5V.',
        'Het halve maantje van de L293D wijst naar links.',
      ],
    },
    {
      symptoom: 'Je hoort de pomp, maar er komt geen water',
      controleer: ['De pomp staat niet helemaal onder water, of er zit lucht in. Houd hem even schuin onder water.'],
    },
  ],

  uitdagingen: [
    { titel: 'Plantje water geven', opdracht: 'Laat de pomp maar één keer drie seconden pompen, en daarna stoppen.' },
    { titel: 'Rustiger', opdracht: 'Gebruik PWM op IO13 om de pomp langzamer te laten draaien. Bij welke stand komt er nog net water uit?' },
  ],
}
