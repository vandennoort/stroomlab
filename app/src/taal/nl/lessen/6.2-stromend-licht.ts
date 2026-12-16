import type { Les } from '../../../model/types'
import { hex, willekeurigeKleur } from './kleur'

/**
 * Les 6.2 — Stromend licht.
 * Bron: MicroPython-les 6.2 "Flowing Light", bedrading afgelezen van `_images/6.2_flowing_light_bb.png`
 * en gecontroleerd met `circuit_6.2_flowing_led.png`. Geen breadboard: de strip en de obstakelsensor
 * hangen met draden aan de ESP32. De inspringing van de code stond in de handleiding verkeerd; hier hersteld.
 */
export const stromendLicht: Les = {
  id: '6.2-stromend-licht',
  nummer: '6.2',
  titel: 'Stromend licht',
  hoofdstuk: 'projecten',
  duurMinuten: 25,
  leerdoelen: [
    'Een sensor en een ledstrip samen laten werken',
    'Een for-lus vooruit en achteruit laten tellen',
    'Toevalsgetallen gebruiken voor een kleur',
  ],
  missie: {
    simpel:
      'Een lichtje loopt over de ledstrip, steeds in een andere kleur. Houd je hand voor de obstakelsensor en het lichtje loopt de andere kant op.',
    verdieping:
      'Twee onderdelen uit eerdere lessen samen: de WS2812-strip (2.7) en de obstakelsensor (5.3). Aan het begin van elke ronde leest de code de sensor. 1 (vrij) betekent heen, van LED 0 naar 7; 0 (obstakel) betekent terug, van 7 naar 0.',
  },
  bronAfbeelding: '6.2_flowing_light_bb.png',

  onderdelen: [
    { id: 'strip1', type: 'module', model: 'ws2812' },
    { id: 'd1', type: 'draad', kleur: 'zwart', van: 'mod:ws2812:GND', naar: 'esp32:GND' },
    { id: 'd2', type: 'draad', kleur: 'rood', van: 'mod:ws2812:5V', naar: 'esp32:5V' },
    { id: 'd3', type: 'draad', kleur: 'geel', van: 'mod:ws2812:DIN', naar: 'esp32:IO14' },
    { id: 'obst1', type: 'module', model: 'obstakel' },
    { id: 'd4', type: 'draad', kleur: 'oranje', van: 'mod:obstakel:OUT', naar: 'esp32:IO25' },
    { id: 'd5', type: 'draad', kleur: 'zwart', van: 'mod:obstakel:GND', naar: 'esp32:GND' },
    { id: 'd6', type: 'draad', kleur: 'paars', van: 'mod:obstakel:VCC', naar: 'esp32:3V3' },
  ],
  signalen: [{ pin: 'IO14', richting: 'uit' }, { pin: 'IO25', richting: 'in' }],

  bouwstappen: [
    {
      titel: 'De ledstrip',
      plaats: ['strip1', 'd1', 'd2', 'd3'],
      simpel: 'Net als in 2.7: zwart van GND naar GND, rood van 5V naar 5V, geel van DIN naar IO14.',
      verdieping: 'Sluit aan op het begin van de strip, bij DIN. De pijltjes op de strip wijzen van je af.',
    },
    {
      titel: 'De obstakelsensor',
      plaats: ['obst1', 'd4', 'd5', 'd6'],
      simpel: 'OUT naar IO25 (oranje), GND naar GND (zwart) en VCC naar 3V3 (paars).',
      verdieping: 'De sensor krijgt 3,3 V, zodat zijn signaal op OUT ook 3,3 V is: veilig voor de ESP32.',
      valkuil: 'De strip wil 5 V, de sensor 3,3 V. Verwissel de twee voedingsdraden niet.',
    },
  ],

  code: {
    bestand: '6.2_flowing_led.py',
    bron: `from machine import Pin
import neopixel
import time
import random

# Set the number of pixels for the running light
num_pixels = 8

# Set the data pin for the RGB LED strip
data_pin = Pin(14, Pin.OUT)

# Initialize the RGB LED strip object
pixels = neopixel.NeoPixel(data_pin, num_pixels)

# Initialize the avoid sensor
avoid = Pin(25, Pin.IN)

# Initialize the direction variable
direction_forward = True

# Initialize the reverse direction flag
reverse_direction = False

# Continuously loop the running light
while True:

    # Read the input from the infrared sensor
    avoid_value = avoid.value()

    # Generate a random color for the current pixel
    color = (random.randint(0, 255), random.randint(0, 255), random.randint(0, 255))

    # If no obstacle is detected
    if avoid_value:
        for i in range(num_pixels):

            # Turn on the current pixel with the random color
            pixels[i] = color

            # Update the RGB LED strip display
            pixels.write()

            # Turn off the current pixel
            pixels[i] = (0, 0, 0)
            time.sleep_ms(100)

    # If detects an obstacle, change the direction of the LED strip
    else:
        for i in range(num_pixels-1, -1, -1):

            pixels[i] = color
            pixels.write()
            pixels[i] = (0, 0, 0)
            time.sleep_ms(100)
`,
    idee: {
      kort: {
        simpel: 'Steeds opnieuw: kijk of er iets voor de sensor staat, kies een kleur, en laat één lichtje over de strip lopen. Vrij: heen. Obstakel: terug.',
        verdieping: 'De sensor wordt maar één keer per ronde gelezen, aan het begin. Een ronde duurt 8 × 100 ms. Houd je je hand er halverwege voor, dan maakt het lichtje eerst zijn ronde af.',
      },
      stappen: [
        { titel: 'Strip en sensor', regels: [7, 10, 13, 16], simpel: 'Acht LEDs aan IO14, de sensor aan IO25.' },
        { titel: 'Meten en een kleur kiezen', regels: [28, 31], simpel: 'Lees de sensor en kies drie toevalsgetallen: rood, groen en blauw.' },
        { titel: 'Heen', regels: [34, 35, 38, 41, 44, 45], simpel: 'Vrij: zet LED 0 aan, stuur het naar de strip, zet hem in het geheugen weer uit, wacht. Dan LED 1, en zo verder.' },
        { titel: 'Terug', regels: [48, 49, 51, 52, 53, 54], simpel: 'Obstakel: hetzelfde, maar van LED 7 naar LED 0.' },
      ],
      vragen: [
        {
          vraag: 'Waarom gaat het vorige lichtje uit?',
          simpel: 'Na pixels.write() zet de code de LED in het geheugen meteen weer op zwart. Bij de volgende write gaat hij dus uit, en de volgende LED aan.',
        },
        {
          vraag: 'Wat doen direction_forward en reverse_direction?',
          simpel: 'Niets: ze worden aangemaakt maar nergens gebruikt. Je kunt ze weghalen.',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2, 3, 4], simpel: 'Pin, de ledstrip-bibliotheek, tijd en toeval laden.' },
      { regels: [7], simpel: 'De strip heeft 8 LEDs.' },
      { regels: [10], simpel: 'IO14 wordt een uitgang: de datadraad.', koppeling: ['esp32:IO14'] },
      { regels: [13], simpel: 'Een strip van 8 LEDs aan die pin.' },
      { regels: [16], simpel: 'IO25 wordt een ingang: hier komt het signaal van de sensor binnen.', koppeling: ['esp32:IO25'] },
      { regels: [19, 22], simpel: 'Twee variabelen die verder niet gebruikt worden.' },
      { regels: [25], simpel: 'Steeds opnieuw.' },
      { regels: [28], simpel: 'Lees de sensor: 1 is vrij, 0 is een obstakel.' },
      { regels: [31], simpel: 'Een toevallige kleur: drie getallen tussen 0 en 255.' },
      { regels: [34, 35], simpel: 'Vrij? Tel dan van 0 tot en met 7.' },
      { regels: [38], simpel: 'Geef LED nummer i de kleur.' },
      { regels: [41], simpel: 'Stuur alles naar de strip.', koppeling: ['stroompad'] },
      { regels: [44], simpel: 'Zet LED i in het geheugen alvast weer uit.' },
      { regels: [45], simpel: 'Wacht 100 milliseconden.' },
      { regels: [48, 49], simpel: 'Een obstakel? Tel dan terug, van 7 naar 0.', verdieping: 'range(7, -1, -1): begin bij 7, stop vóór -1, stapjes van -1.' },
      { regels: [51, 52, 53, 54], simpel: 'Hetzelfde als heen: aan, versturen, uit in het geheugen, wachten.' },
    ],
  },

  gedrag: {
    soort: 'programma',
    tikMs: 100,
    start: { i: 0, heen: 1, kleur: 0 },
    stap(m, g) {
      // Aan het begin van een ronde: sensor lezen en een nieuwe kleur kiezen (regel 28 en 31).
      if (g.i === 0) {
        g.heen = m.werkt('obst1') ? m.digitaal('IO25') : 0
        g.kleur = willekeurigeKleur()
      }
      const led = g.heen ? g.i : 7 - g.i
      g.i = (g.i + 1) % 8
      return { modules: { strip1: { pixels: Array.from({ length: 8 }, (_, n) => (n === led ? hex(g.kleur) : '#000000')) } } }
    },
  },

  verwachting: {
    simpel: 'Een lichtje loopt van het begin naar het einde van de strip, elke ronde in een andere kleur. Houd je hand voor de sensor (in de app: zet "Voor de sensor" aan): het lichtje loopt terug.',
    verdieping: 'Zonder stroom op de sensor leest IO25 0, en loopt het lichtje steeds terug.',
  },

  probleemoplossing: [
    {
      symptoom: 'De strip blijft donker',
      controleer: ['De gele draad zit op DIN (het begin van de strip) en op IO14.', 'De rode draad zit op 5V.'],
    },
    {
      symptoom: 'Het lichtje loopt altijd dezelfde kant op',
      controleer: [
        'De oranje draad zit niet op IO25.',
        'Het draaiknopje op de sensor staat te gevoelig of te ongevoelig. Draai eraan tot het tweede lampje op de sensor alleen aangaat als je hand ervoor is.',
      ],
    },
  ],

  uitdagingen: [
    { titel: 'Sneller', opdracht: 'Laat het lichtje twee keer zo snel lopen.' },
    { titel: 'Een staart', opdracht: 'Laat ook de LED achter het lichtje zwak branden, zodat het lichtje een staart krijgt.' },
    { titel: 'Stoplicht', opdracht: 'Laat de strip rood worden zolang er iets voor de sensor staat.' },
  ],
}
