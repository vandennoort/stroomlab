import type { Les } from '../../../model/types'

/**
 * Les 6.4 — Parkeerhulp.
 * Bron: MicroPython-les 6.4 "Reversing Aid", bedrading afgelezen van `_images/6.4_aid_ultrasonic_bb.png`
 * en gecontroleerd met `circuit_6.4_reversing_aid.png`. Rijletters gespiegeld (J → a). In de tekening
 * steekt de afstandssensor in f27–f30; hier ligt hij naast het bord en lopen zijn draden naar dezelfde
 * rails en pinnen. Het LCD hangt aan de rails (GND onder-:33, VCC onder+:31) en aan IO21/IO22.
 */
export const parkeerhulp: Les = {
  id: '6.4-parkeerhulp',
  nummer: '6.4',
  titel: 'Parkeerhulp',
  hoofdstuk: 'projecten',
  duurMinuten: 40,
  leerdoelen: [
    'Drie onderdelen samen laten werken: sensor, scherm en zoemer',
    'Twee dingen tegelijk doen met een thread',
    'Met if en elif kiezen hoe snel de zoemer piept',
  ],
  missie: {
    simpel:
      'Een parkeersensor zoals in een auto: hoe dichter je bij een muur komt, hoe sneller het piept. Op het scherm zie je de afstand in centimeters.',
    verdieping:
      'Een thread meet elke halve seconde de afstand en zet hem op het LCD. De hoofdlus kijkt ondertussen hoe lang het geleden is dat de zoemer piepte, en piept opnieuw als het tijd is: elke 2 s ver weg, en elke 0,3 s binnen 10 cm.',
  },
  bronAfbeelding: '6.4_aid_ultrasonic_bb.png',
  bordKolom: 12,

  onderdelen: [
    { id: 'v1', type: 'draad', kleur: 'rood', van: 'onder+:12', naar: 'esp32:5V' },
    { id: 'v2', type: 'draad', kleur: 'zwart', van: 'onder-:13', naar: 'esp32:GND' },

    { id: 't1', type: 'transistor', pootjes: { e: 'b12', b: 'b13', c: 'b14' } },
    { id: 'd1', type: 'draad', kleur: 'zwart', van: 'e12', naar: 'onder-:12' },
    { id: 'r1', type: 'weerstand', ohm: 1000, pootjes: { a: 'g13', b: 'e13' } },
    { id: 'd2', type: 'draad', kleur: 'geel', van: 'j13', naar: 'esp32:IO14' },
    { id: 'z1', type: 'zoemer', soort: 'actief', pootjes: { plus: 'b19', min: 'b16' } },
    { id: 'd3', type: 'draad', kleur: 'oranje', van: 'e14', naar: 'e16' },
    { id: 'd4', type: 'draad', kleur: 'rood', van: 'e19', naar: 'onder+:19' },

    { id: 'us1', type: 'module', model: 'ultrasoon' },
    { id: 'd5', type: 'draad', kleur: 'rood', van: 'mod:ultrasoon:Vcc', naar: 'onder+:27' },
    { id: 'd6', type: 'draad', kleur: 'groen', van: 'mod:ultrasoon:Trig', naar: 'esp32:IO26' },
    { id: 'd7', type: 'draad', kleur: 'wit', van: 'mod:ultrasoon:Echo', naar: 'esp32:IO25' },
    { id: 'd8', type: 'draad', kleur: 'zwart', van: 'mod:ultrasoon:Gnd', naar: 'onder-:30' },

    { id: 'lcd1', type: 'module', model: 'lcd1602' },
    { id: 'd9', type: 'draad', kleur: 'zwart', van: 'mod:lcd1602:GND', naar: 'onder-:33' },
    { id: 'd10', type: 'draad', kleur: 'rood', van: 'mod:lcd1602:VCC', naar: 'onder+:31' },
    { id: 'd11', type: 'draad', kleur: 'blauw', van: 'mod:lcd1602:SDA', naar: 'esp32:IO21' },
    { id: 'd12', type: 'draad', kleur: 'oranje', van: 'mod:lcd1602:SCL', naar: 'esp32:IO22' },
  ],
  signalen: [
    { pin: 'IO14', richting: 'uit' },
    { pin: 'IO26', richting: 'uit' },
    { pin: 'IO25', richting: 'in' },
    { pin: 'IO21', richting: 'uit' },
    { pin: 'IO22', richting: 'uit' },
  ],

  bouwstappen: [
    {
      titel: 'De rails aan het bord',
      plaats: ['v1', 'v2'],
      simpel: 'Plus-rail naar 5V (rood), min-rail naar GND (zwart).',
      verdieping: 'Deze keer 5 V op de plus-rail: de zoemer, de afstandssensor en het LCD willen alle drie 5 V.',
    },
    {
      titel: 'Transistor en zoemer',
      plaats: ['t1', 'd1', 'r1', 'd2', 'z1', 'd3', 'd4'],
      simpel: 'De S8050 met de platte kant naar je toe in b12, b13 en b14. De actieve zoemer met de min in b16 en de plus in b19. Zwart van e12 naar de min-rail, 1 kΩ van e13 naar g13, geel van j13 naar IO14, oranje van e14 naar e16, rood van e19 naar de plus-rail.',
      valkuil: 'Pak de actieve zoemer (dichte achterkant): de code zet hem alleen aan en uit.',
    },
    {
      titel: 'De afstandssensor',
      plaats: ['us1', 'd5', 'd6', 'd7', 'd8'],
      simpel: 'Vcc naar de plus-rail (rood), Trig naar IO26 (groen), Echo naar IO25 (wit) en Gnd naar de min-rail (zwart).',
      verdieping: 'In de handleiding steekt de sensor in het breadboard (f27–f30) en lopen de draden vanaf de rijen eronder. Elektrisch is dat hetzelfde.',
    },
    {
      titel: 'Het LCD',
      plaats: ['lcd1', 'd9', 'd10', 'd11', 'd12'],
      simpel: 'GND naar de min-rail, VCC naar de plus-rail, SDA naar IO21 (blauw) en SCL naar IO22 (oranje).',
      valkuil: 'Zonder lcd1602.py op de ESP32 stopt de code al bij regel 4.',
    },
  ],

  code: {
    bestand: '6.4_reversing_aid.py',
    bron: `# Import required libraries
from machine import Pin
import time
from lcd1602 import LCD
import _thread

# Initialize the buzzer
buzzer = Pin(14, Pin.OUT)

# Initialize the ultrasonic module
TRIG = Pin(26, Pin.OUT)
ECHO = Pin(25, Pin.IN)

# Initialize the LCD1602 display
lcd = LCD()

dis = 100

# Calculate the distance
def distance():
    # Ensure trigger is off initially
    TRIG.off()
    time.sleep_us(2)  # Wait for 2 microseconds

    # Send a 10-microsecond pulse to the trigger pin
    TRIG.on()
    time.sleep_us(10)
    TRIG.off()

    # Wait for the echo pin to go high
    while not ECHO.value():
        pass

    # Record the time when the echo pin goes high
    time1 = time.ticks_us()

    # Wait for the echo pin to go low
    while ECHO.value():
        pass

    # Record the time when the echo pin goes low
    time2 = time.ticks_us()

    # Calculate the time difference between the two recorded times
    during = time.ticks_diff(time2, time1)

    # Calculate and return the distance (in cm) using the speed of sound (340 m/s)
    return during * 340 / 2 / 10000

# Thread to continuously update the ultrasonic sensor reading
def ultrasonic_thread():
    global dis
    while True:
        dis = distance()

        # Clear the LCD screen
        lcd.clear()

        # Display the distance
        lcd.write(0, 0, 'Dis: %.2f cm' % dis)
        time.sleep(0.5)

# Start the ultrasonic sensor reading thread
_thread.start_new_thread(ultrasonic_thread, ())

# Beep function for the buzzer
def beep():
    buzzer.value(1)
    time.sleep(0.1)
    buzzer.value(0)
    time.sleep(0.1)

# Initialize the intervals variable
intervals = 10000000
previousMills = time.ticks_ms()
time.sleep(1)

# Main loop
while True:
    # Update intervals based on distance
    if dis < 0 and dis > 500:
        pass
    elif dis <= 10:
        intervals = 300
    elif dis <= 20:
        intervals = 500
    elif dis <= 50:
        intervals = 1000
    else:
        intervals = 2000

    # Print the distance if it's not -1
    if dis != -1:
        print('Distance: %.2f' % dis)
    time.sleep_ms(100)

    # Check if it's time to beep
    currentMills = time.ticks_ms()
    if time.ticks_diff(currentMills, previousMills) >= intervals:
        beep()
        previousMills = currentMills
`,
    idee: {
      kort: {
        simpel: 'Twee dingen tegelijk. Een hulpje meet steeds de afstand en zet hem op het scherm. Het hoofdprogramma kiest hoe vaak er gepiept moet worden en piept als het tijd is.',
        verdieping: 'Met _thread.start_new_thread draait ultrasonic_thread naast de hoofdlus. Ze delen de variabele dis (global). Zo blijft de zoemer op tijd piepen, ook terwijl de sensor op zijn echo wacht.',
      },
      stappen: [
        { titel: 'Pinnen en scherm', regels: [8, 11, 12, 15, 17], simpel: 'Zoemer op IO14, Trig op IO26, Echo op IO25, het LCD, en een beginafstand van 100.' },
        { titel: 'Afstand meten', regels: [20, 22, 26, 28, 31, 35, 38, 42, 45, 48], simpel: 'Dezelfde functie als in 5.12: roepen, op de echo wachten, tijd omrekenen naar centimeters.' },
        { titel: 'Het hulpje', regels: [51, 52, 53, 54, 57, 60, 61, 64], simpel: 'Meet, zet de afstand op het scherm, wacht een halve seconde. Steeds opnieuw, naast het hoofdprogramma.' },
        { titel: 'Hoe vaak piepen', regels: [79, 81, 83, 84, 85, 86, 87, 88, 89, 90], simpel: 'Binnen 10 cm elke 0,3 s, binnen 20 cm elke 0,5 s, binnen 50 cm elke seconde, anders elke 2 s.' },
        { titel: 'Piepen als het tijd is', regels: [93, 94, 95, 98, 99, 100, 101], simpel: 'Print de afstand. Is het langer geleden dan de wachttijd? Piep en onthoud wanneer.' },
      ],
      vragen: [
        {
          vraag: 'Waarom een thread?',
          simpel: 'Meten kan even duren: de code wacht op de echo. Zonder thread zou de zoemer zolang stil blijven en uit de maat raken.',
        },
        {
          vraag: 'Wat doet regel 81?',
          simpel: 'Niets: een getal kan niet tegelijk kleiner dan 0 en groter dan 500 zijn. Waarschijnlijk was "or" bedoeld, om rare metingen over te slaan.',
        },
      ],
    },
    annotaties: [
      { regels: [2, 3, 4, 5], simpel: 'Pinnen, tijd, het LCD en threads laden.', verdieping: 'lcd1602.py moet op de ESP32 staan.' },
      { regels: [8], simpel: 'IO14 wordt een uitgang voor de zoemer.', koppeling: ['esp32:IO14'] },
      { regels: [11], simpel: 'Trig op IO26: een uitgang.', koppeling: ['esp32:IO26'] },
      { regels: [12], simpel: 'Echo op IO25: een ingang.', koppeling: ['esp32:IO25'] },
      { regels: [15], simpel: 'Maak het LCD klaar.' },
      { regels: [17], simpel: 'Begin met een afstand van 100 cm.' },
      { regels: [20], simpel: 'De functie die de afstand meet.' },
      { regels: [22, 23, 26, 27, 28], simpel: 'Trig even uit, dan 10 microseconden aan: de sensor roept.' },
      { regels: [31, 32], simpel: 'Wachten tot de echo begint.' },
      { regels: [35], simpel: 'Begintijd.' },
      { regels: [38, 39], simpel: 'Wachten tot de echo voorbij is.' },
      { regels: [42], simpel: 'Eindtijd.' },
      { regels: [45, 48], simpel: 'Het verschil, omgerekend naar centimeters.' },
      { regels: [51, 52, 53], simpel: 'Het hulpje: past de gedeelde variabele dis aan, steeds opnieuw.' },
      { regels: [54], simpel: 'Meet de afstand.' },
      { regels: [57, 60], simpel: 'Maak het scherm leeg en zet de afstand erop, met twee cijfers achter de komma.' },
      { regels: [61], simpel: 'Wacht een halve seconde.' },
      { regels: [64], simpel: 'Start het hulpje. Vanaf nu draait het naast de rest van de code.' },
      { regels: [67, 68, 69, 70, 71], simpel: 'Eén piep: 0,1 seconde aan, 0,1 seconde uit.', koppeling: ['stroompad'] },
      { regels: [74, 75], simpel: 'Begin met een heel lange wachttijd en onthoud de tijd.' },
      { regels: [76], simpel: 'Wacht een seconde, zodat het hulpje al een keer gemeten heeft.' },
      { regels: [79], simpel: 'De hoofdlus.' },
      { regels: [81, 82], simpel: 'Een controle die nooit waar is (zie de vraag hierboven).' },
      { regels: [83, 84, 85, 86, 87, 88, 89, 90], simpel: 'Kies de wachttijd tussen twee piepjes: hoe dichterbij, hoe korter.' },
      { regels: [93, 94], simpel: 'Print de afstand.' },
      { regels: [95], simpel: 'Wacht 100 ms.' },
      { regels: [98, 99], simpel: 'Hoe lang is de vorige piep geleden? Langer dan de wachttijd?' },
      { regels: [100, 101], simpel: 'Dan piepen, en de tijd onthouden.' },
    ],
  },

  gedrag: {
    soort: 'programma',
    tikMs: 100,
    start: { afstand: 100, gemeten: 0, vorige: 0, piepTot: -1 },
    stap(m, g, ms) {
      // Het hulpje: elke 0,5 s meten. Zonder echo blijft het hangen, en blijft dis op 100 staan.
      if (ms % 500 === 0 && m.werkt('us1')) {
        g.afstand = m.waarde('us1.afstand')
        g.gemeten = 1
      }
      const scherm = { lcd1: { regels: g.gemeten ? [`Dis: ${g.afstand.toFixed(2)} cm`, ''] : ['', ''] } }
      if (ms < 1000) return { modules: scherm }
      const wachttijd = g.afstand <= 10 ? 300 : g.afstand <= 20 ? 500 : g.afstand <= 50 ? 1000 : 2000
      if (ms - g.vorige >= wachttijd) {
        g.vorige = ms
        g.piepTot = ms + 100
      }
      return { hoog: ms < g.piepTot ? ['IO14'] : [], modules: scherm, print: [`Distance: ${g.afstand.toFixed(2)}`] }
    },
  },

  verwachting: {
    simpel: 'Op het scherm staat de afstand, bijvoorbeeld "Dis: 30.00 cm". De zoemer piept elke seconde. Kom dichterbij (in de app: het schuifje Afstand) en hij piept sneller; onder 10 cm bijna aan één stuk.',
    verdieping: 'Werkt de afstandssensor niet, dan blijft het scherm leeg en piept de zoemer elke 2 seconden: de hoofdlus blijft rekenen met de beginwaarde 100.',
  },

  probleemoplossing: [
    {
      symptoom: 'Het scherm blijft leeg',
      controleer: [
        'lcd1602.py staat niet op de ESP32.',
        'Draai aan het blauwe knopje achter op het LCD (contrast).',
        'De afstandssensor krijgt geen 5 V, of Trig en Echo zijn verwisseld: dan wacht het hulpje eeuwig op een echo.',
      ],
    },
    {
      symptoom: 'De zoemer piept niet',
      controleer: ['De transistor zit andersom: de platte kant hoort naar je toe.', 'De plus van de zoemer zit niet aan de plus-rail.'],
    },
  ],

  uitdagingen: [
    { titel: 'Stop!', opdracht: 'Laat de zoemer aan één stuk piepen onder 5 cm, en zet "STOP" op het scherm.' },
    { titel: 'Fix regel 81', opdracht: 'Verander "and" in "or" en zet er een print bij, zodat je ziet wanneer een meting wordt overgeslagen.' },
  ],
}
