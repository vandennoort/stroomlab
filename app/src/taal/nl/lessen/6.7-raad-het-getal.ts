import { IR_TOETSEN } from '../../../hardware/sensoren'
import type { Geheugen, Les } from '../../../model/types'
import { afstandsbediening } from './5.14-afstandsbediening'

/** Zoals `int(urandom.uniform(lower, upper))`. */
const kies = (g: Geheugen) => Math.trunc(g.laag + (g.hoog - g.laag) * Math.random())

/** init_new_value(): een nieuw getal (nog binnen de oude grenzen), en de grenzen terug op 0 en 99. */
function nieuwSpel(g: Geheugen) {
  g.punt = kies(g)
  g.hoog = 99
  g.laag = 0
  g.invoer = 0
}

/** Wat lcd_show() op het scherm zet. */
function scherm(g: Geheugen, klaar: boolean): string[] {
  return klaar ? ['GAME OVER!', `Point is ${g.punt}`] : [`Enter number: ${g.invoer}`, `${g.laag} < Point < ${g.hoog}`]
}

/**
 * Les 6.7 — Raad het getal.
 * Bron: MicroPython-les 6.7 "Guess Number", bedrading afgelezen van `_images/6.7_guess_receiver_bb.png`
 * en gecontroleerd met `circuit_6.7_guess_number.png`. De IR-ontvanger staat precies zoals in 5.14;
 * het LCD hangt met draden aan de ESP32 (GND, 5V, IO21, IO22).
 */
export const raadHetGetal: Les = {
  id: '6.7-raad-het-getal',
  nummer: '6.7',
  titel: 'Raad het getal',
  hoofdstuk: 'projecten',
  duurMinuten: 35,
  leerdoelen: [
    'Een spel bijhouden met variabelen: grenzen, invoer en het geheime getal',
    'Toetsen van de afstandsbediening verwerken',
    'Cijfers één voor één tot een getal maken',
  ],
  missie: {
    simpel:
      'De ESP32 verzint een getal van 0 tot 99. Jij raadt met de afstandsbediening: typ een getal en druk op +. Het scherm vertelt tussen welke getallen het geheime getal ligt. Raad je het, dan is het GAME OVER.',
    verdieping:
      'Elke toets komt binnen via een callback van de IR-bibliotheek. Cijfers schuiven het getal op (invoer × 10 + cijfer, hooguit 99). + vergelijkt de invoer met het geheim en verkleint de grenzen. Zo kun je met slim raden (steeds in het midden) binnen zeven keer winnen.',
  },
  bronAfbeelding: '6.7_guess_receiver_bb.png',
  bordKolom: afstandsbediening.bordKolom,

  onderdelen: [
    ...afstandsbediening.onderdelen,
    { id: 'lcd1', type: 'module', model: 'lcd1602' },
    { id: 'd4', type: 'draad', kleur: 'zwart', van: 'mod:lcd1602:GND', naar: 'esp32:GND' },
    { id: 'd5', type: 'draad', kleur: 'rood', van: 'mod:lcd1602:VCC', naar: 'esp32:5V' },
    { id: 'd6', type: 'draad', kleur: 'geel', van: 'mod:lcd1602:SDA', naar: 'esp32:IO21' },
    { id: 'd7', type: 'draad', kleur: 'groen', van: 'mod:lcd1602:SCL', naar: 'esp32:IO22' },
  ],
  signalen: [...afstandsbediening.signalen, { pin: 'IO21', richting: 'uit' }, { pin: 'IO22', richting: 'uit' }],

  bouwstappen: [
    ...afstandsbediening.bouwstappen,
    {
      titel: 'Het LCD',
      plaats: ['lcd1', 'd4', 'd5', 'd6', 'd7'],
      simpel: 'GND naar GND (zwart), VCC naar 5V (rood), SDA naar IO21 (geel) en SCL naar IO22 (groen).',
      valkuil: 'Deze les heeft twee bibliotheken nodig op de ESP32: lcd1602.py en de map ir_rx.',
    },
  ],

  code: {
    bestand: '6.7_game_guess_number.py',
    bron: `from lcd1602 import LCD
import machine
import time
import urandom
from machine import Pin
from ir_rx.print_error import print_error
from ir_rx.nec import NEC_8

# IR receiver configuration
pin_ir = Pin(14, Pin.IN)

# Initialize the guessing game variables
lower = 0
upper = 99
pointValue = int(urandom.uniform(lower, upper))
count = 0

# Initialize the LCD1602 display
lcd = LCD()

# Initialize a new random value for the game
def init_new_value():
    global pointValue, upper, lower, count
    pointValue = int(urandom.uniform(lower, upper))
    print(pointValue)
    upper = 99
    lower = 0
    count = 0
    return False

# Display messages on the LCD based on the game state
def lcd_show(result):
    global count
    lcd.clear()
    if result == True:
        string = "GAME OVER!\\n"
        string += "Point is " + str(pointValue)
    else:
        string = "Enter number: " + str(count) + "\\n"
        string += str(lower) + " < Point < " + str(upper)
    lcd.message(string)
    return

# Process the entered number and update the game state
def number_processing():
    global upper, count, lower
    if count > pointValue:
        if count < upper:
            upper = count
    elif count < pointValue:
        if count > lower:
            lower = count
    elif count == pointValue:
        return True
    count = 0
    return False

# Process the key inputs from the IR remote control
def process_key(key):
    global count, lower, upper, pointValue, result
    if key == "Power":
        init_new_value()
        lcd_show(False)
    elif key == "+":
        result = number_processing()
        lcd_show(result)
        if result:
            time.sleep(5)
            init_new_value()
            lcd_show(False)
        else:
            lcd_show(False)
    elif key.isdigit():
        count = count * 10 + int(key) if count * 10 + int(key) <= 99 else count
        lcd_show(False)

# Decode the received data and return the corresponding key name
def decodeKeyValue(data):
    if data == 0x16:
        return "0"
    if data == 0x0C:
        return "1"
    if data == 0x18:
        return "2"
    if data == 0x5E:
        return "3"
    if data == 0x08:
        return "4"
    if data == 0x1C:
        return "5"
    if data == 0x5A:
        return "6"
    if data == 0x42:
        return "7"
    if data == 0x52:
        return "8"
    if data == 0x4A:
        return "9"
    if data == 0x09:
        return "+"
    if data == 0x15:
        return "-"
    if data == 0x7:
        return "EQ"
    if data == 0x0D:
        return "U/SD"
    if data == 0x19:
        return "CYCLE"
    if data == 0x44:
        return "PLAY/PAUSE"
    if data == 0x43:
        return "FORWARD"
    if data == 0x40:
        return "BACKWARD"
    if data == 0x45:
        return "POWER"
    if data == 0x47:
        return "MUTE"
    if data == 0x46:
        return "MODE"
    return "ERROR"

def callback(data, addr, ctrl):
    if data < 0:
        pass
    else:
        key = decodeKeyValue(data)
        if key != "ERROR":
            process_key(key)

# Initialize the IR receiver object with the callback function
ir = NEC_8(pin_ir, callback)

# ir.error_function(print_error)

# Initialize the game with a new random value
init_new_value()

# Show the initial game state on the LCD
lcd_show(False)

try:
    while True:
        pass
except KeyboardInterrupt:
    ir.close()
`,
    idee: {
      kort: {
        simpel: 'Het programma zelf doet bijna niets: het wacht. Elke toets op de afstandsbediening roept een functie aan die het spel bijwerkt en het scherm ververst.',
        verdieping: 'Zo werkt veel software: event-gedreven. De lus onderaan is leeg (pass); al het werk gebeurt in callback, process_key en number_processing.',
      },
      stappen: [
        { titel: 'Klaarzetten', regels: [10, 13, 14, 15, 16, 19], simpel: 'De ontvanger op IO14, de grenzen 0 en 99, een geheim getal en het scherm.' },
        { titel: 'Nieuw spel en scherm', regels: [22, 24, 25, 26, 27, 28, 32, 35, 36, 37, 39, 40, 41], simpel: 'Een nieuw geheim getal kiezen, en laten zien wat je invoert en tussen welke grenzen het getal ligt.' },
        { titel: 'Een gok beoordelen', regels: [45, 47, 48, 49, 50, 51, 52, 53, 54, 55], simpel: 'Te hoog? Dan wordt je gok de bovengrens. Te laag? De ondergrens. Goed? Gewonnen.' },
        { titel: 'Toetsen', regels: [59, 61, 64, 65, 66, 67, 68, 69, 73, 74], simpel: 'Een cijfer komt achter je getal. + controleert je gok. Na winst: 5 seconden GAME OVER, dan een nieuw spel.' },
        { titel: 'Wachten op toetsen', regels: [123, 127, 128, 129, 132, 137, 140, 143, 144], simpel: 'Koppel de ontvanger aan callback, start het spel, en wacht.' },
      ],
      vragen: [
        {
          vraag: 'Waarom doet de POWER-toets niets?',
          simpel: 'decodeKeyValue geeft "POWER" (hoofdletters), maar process_key vergelijkt met "Power". Die zijn voor Python niet gelijk. Verander regel 61 in "POWER" en de toets start een nieuw spel.',
        },
        {
          vraag: 'Waarom print de code het geheime getal?',
          simpel: 'Regel 25: handig om te testen. Haal hem weg als je echt wilt spelen.',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2, 3, 4, 5], simpel: 'Het LCD, machine, tijd, toeval en Pin laden.' },
      { regels: [6, 7], simpel: 'Twee stukken uit de IR-bibliotheek.', verdieping: 'De map ir_rx moet op de ESP32 staan.' },
      { regels: [10], simpel: 'IO14 wordt een ingang voor de IR-ontvanger.', koppeling: ['esp32:IO14'] },
      { regels: [13, 14], simpel: 'De grenzen: het getal ligt tussen 0 en 99.' },
      { regels: [15], simpel: 'Een eerste geheim getal.' },
      { regels: [16], simpel: 'Wat je tot nu toe hebt ingetypt.' },
      { regels: [19], simpel: 'Maak het LCD klaar.' },
      { regels: [22, 23, 24], simpel: 'Een nieuw spel: kies een nieuw geheim getal.', verdieping: 'Het wordt gekozen tussen de oude grenzen, pas daarna gaan die terug naar 0 en 99.' },
      { regels: [25], simpel: 'Print het geheime getal in de Shell (spieken!).' },
      { regels: [26, 27, 28, 29], simpel: 'Grenzen en invoer terug naar het begin.' },
      { regels: [32, 33, 34], simpel: 'Zet de stand op het scherm. Eerst leegmaken.' },
      { regels: [35, 36, 37], simpel: 'Gewonnen: GAME OVER en het getal.' },
      { regels: [38, 39, 40], simpel: 'Anders: wat je intypt, en tussen welke grenzen het getal ligt.' },
      { regels: [41, 42], simpel: 'Zet de tekst op het scherm. \\n begint de tweede regel.' },
      { regels: [45, 46], simpel: 'Beoordeel je gok.' },
      { regels: [47, 48, 49], simpel: 'Te hoog: je gok wordt de nieuwe bovengrens.' },
      { regels: [50, 51, 52], simpel: 'Te laag: je gok wordt de nieuwe ondergrens.' },
      { regels: [53, 54], simpel: 'Precies goed: gewonnen.' },
      { regels: [55, 56], simpel: 'Invoer leegmaken voor de volgende gok.' },
      { regels: [59, 60], simpel: 'Wat er gebeurt bij elke toets.' },
      { regels: [61, 62, 63], simpel: 'Power: nieuw spel.', verdieping: 'Werkt niet: de toets heet "POWER" (zie de vraag hierboven).' },
      { regels: [64, 65, 66], simpel: '+: beoordeel je gok en laat de uitkomst zien.' },
      { regels: [67, 68, 69, 70], simpel: 'Gewonnen? 5 seconden wachten, dan een nieuw spel.' },
      { regels: [71, 72], simpel: 'Anders het scherm verversen.' },
      { regels: [73, 74, 75], simpel: 'Een cijfer: zet het achter je getal, zolang het niet groter dan 99 wordt.' },
      { regels: [78, 79, 80, 121], simpel: 'Vertaal de code van de afstandsbediening naar de naam van de toets, net als in 5.14.' },
      { regels: [123, 124, 125, 126, 127, 128, 129], simpel: 'Wordt aangeroepen bij elk signaal. Een bekende toets gaat naar process_key.' },
      { regels: [132], simpel: 'Koppel de ontvanger op IO14 aan callback.' },
      { regels: [137], simpel: 'Start het eerste spel.' },
      { regels: [140], simpel: 'Laat de beginstand zien.' },
      { regels: [142, 143, 144], simpel: 'Wachten. Al het werk gebeurt in callback.' },
      { regels: [145, 146], simpel: 'Stop je het programma, dan wordt de ontvanger netjes afgesloten.' },
    ],
  },

  gedrag: {
    soort: 'programma',
    tikMs: 100,
    start: { laag: 0, hoog: 99, punt: 0, invoer: 0, teller: -1, klaarTot: -1 },
    stap(m, g, ms) {
      if (g.teller < 0) {
        g.punt = kies(g) // regel 15
        nieuwSpel(g) // regel 137
        g.teller = m.waarde('ir1.toetsTeller')
      }
      // Na winst slaapt de callback 5 seconden; toetsen in die tijd gaan verloren.
      if (g.klaarTot >= 0 && ms >= g.klaarTot) {
        g.klaarTot = -1
        nieuwSpel(g)
      }
      const teller = m.waarde('ir1.toetsTeller')
      if (teller !== g.teller) {
        g.teller = teller
        const toets = IR_TOETSEN[m.waarde('ir1.toets')]
        if (g.klaarTot < 0 && toets && m.werkt('ir1')) {
          if (toets === '+') {
            if (g.invoer > g.punt) g.hoog = Math.min(g.hoog, g.invoer)
            else if (g.invoer < g.punt) g.laag = Math.max(g.laag, g.invoer)
            else g.klaarTot = ms + 5000
            if (g.klaarTot < 0) g.invoer = 0
          } else if (/^\d$/.test(toets) && g.invoer * 10 + Number(toets) <= 99) {
            g.invoer = g.invoer * 10 + Number(toets)
          }
          // "Power" komt nooit voor: de toets heet "POWER".
        }
      }
      return { modules: { lcd1: { regels: scherm(g, g.klaarTot >= 0) } }, print: [String(g.punt)] }
    },
  },

  verwachting: {
    simpel: 'Op het scherm staat "Enter number: 0" en "0 < Point < 99". Typ een getal op de afstandsbediening (in de app: de toetsen in het paneel) en druk op +. De grenzen schuiven op tot je het getal raadt: dan staat er 5 seconden GAME OVER.',
    verdieping: 'In de Shell staat het geheime getal: de code print het bij elk nieuw spel.',
  },

  probleemoplossing: [
    {
      symptoom: 'ImportError bij het starten',
      controleer: ['lcd1602.py of de map ir_rx staat niet op de ESP32 (handleiding 1.4).'],
    },
    {
      symptoom: 'De toetsen doen niets',
      controleer: ['Zie 5.14: de ontvanger zit niet goed, of het plastic strookje zit nog in de afstandsbediening.'],
    },
    {
      symptoom: 'Het scherm blijft leeg',
      controleer: ['Draai aan het blauwe knopje achter op het LCD (contrast).', 'Het adres van jouw LCD is 0x3F in plaats van 0x27.'],
    },
  ],

  uitdagingen: [
    { titel: 'Power repareren', opdracht: 'Zorg dat de POWER-toets een nieuw spel start.' },
    { titel: 'Pogingen tellen', opdracht: 'Tel hoeveel keer je op + drukt en laat dat bij GAME OVER zien.' },
    { titel: 'Wissen', opdracht: 'Laat de - toets je invoer weer op 0 zetten als je een typfout maakt.' },
  ],
}
