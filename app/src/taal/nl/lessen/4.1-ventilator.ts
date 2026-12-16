import type { Les, Onderdeel } from '../../../model/types'

/**
 * De motordriver uit 4.1, die 4.2 ook gebruikt: L293D over het kanaal met pin 1 in f21, 5 V via de
 * onderste plusrail naar VCC1, EN12 en VCC2, GND aan pin 4, IO13 naar 1A en IO14 naar 2A.
 * De brontekening heeft een breadboard met de nummers van rechts naar links (60 links, 1 rechts). We
 * nemen de plaatsing over zoals hij eruitziet: kolom = 64 − nummer in de tekening. Elektrisch is dat
 * hetzelfde breadboard. Chip op 43…36 in de tekening wordt hier 21…28.
 */
export const MOTORDRIVER: Onderdeel[] = [
  { id: 'ic1', type: 'chip', model: 'l293d', pin1: 'f21' },
  { id: 'd1', type: 'draad', kleur: 'rood', van: 'a21', naar: 'onder+:18' },
  { id: 'd2', type: 'draad', kleur: 'rood', van: 'onder+:19', naar: 'esp32:5V' },
  { id: 'd3', type: 'draad', kleur: 'rood', van: 'j21', naar: 'onder+:21' },
  { id: 'd7', type: 'draad', kleur: 'rood', van: 'j28', naar: 'onder+:28' },
  { id: 'd4', type: 'draad', kleur: 'zwart', van: 'j24', naar: 'esp32:GND' },
  { id: 'd5', type: 'draad', kleur: 'blauw', van: 'i22', naar: 'esp32:IO13' },
  { id: 'd6', type: 'draad', kleur: 'oranje', van: 'j27', naar: 'esp32:IO14' },
]

/** De eerste bouwstappen van 4.1 en 4.2: de chip en zijn draden. */
export const MOTORDRIVER_STAPPEN: Les['bouwstappen'] = [
  {
    titel: 'Zet de L293D in het breadboard',
    plaats: ['ic1'],
    simpel: 'Over de gleuf in het midden, met het halve maantje naar links. Pin 1 (linksonder) komt in f21, de chip loopt tot kolom 28.',
    verdieping: 'Pin 1 tot 8 zitten onder (rij f) van links naar rechts, pin 9 tot 16 boven (rij e) van rechts naar links. Pin 16 zit dus in e21, boven pin 1.',
    valkuil: 'Halve maantje naar rechts? Dan zit de voeding op de verkeerde pinnen. Draai de chip om.',
  },
  {
    titel: '5 V naar de chip',
    plaats: ['d1', 'd2', 'd3', 'd7'],
    simpel: 'Rode draad van a21 naar de plusrail onder (kolom 18), en van de plusrail (kolom 19) naar 5V op het bord. Dan nog twee rode draadjes van j21 en j28 naar dezelfde plusrail.',
    verdieping: 'a21 is VCC1 (pin 16): de stroom voor de chip zelf. j21 is EN12 (pin 1): die zet de uitgangen 1Y en 2Y aan. j28 is VCC2 (pin 8): de stroom voor de motor.',
    valkuil: 'De motor heeft 5 V nodig, niet 3,3 V. Gebruik de pin 5V, niet 3V3.',
  },
  {
    titel: 'GND',
    plaats: ['d4'],
    simpel: 'Zwarte draad van j24 naar GND op het bord.',
    verdieping: 'j24 is pin 4, een van de vier GND-pinnen. Ze zitten binnenin aan elkaar, dus één draad is genoeg.',
  },
  {
    titel: 'De stuurdraden',
    plaats: ['d5', 'd6'],
    simpel: 'Blauwe draad van i22 naar IO13, oranje draad van j27 naar IO14.',
    verdieping: 'i22 is ingang 1A (pin 2), j27 is ingang 2A (pin 7). Zoals in de code: motor1A = Pin(13), motor2A = Pin(14).',
  },
]

/**
 * Les 4.1 — Kleine ventilator
 * Bron: MicroPython-les 4.1 "Small Fan", bedrading afgelezen van `_images/4.1_motor_l293d_bb.png`,
 * gecontroleerd tegen `_images/circuit_4.1_motor_l293d.png`.
 */
export const ventilator: Les = {
  id: '4.1-ventilator',
  nummer: '4.1',
  titel: 'Kleine ventilator',
  hoofdstuk: 'beweging',
  duurMinuten: 35,
  leerdoelen: [
    'Een motor laten draaien met een motordriver (L293D)',
    'De draairichting omdraaien door de stroom andersom te sturen',
    'Functies maken in Python: clockwise(), anticlockwise() en stop()',
  ],
  missie: {
    simpel:
      'Je bouwt een kleine ventilator. Een motor wil veel meer stroom dan een pin van de ESP32 kan geven. Daarom laat je een chip, de L293D, het zware werk doen. Met twee pinnen kies je de kant: rechtsom, linksom of stil.',
    verdieping:
      'De L293D heeft per uitgang een halve H-brug: ingang A hoog zet uitgang Y op 5 V, A laag zet Y aan GND. Met de motor tussen 1Y en 2Y loopt de stroom 1Y → motor → 2Y als 1A hoog en 2A laag is, en andersom als het omgekeerd is. Zijn beide gelijk, dan staat de motor stil.',
  },
  bronAfbeelding: '4.1_motor_l293d_bb.png',
  bordKolom: 23,

  onderdelen: [
    ...MOTORDRIVER,
    { id: 'm1', type: 'module', model: 'motor' },
    { id: 'd8', type: 'draad', kleur: 'geel', van: 'g23', naar: 'mod:motor:A' },
    { id: 'd9', type: 'draad', kleur: 'groen', van: 'h26', naar: 'mod:motor:B' },
  ],
  signalen: [{ pin: 'IO13', richting: 'uit' }, { pin: 'IO14', richting: 'uit' }],

  bouwstappen: [
    ...MOTORDRIVER_STAPPEN,
    {
      titel: 'De motor',
      plaats: ['m1', 'd8', 'd9'],
      simpel: 'Druk de propeller op de as van de motor. Gele draad van g23 naar het ene lipje van de motor, groene draad van h26 naar het andere.',
      verdieping: 'g23 is uitgang 1Y (pin 3), h26 is uitgang 2Y (pin 6). De motor heeft geen plus of min: verwissel je de draden, dan draait hij gewoon andersom.',
      valkuil: 'Een motor trekt veel stroom. Zet het batterijpakket (Power Pack) in het uitbreidingsbord en zet het schuifje op ON, anders draait hij niet of start de ESP32 opnieuw op.',
    },
  ],

  code: {
    bestand: '4.1_motor_turn.py',
    bron: `import machine
import time

# Create Pin objects representing the motor control pins and set them to output mode
motor1A = machine.Pin(13, machine.Pin.OUT)
motor2A = machine.Pin(14, machine.Pin.OUT)

# Define a function to rotate the motor clockwise
def clockwise():
    motor1A.value(1)
    motor2A.value(0)

# Define a function to rotate the motor anticlockwise
def anticlockwise():
    motor1A.value(0)
    motor2A.value(1)

# Define a function to stop the motor
def stop():
    motor1A.value(0)
    motor2A.value(0)

# Enter an infinite loop

try:
    while True:
        clockwise() # Rotate the motor clockwise
        time.sleep(1) # Pause for 1 second
        anticlockwise() # Rotate the motor anticlockwise
        time.sleep(1)
        stop() # Stop the motor
        time.sleep(2)

except KeyboardInterrupt:
    stop()  # Stop the motor when KeyboardInterrupt is caught
`,
    idee: {
      kort: {
        simpel:
          'Twee pinnen, drie standen. IO13 aan en IO14 uit: rechtsom. Andersom: linksom. Allebei uit: stil. De code maakt voor elke stand een eigen functie, en wisselt ze dan af: een seconde rechtsom, een seconde linksom, twee seconden stil.',
        verdieping:
          'Een functie (def) is een stukje code met een naam dat je later aanroept. Zo staat in de lus gewoon clockwise() in plaats van twee regels met value(). try/except zorgt dat de motor stopt als je het programma onderbreekt.',
      },
      stappen: [
        { titel: 'Twee uitgangen', regels: [5, 6], simpel: 'IO13 en IO14 worden uitgangen. Ze gaan naar de ingangen 1A en 2A van de L293D.' },
        { titel: 'Drie standen als functies', regels: [9, 14, 19], simpel: 'clockwise, anticlockwise en stop: elk zet de twee pinnen in een andere stand.' },
        { titel: 'Afwisselen', regels: [27, 29, 31], simpel: 'Rechtsom, wachten, linksom, wachten, stoppen, wachten. En weer opnieuw.' },
        { titel: 'Netjes stoppen', regels: [34, 35], simpel: 'Druk je op Stop in Thonny, dan zet de code de motor eerst uit.' },
      ],
      vragen: [
        {
          vraag: 'Waarom niet de motor direct aan een pin?',
          simpel: 'Een pin kan maar een klein beetje stroom geven. Een motor wil er veel meer. De L293D haalt die stroom uit de 5 V en stuurt hem door de motor.',
          verdieping: 'Een ESP32-pin levert ± 20 mA bij 3,3 V. Een klein motortje trekt al snel 100 tot 200 mA, bij het opstarten nog meer. De L293D kan 600 mA per uitgang leveren.',
        },
        {
          vraag: 'Hoe kan de motor andersom draaien?',
          simpel: 'Door de stroom andersom door de motor te sturen. De L293D kan elk lipje van de motor aan de plus of aan de min zetten.',
          verdieping: 'Twee halve H-bruggen samen vormen een H-brug. 1Y hoog en 2Y laag: stroom van A naar B. 1Y laag en 2Y hoog: van B naar A. In het levende schema zie je dat als twee banen door dezelfde motor.',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'machine voor de pinnen, time voor het wachten.' },
      { regels: [5], simpel: 'IO13 wordt een uitgang: die gaat naar 1A van de L293D.', koppeling: ['esp32:IO13'] },
      { regels: [6], simpel: 'IO14 wordt een uitgang: die gaat naar 2A.', koppeling: ['esp32:IO14'] },
      {
        regels: [9, 10, 11],
        simpel: 'Rechtsom: 1A hoog, 2A laag. De stroom gaat van 1Y door de motor naar 2Y.',
        verdieping: 'def maakt een functie. De regels die inspringen horen erbij; ze doen pas iets als je clockwise() aanroept.',
        koppeling: ['stroompad'],
      },
      { regels: [14, 15, 16], simpel: 'Linksom: precies andersom. Nu gaat de stroom van 2Y door de motor naar 1Y.', koppeling: ['stroompad'] },
      { regels: [19, 20, 21], simpel: 'Stop: allebei laag. Beide lipjes van de motor zitten dan aan GND, er loopt geen stroom.' },
      { regels: [25, 34], simpel: 'try en except: als je het programma onderbreekt, gaat de code naar except.', verdieping: 'KeyboardInterrupt is de melding die Python geeft als je op Stop drukt (of Ctrl+C).' },
      { regels: [26], simpel: 'Alles hieronder blijft zich herhalen.' },
      { regels: [27, 28], simpel: 'Een seconde rechtsom.' },
      { regels: [29, 30], simpel: 'Een seconde linksom.' },
      { regels: [31, 32], simpel: 'Twee seconden stil.' },
      { regels: [35], simpel: 'Motor uit, zodat hij niet blijft draaien als je programma stopt.' },
    ],
  },

  gedrag: { soort: 'reeks', beelden: [{ ms: 1000, pwm: { IO13: 1 } }, { ms: 1000, pwm: { IO14: 1 } }, { ms: 2000 }] },

  verwachting: {
    simpel: 'De ventilator draait een seconde de ene kant op, een seconde de andere kant op, en staat dan twee seconden stil. Steeds opnieuw.',
    verdieping: 'Bij het wisselen van richting remt de motor eerst af. Bij een korte seconde haalt hij zijn volle snelheid misschien net niet.',
  },

  probleemoplossing: [
    {
      symptoom: 'De motor draait niet',
      controleer: [
        'Het batterijpakket zit erin en het schuifje op het uitbreidingsbord staat op ON.',
        'De rode draad gaat naar 5V, niet naar 3V3.',
        'j21 (EN12) en j28 (VCC2) zitten allebei aan de plusrail.',
        'Het halve maantje van de L293D wijst naar links.',
      ],
    },
    {
      symptoom: 'De ESP32 start steeds opnieuw op als de motor aangaat',
      controleer: ['De motor trekt te veel stroom uit de USB. Zet het batterijpakket erin en het schuifje op ON.'],
    },
    {
      symptoom: 'De motor draait maar één kant op',
      controleer: ['Kijk of de blauwe draad (i22) en de oranje draad (j27) allebei goed in het bord zitten.'],
    },
  ],

  uitdagingen: [
    { titel: 'Langzaam op gang', opdracht: 'Gebruik PWM op IO13 zodat de ventilator langzaam sneller gaat draaien.' },
    { titel: 'Eigen ritme', opdracht: 'Laat de ventilator drie keer kort rechtsom draaien en dan lang linksom.' },
    { titel: 'Knop erbij', opdracht: 'Zet een drukknop erbij: zolang je hem indrukt, draait de ventilator.' },
  ],
}
