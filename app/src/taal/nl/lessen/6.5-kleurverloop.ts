import type { Les } from '../../../model/types'
import { hex, hslNaarRgb } from './kleur'

/**
 * Les 6.5 — Kleurverloop.
 * Bron: MicroPython-les 6.5 "Color Gradient", bedrading afgelezen van `_images/6.5_color_strip_bb.png`
 * en gecontroleerd met `circuit_6.5_color_gradient.png`. De potmeter staat in i9–i11; de strip hangt
 * met draden aan de ESP32. De potmeter staat zo dat het loperpootje meer spanning krijgt als je
 * rechtsom draait (a aan GND, b aan 3V3), net als in 5.8.
 */
export const kleurverloop: Les = {
  id: '6.5-kleurverloop',
  nummer: '6.5',
  titel: 'Kleurverloop',
  hoofdstuk: 'projecten',
  duurMinuten: 25,
  leerdoelen: [
    'Een draaiknop een kleur laten kiezen',
    'Kleuren beschrijven met tint, verzadiging en helderheid (HSL)',
    'Een functie die een kleur omrekent naar rood, groen en blauw',
  ],
  missie: {
    simpel:
      'Draai aan de knop en de hele ledstrip verandert van kleur: van rood via geel, groen en blauw naar paars en weer rood. Zoals de kleurencirkel in een tekenprogramma.',
    verdieping:
      'De potmeter geeft 0–4095. De code deelt dat door 4095 en gebruikt het als tint (hue, 0–1) in de HSL-kleurruimte. De functie hsl_to_rgb rekent dat om naar de rood-, groen- en blauwwaarde die de strip begrijpt.',
  },
  bronAfbeelding: '6.5_color_strip_bb.png',
  bordKolom: 6,

  onderdelen: [
    { id: 'pot1', type: 'sensor', model: 'potmeter', pootjes: { a: 'i11', w: 'i10', b: 'i9' } },
    { id: 'd1', type: 'draad', kleur: 'paars', van: 'j9', naar: 'esp32:3V3' },
    { id: 'd2', type: 'draad', kleur: 'blauw', van: 'j10', naar: 'esp32:IO14' },
    { id: 'd3', type: 'draad', kleur: 'zwart', van: 'j11', naar: 'esp32:GND' },
    { id: 'strip1', type: 'module', model: 'ws2812' },
    { id: 'd4', type: 'draad', kleur: 'zwart', van: 'mod:ws2812:GND', naar: 'esp32:GND' },
    { id: 'd5', type: 'draad', kleur: 'rood', van: 'mod:ws2812:5V', naar: 'esp32:5V' },
    { id: 'd6', type: 'draad', kleur: 'geel', van: 'mod:ws2812:DIN', naar: 'esp32:IO26' },
  ],
  signalen: [{ pin: 'IO14', richting: 'in', analoog: true }, { pin: 'IO26', richting: 'uit' }],

  bouwstappen: [
    {
      titel: 'Zet de potmeter neer',
      plaats: ['pot1'],
      simpel: 'De drie pootjes in i9, i10 en i11, met de draaiknop naar boven.',
    },
    {
      titel: 'De potmeter aansluiten',
      plaats: ['d1', 'd2', 'd3'],
      simpel: 'j9 naar 3V3 (paars), j10 naar IO14 (blauw) en j11 naar GND (zwart).',
      verdieping: 'Het middelste pootje (de loper) geeft een spanning tussen 0 en 3,3 V. IO14 meet die met zijn ADC.',
    },
    {
      titel: 'De ledstrip',
      plaats: ['strip1', 'd4', 'd5', 'd6'],
      simpel: 'Zwart van GND naar GND, rood van 5V naar 5V, geel van DIN naar IO26.',
      valkuil: 'Deze keer zit de datadraad op IO26, niet op IO14 zoals in 2.7.',
    },
  ],

  code: {
    bestand: '6.5_color_gradient.py',
    bron: `from machine import Pin, ADC, PWM
import neopixel
import time

NUM_LEDS = 8  # Number of LEDs in the strip
PIN_NUM = 26  # LED strip
POT_PIN = 14  # Potentiometer

# Initialize the potentiometer
potentiometer = ADC(Pin(POT_PIN))
potentiometer.atten(ADC.ATTN_11DB)

# Initialize the NeoPixel LED strip
np = neopixel.NeoPixel(Pin(PIN_NUM), NUM_LEDS)

# Function to convert HSL color space to RGB color space
def hsl_to_rgb(h, s, l):
    # Helper function to convert hue to RGB
    def hue_to_rgb(p, q, t):
        if t < 0:
            t += 1
        if t > 1:
            t -= 1
        if t < 1/6:
            return p + (q - p) * 6 * t
        if t < 1/2:
            return q
        if t < 2/3:
            return p + (q - p) * (2/3 - t) * 6
        return p

    if s == 0:
        r = g = b = l
    else:
        q = l * (1 + s) if l < 0.5 else l + s - l * s
        p = 2 * l - q
        r = hue_to_rgb(p, q, h + 1/3)
        g = hue_to_rgb(p, q, h)
        b = hue_to_rgb(p, q, h - 1/3)

    return (int(r * 255), int(g * 255), int(b * 255))

# Function to set the color of all LEDs in the strip
def set_color(np, color):
    for i in range(NUM_LEDS):
        np[i] = color
    np.write()

# Main loop
while True:
    # Read the potentiometer value and normalize it to the range [0, 1]
    pot_value = potentiometer.read() / 4095.0
    hue = pot_value  # Set hue value based on the potentiometer's position
    saturation = 1  # Set saturation to 1 (fully saturated)
    lightness = 0.5  # Set lightness to 0.5 (halfway between black and white)

    # Convert the HSL color to RGB
    current_color = hsl_to_rgb(hue, saturation, lightness)

    # Set the LED strip color based on the converted RGB value
    set_color(np, current_color)

    # Sleep for a short period to allow for smooth transitions
    time.sleep(0.1)
`,
    idee: {
      kort: {
        simpel: 'Steeds opnieuw: lees de draaiknop, maak er een kleur van op de kleurencirkel, en geef alle acht LEDs die kleur.',
        verdieping: 'HSL beschrijft een kleur met tint (h, waar op de cirkel), verzadiging (s, hoe fel) en helderheid (l). Met s = 1 en l = 0,5 krijg je de felste versie van elke tint.',
      },
      stappen: [
        { titel: 'Knop en strip', regels: [10, 11, 14], simpel: 'De potmeter aan IO14, de strip met 8 LEDs aan IO26.' },
        { titel: 'Van HSL naar RGB', regels: [17, 32, 33, 35, 36, 37, 38, 39, 41], simpel: 'Een rekensom die een plek op de kleurencirkel omzet in rood, groen en blauw.' },
        { titel: 'Alle LEDs dezelfde kleur', regels: [44, 45, 46, 47], simpel: 'Geef elke LED de kleur en stuur het naar de strip.' },
        { titel: 'De lus', regels: [50, 52, 53, 58, 61, 64], simpel: 'Lees de knop, reken de kleur uit, zet hem op de strip, wacht 0,1 seconde.' },
      ],
      vragen: [
        {
          vraag: 'Waarom zijn beide uiteinden van de knop rood?',
          simpel: 'De kleurencirkel is rond: na paars komt weer rood. Tint 0 en tint 1 zijn dezelfde kleur.',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2, 3], simpel: 'Pinnen, de ADC, de ledstrip en tijd laden.' },
      { regels: [5, 6, 7], simpel: 'Drie instellingen: 8 LEDs, de strip op pin 26, de knop op pin 14.' },
      { regels: [10], simpel: 'Een ADC op IO14: meet de spanning van de draaiknop.', koppeling: ['esp32:IO14'] },
      { regels: [11], simpel: 'Meetbereik tot ongeveer 3,3 V.' },
      { regels: [14], simpel: 'De strip aan IO26.', koppeling: ['esp32:IO26'] },
      { regels: [17], simpel: 'Een functie die een HSL-kleur omzet naar RGB.' },
      { regels: [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30], simpel: 'Een hulpfunctie binnen de functie: hoeveel van één kleur er in de tint zit.', verdieping: 'Een stukje rekenwerk uit de standaardformule voor HSL. Je hoeft het niet uit je hoofd te kennen.' },
      { regels: [32, 33], simpel: 'Zonder verzadiging is het grijs: rood, groen en blauw even veel.' },
      { regels: [35, 36], simpel: 'Twee tussenwaarden voor de som.' },
      { regels: [37, 38, 39], simpel: 'Rood, groen en blauw, elk een derde van de cirkel verschoven.' },
      { regels: [41], simpel: 'Van 0–1 naar 0–255, de getallen die de strip begrijpt.' },
      { regels: [44, 45, 46], simpel: 'Geef alle acht LEDs dezelfde kleur.' },
      { regels: [47], simpel: 'Stuur het naar de strip.', koppeling: ['stroompad'] },
      { regels: [50], simpel: 'Steeds opnieuw.' },
      { regels: [52], simpel: 'Lees de knop (0–4095) en maak er een getal tussen 0 en 1 van.' },
      { regels: [53], simpel: 'Dat getal is de tint.' },
      { regels: [54, 55], simpel: 'Volle kleur, halve helderheid: de felste kleuren.' },
      { regels: [58], simpel: 'Reken de kleur om naar RGB.' },
      { regels: [61], simpel: 'Zet de kleur op de strip.' },
      { regels: [64], simpel: 'Wacht 0,1 seconde.' },
    ],
  },

  gedrag: {
    soort: 'programma',
    tikMs: 100,
    stap(m) {
      const kleur = hex(hslNaarRgb(m.analoog('IO14') / 4095, 1, 0.5))
      return { modules: { strip1: { pixels: Array.from({ length: 8 }, () => kleur) } } }
    },
  },

  verwachting: {
    simpel: 'Alle acht LEDs hebben dezelfde kleur. Draai je de knop rechtsom, dan gaat de kleur van rood via geel, groen, lichtblauw en blauw naar paars.',
    verdieping: 'Helemaal rechtsom is het weer rood, want tint 1 is hetzelfde als tint 0.',
  },

  probleemoplossing: [
    {
      symptoom: 'De strip blijft donker',
      controleer: ['De gele draad zit op IO26, niet op IO14.', 'De rode draad zit op 5V.'],
    },
    {
      symptoom: 'De kleur verandert niet als je draait',
      controleer: ['Het middelste pootje van de potmeter zit niet op IO14.', 'De buitenste pootjes zitten niet aan 3V3 en GND.'],
    },
  ],

  uitdagingen: [
    { titel: 'Regenboog', opdracht: 'Geef elke LED een iets andere tint, zodat de hele regenboog op de strip staat. Laat de knop de regenboog verschuiven.' },
    { titel: 'Helderheid', opdracht: 'Gebruik de knop voor de helderheid (lightness) in plaats van de tint.' },
  ],
}
