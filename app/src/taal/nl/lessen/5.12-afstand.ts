import type { Les } from '../../../model/types'

/**
 * Les 5.12 — Afstand meten.
 * Bron: MicroPython-les 5.12 "Ultrasonic Ranging Module", bedrading afgelezen van
 * `_images/5.12_ultrasonic_bb.png` en gecontroleerd met `circuit_5.12_ultrasonic.png`.
 */
export const afstand: Les = {
  id: '5.12-afstand',
  nummer: '5.12',
  titel: 'Afstand meten',
  hoofdstuk: 'sensoren',
  duurMinuten: 25,
  leerdoelen: [
    'Afstand meten met de tijd die geluid onderweg is',
    'Een kort pulsje sturen en op een antwoord wachten',
    'Een eigen functie die een getal teruggeeft',
  ],
  missie: {
    simpel:
      'Deze sensor roept heel hoog (zo hoog dat je het niet hoort) en luistert naar de echo, net als een vleermuis. Hoe langer de echo onderweg is, hoe verder het voorwerp weg is. De ESP32 rekent de afstand uit en print hem.',
    verdieping:
      'Een puls van 10 µs op Trig laat de HC-SR04 acht pulsjes van 40 kHz uitzenden. Echo is daarna HIGH zolang het geluid heen en terug onderweg is. Geluid gaat 340 m/s: afstand (cm) = tijd (µs) × 0,034 / 2. Bereik ± 2–400 cm.',
  },
  bronAfbeelding: '5.12_ultrasonic_bb.png',

  onderdelen: [
    { id: 'us1', type: 'module', model: 'ultrasoon' },
    { id: 'd1', type: 'draad', kleur: 'rood', van: 'mod:ultrasoon:Vcc', naar: 'esp32:5V' },
    { id: 'd2', type: 'draad', kleur: 'cyaan', van: 'mod:ultrasoon:Trig', naar: 'esp32:IO26' },
    { id: 'd3', type: 'draad', kleur: 'geel', van: 'mod:ultrasoon:Echo', naar: 'esp32:IO25' },
    { id: 'd4', type: 'draad', kleur: 'zwart', van: 'mod:ultrasoon:Gnd', naar: 'esp32:GND' },
  ],
  signalen: [
    { pin: 'IO26', richting: 'uit' },
    { pin: 'IO25', richting: 'in' },
  ],

  bouwstappen: [
    {
      titel: 'Leg de sensor klaar',
      plaats: ['us1'],
      simpel: 'Leg de afstandssensor naast het bord, met de twee ogen van je af.',
    },
    {
      titel: 'Vier draden',
      plaats: ['d1', 'd2', 'd3', 'd4'],
      simpel: 'Vcc naar 5V (rood), Trig naar IO26, Echo naar IO25 (geel) en Gnd naar GND (zwart).',
      verdieping: 'De sensor heeft 5 V nodig. Echo geeft dan ook 5 V terug; de ESP32 kan dat in de praktijk aan, maar netjes is een spanningsdeler ertussen.',
    },
  ],

  code: {
    bestand: '5.12_ultrasonic.py',
    bron: `import machine
import time

# Define the trigger and echo pins for the distance sensor
TRIG = machine.Pin(26, machine.Pin.OUT)
ECHO = machine.Pin(25, machine.Pin.IN)

# Calculate the distance using the ultrasonic sensor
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

# Continuously measure and print the distance
while True:
    dis = distance()
    print('Distance: %.2f' % dis)
    time.sleep_ms(300)  # Wait for 300 milliseconds before repeating
`,
    idee: {
      kort: {
        simpel: 'Roep (een kort pulsje op Trig), zet de stopwatch aan als de echo begint, stop hem als de echo voorbij is, en reken de tijd om naar centimeters.',
      },
      stappen: [
        { titel: 'Twee pinnen', regels: [5, 6], simpel: 'Pin 26 roept (Trig), pin 25 luistert (Echo).' },
        { titel: 'Roepen', regels: [11, 12, 15, 16, 17], simpel: 'Trig even uit, dan 10 microseconden aan: de sensor zendt een piep.' },
        { titel: 'Op de echo wachten', regels: [20, 21, 24, 27, 28, 31], simpel: 'Wacht tot Echo hoog wordt, onthoud de tijd; wacht tot hij weer laag is, onthoud weer de tijd.' },
        { titel: 'Omrekenen', regels: [34, 37], simpel: 'Het verschil in tijd, maal de snelheid van geluid, gedeeld door twee (heen en terug).' },
        { titel: 'De lus', regels: [40, 41, 42, 43], simpel: 'Meet, print, en wacht 0,3 seconde.' },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'De modules voor pinnen en tijd laden.' },
      { regels: [5], simpel: 'Trig: een uitgang.', koppeling: ['esp32:IO26'] },
      { regels: [6], simpel: 'Echo: een ingang.', koppeling: ['esp32:IO25'] },
      { regels: [9], simpel: 'Een eigen functie die de afstand meet en teruggeeft.' },
      { regels: [11, 12], simpel: 'Trig eerst uit, heel even.' },
      { regels: [15, 16, 17], simpel: '10 microseconden aan en weer uit: dat is het startsein.' },
      { regels: [20, 21], simpel: 'Wachten tot Echo hoog wordt.', verdieping: 'Komt er nooit een echo, dan blijft de code hier hangen.' },
      { regels: [24], simpel: 'Begintijd in microseconden.' },
      { regels: [27, 28], simpel: 'Wachten tot Echo weer laag wordt.' },
      { regels: [31], simpel: 'Eindtijd.' },
      { regels: [34], simpel: 'Hoe lang de echo duurde.' },
      { regels: [37], simpel: 'Omrekenen naar centimeters.', verdieping: '340 m/s = 0,034 cm/µs; delen door 2 omdat het geluid heen en terug gaat.' },
      { regels: [40, 41], simpel: 'Steeds opnieuw meten.' },
      { regels: [42], simpel: 'Print de afstand met twee cijfers achter de komma.' },
      { regels: [43], simpel: 'Wacht 0,3 seconde.' },
    ],
  },

  gedrag: { soort: 'lees' },
  uitvoer: (m) => (m.werkt('us1') ? [`Distance: ${m.waarde('us1.afstand').toFixed(2)}`] : []),

  verwachting: {
    simpel: 'De Shell print de afstand tot wat er voor de sensor staat, in centimeters. Beweeg je hand ervoor (in de app: het schuifje Afstand).',
    verdieping: 'Zonder stroom op de sensor print de code niets: hij wacht eeuwig op een echo.',
  },

  probleemoplossing: [
    {
      symptoom: 'Er verschijnt niets in de Shell',
      controleer: ['Vcc moet aan 5V, niet aan 3V3.', 'Trig en Echo verwisseld? Dan wacht de code op een echo die nooit komt.'],
    },
    {
      symptoom: 'Rare getallen',
      controleer: ['Zachte of schuine voorwerpen kaatsen het geluid slecht terug. Probeer een boek.'],
    },
  ],

  uitdagingen: [
    { titel: 'Parkeersensor', opdracht: 'Laat de zoemer sneller piepen naarmate je dichterbij komt.' },
    { titel: 'In millimeters', opdracht: 'Print de afstand in millimeters.' },
  ],
}
