import type { Beeld, Les } from '../../../model/types'

/** Duty cycle van het servosignaal bij een hoek: een puls van 0,5 tot 2,5 ms, elke 20 ms (zoals servo_write). */
const duty = (hoek: number) => (0.5 + (2 * hoek) / 180) / 20

/** Een stap van 6° per 120 ms: dezelfde snelheid als de code (1° per 20 ms), in minder beelden. */
const STAP = 6
const zwaai = (hoek: number): Beeld => ({ ms: 20 * STAP, pwm: { IO25: duty(hoek) }, modules: { s1: { hoek } } })
const HEEN = Array.from({ length: 180 / STAP }, (_, i) => zwaai(i * STAP))
const TERUG = Array.from({ length: 180 / STAP }, (_, i) => zwaai(180 - i * STAP))

/**
 * Les 4.3 — Zwaaiende servo
 * Bron: MicroPython-les 4.3 "Swinging Servo", bedrading afgelezen van `_images/4.3_swinging_servo_bb.png`,
 * gecontroleerd tegen `_images/circuit_4.3_servo.png`. Geen breadboard: de drie draden van de servo
 * gaan direct naar de ESP32.
 */
export const servo: Les = {
  id: '4.3-servo',
  nummer: '4.3',
  titel: 'Zwaaiende servo',
  hoofdstuk: 'beweging',
  duurMinuten: 30,
  leerdoelen: [
    'Een servo naar een precieze hoek laten draaien',
    'Begrijpen hoe de lengte van een puls de hoek bepaalt',
    'Een functie die een getal omrekent naar een ander bereik',
  ],
  missie: {
    simpel:
      'Een servo is een motortje dat niet rondjes draait, maar naar een stand: 0°, 90°, 180° of alles daartussen. De ESP32 zegt met korte pulsjes welke stand. Jij laat de arm heen en weer zwaaien.',
    verdieping:
      'Elke 20 ms (50 Hz) krijgt de servo een puls. Hoe lang die puls duurt, bepaalt de hoek: 0,5 ms is 0°, 2,5 ms is 180°. Binnenin meet de servo zijn eigen stand en draait bij tot die klopt.',
  },
  bronAfbeelding: '4.3_swinging_servo_bb.png',

  onderdelen: [
    { id: 's1', type: 'module', model: 'servo' },
    { id: 'd1', type: 'draad', kleur: 'oranje', van: 'mod:servo:SIG', naar: 'esp32:IO25' },
    { id: 'd2', type: 'draad', kleur: 'rood', van: 'mod:servo:VCC', naar: 'esp32:5V' },
    { id: 'd3', type: 'draad', kleur: 'bruin', van: 'mod:servo:GND', naar: 'esp32:GND' },
  ],
  signalen: [{ pin: 'IO25', richting: 'uit' }],

  bouwstappen: [
    {
      titel: 'Leg de servo klaar',
      plaats: ['s1'],
      simpel: 'Druk een armpje op het witte asje bovenop. Je hoeft het niet vast te schroeven.',
      verdieping: 'De servo heeft drie draden: oranje (signaal), rood (plus) en bruin (min).',
      valkuil: 'Draai het armpje niet met de hand rond: binnenin zitten kleine tandwieltjes van plastic.',
    },
    {
      titel: 'Stroom',
      plaats: ['d2', 'd3'],
      simpel: 'Rode draad van de servo naar 5V, bruine draad naar GND.',
      verdieping: 'Een servo wil 5 V. Bij 3,3 V is hij zwak of trilt hij.',
    },
    {
      titel: 'Het signaal',
      plaats: ['d1'],
      simpel: 'Oranje draad van de servo naar IO25.',
      verdieping: 'Zoals in de code: machine.PWM(machine.Pin(25)).',
    },
  ],

  code: {
    bestand: '4.3_swinging_servo.py',
    bron: `import machine
import time

# Create a PWM (Pulse Width Modulation) object on Pin 25
servo = machine.PWM(machine.Pin(25))

# Set the frequency of the PWM signal to 50 Hz, common for servos
servo.freq(50)

# Define a function for interval mapping
def interval_mapping(x, in_min, in_max, out_min, out_max):
    return (x - in_min) * (out_max - out_min) / (in_max - in_min) + out_min

# Define a function to write an angle to the servo
def servo_write(pin, angle):

    pulse_width = interval_mapping(angle, 0, 180, 0.5, 2.5) # Calculate the pulse width
    duty = int(interval_mapping(pulse_width, 0, 20, 0, 1023))     # Calculate the duty cycle
    pin.duty(duty) # Set the duty cycle of the PWM signal

# Create an infinite loop
while True:
    # Loop through angles from 0 to 180 degrees
    for angle in range(180):
        servo_write(servo, angle)
        time.sleep_ms(20)

    # Loop through angles from 180 to 0 degrees in reverse
    for angle in range(180, -1, -1):
        servo_write(servo, angle)
        time.sleep_ms(20)
`,
    idee: {
      kort: {
        simpel:
          'Je wilt een hoek (0 tot 180) omzetten in een pulsje dat de servo begrijpt. Daarvoor zijn twee rekenstappen: van hoek naar pulslengte, en van pulslengte naar een getal voor de PWM. Daarna tel je de hoek op en af, één graad per 20 ms.',
        verdieping:
          'interval_mapping rekent een getal van het ene bereik om naar het andere, zoals graden naar procenten. 0–180° wordt 0,5–2,5 ms, en 0–20 ms wordt 0–1023 (de duty van de ESP32).',
      },
      stappen: [
        { titel: 'Pulsjes van 50 Hz', regels: [5, 8], simpel: 'IO25 maakt een PWM-signaal: elke 20 ms een pulsje.' },
        { titel: 'Omrekenen', regels: [11, 12], simpel: 'Een hulpje dat een getal van het ene bereik naar het andere omrekent.' },
        { titel: 'Een hoek sturen', regels: [15, 17, 18, 19], simpel: 'Van hoek naar pulslengte, van pulslengte naar een duty, en die naar de pin.' },
        { titel: 'Heen en terug', regels: [24, 29], simpel: 'Eerst van 0 naar 179 graden, dan van 180 terug naar 0.' },
      ],
      vragen: [
        {
          vraag: 'Hoe weet de servo welke hoek ik bedoel?',
          simpel: 'Aan de lengte van het pulsje. Kort pulsje: arm helemaal naar de ene kant. Lang pulsje: helemaal naar de andere kant.',
          verdieping: 'De servo meet zijn stand met een draaiknopje (potmeter) op de as, en vergelijkt die met de pulslengte. Klopt het niet, dan draait het motortje bij.',
        },
        {
          vraag: 'Waarom staat er int() om de duty?',
          simpel: 'Omdat duty() alleen hele getallen snapt. int() hakt de cijfers achter de komma eraf.',
          verdieping: 'Bij 90° is de puls 1,5 ms; 1,5 / 20 × 1023 = 76,7. int() maakt er 76 van.',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'machine voor de pin en de PWM, time voor het wachten.' },
      { regels: [5], simpel: 'IO25 wordt een PWM-uitgang: daar hangt de oranje draad van de servo aan.', koppeling: ['esp32:IO25'] },
      { regels: [8], simpel: '50 pulsjes per seconde: elke 20 ms één. Dat verwacht een servo.' },
      {
        regels: [11, 12],
        simpel: 'Rekent x om van het bereik in_min–in_max naar out_min–out_max.',
        verdieping: 'Eerst: hoe ver zit x in het oude bereik (0 tot 1)? Dan: zo ver in het nieuwe bereik. Bij x = 90 van 0–180 is dat de helft, dus 1,5 in 0,5–2,5.',
      },
      { regels: [17], simpel: 'Hoek naar pulslengte: 0° is 0,5 ms, 180° is 2,5 ms.' },
      { regels: [18], simpel: 'Pulslengte naar duty: welk deel van 20 ms de pin hoog is, als getal van 0 tot 1023.' },
      { regels: [19], simpel: 'Stuur het naar de pin. Vanaf nu staat de arm in die stand.', koppeling: ['esp32:IO25'] },
      { regels: [22], simpel: 'Alles hieronder blijft zich herhalen.' },
      { regels: [24, 25, 26], simpel: 'Van 0 tot en met 179 graden, één graad per 20 ms: ruim 3,5 seconde heen.' },
      { regels: [29, 30, 31], simpel: 'Van 180 terug naar 0.', verdieping: 'range(180, -1, -1) telt omlaag: 180, 179, … tot en met 0. De −1 als eind telt zelf niet mee.' },
    ],
  },

  gedrag: { soort: 'reeks', beelden: [...HEEN, ...TERUG] },

  verwachting: {
    simpel: 'De arm van de servo zwaait langzaam van de ene kant naar de andere, en weer terug. Steeds opnieuw.',
    verdieping: 'Een keer heen duurt 180 × 20 ms = 3,6 seconde.',
  },

  probleemoplossing: [
    {
      symptoom: 'De servo doet niets',
      controleer: ['De rode draad zit aan 5V, niet aan 3V3.', 'De oranje draad zit aan IO25.', 'De bruine draad zit aan GND.'],
    },
    {
      symptoom: 'De servo trilt of de ESP32 start opnieuw op',
      controleer: ['De servo trekt even veel stroom als hij begint te draaien. Zet het batterijpakket erin en het schuifje op ON.'],
    },
    {
      symptoom: 'De arm komt niet helemaal tot 0° of 180°',
      controleer: ['Elke servo is een beetje anders. Probeer in de code 0.6 en 2.4 in plaats van 0.5 en 2.5, of andersom wat ruimer.'],
    },
  ],

  uitdagingen: [
    { titel: 'Drie standen', opdracht: 'Laat de servo naar 0°, 90° en 180° springen, met een seconde rust per stand.' },
    { titel: 'Sneller zwaaien', opdracht: 'Laat de arm twee keer zo snel heen en weer gaan.' },
    { titel: 'Wijzer', opdracht: 'Maak er een meter van: plak een schaal achter de arm en laat hij langzaam van 0 naar 180 lopen.' },
  ],
}
