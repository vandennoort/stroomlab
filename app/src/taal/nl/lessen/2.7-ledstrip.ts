import type { Les } from '../../../model/types'

/**
 * Les 2.7 — RGB-ledstrip.
 * Bron: MicroPython-les 2.7 "RGB LED Strip", bedrading afgelezen van `_images/2.7_rgb_strip_bb.png`:
 * GND → GND, 5V → 5V, DIN → IO14. Geen breadboard. De kleuren hieronder zijn de RGB-waarden uit de code.
 */
export const ledstrip: Les = {
  id: '2.7-ledstrip',
  nummer: '2.7',
  titel: 'RGB-ledstrip',
  hoofdstuk: 'licht',
  duurMinuten: 20,
  leerdoelen: [
    'Een ledstrip met acht RGB-LEDs aansturen via één datadraad',
    'Elke LED een eigen kleur geven met drie getallen (rood, groen, blauw)',
    'Een lijst gebruiken: pixels[0] tot en met pixels[7]',
  ],
  missie: {
    simpel:
      'Acht kleurenlampjes op een rij, en je hebt er maar één draad voor nodig om ze allemaal te besturen. Elke LED kan een andere kleur krijgen.',
    verdieping:
      'De WS2812-strip: elke LED heeft een eigen chipje. De ESP32 stuurt één lange reeks bits over de datadraad (DIN). De eerste LED pakt zijn 24 bits (8 rood, 8 groen, 8 blauw) en geeft de rest door aan de volgende.',
  },
  bronAfbeelding: '2.7_rgb_strip_bb.png',

  onderdelen: [
    { id: 'strip1', type: 'module', model: 'ws2812' },
    { id: 'd1', type: 'draad', kleur: 'zwart', van: 'mod:ws2812:GND', naar: 'esp32:GND' },
    { id: 'd2', type: 'draad', kleur: 'rood', van: 'mod:ws2812:5V', naar: 'esp32:5V' },
    { id: 'd3', type: 'draad', kleur: 'geel', van: 'mod:ws2812:DIN', naar: 'esp32:IO14' },
  ],
  signalen: [{ pin: 'IO14', richting: 'uit' }],

  bouwstappen: [
    {
      titel: 'Leg de ledstrip klaar',
      plaats: ['strip1'],
      simpel: 'Leg de ledstrip naast de ESP32, met de drie draadjes (GND, DIN, 5V) naar het bord toe. Het breadboard heb je niet nodig.',
      verdieping: 'Let op de pijltjes op de strip: de data loopt maar één kant op. Aansluiten doe je aan het begin, bij DIN (data in).',
    },
    {
      titel: 'Voeding',
      plaats: ['d1', 'd2'],
      simpel: 'Zwarte draad van GND naar GND op de ESP32, rode draad van 5V naar 5V.',
      verdieping: 'Acht LEDs op vol wit trekken samen bijna een halve ampère. Uit de USB-poort gaat dat net; bij langere strips heb je een aparte voeding nodig.',
      valkuil: 'Verwissel GND en 5V niet: dan gaan de chipjes stuk.',
    },
    {
      titel: 'De datadraad',
      plaats: ['d3'],
      simpel: 'Gele draad van DIN naar IO14.',
      verdieping: 'Zoals in de code: Pin(14, Pin.OUT).',
    },
  ],

  code: {
    bestand: '2.7_rgb_strip.py',
    bron: `from machine import Pin
from neopixel import NeoPixel

pin = Pin(14, Pin.OUT)   # set a pin to output to drive NeoPixels
pixels = NeoPixel(pin, 8)   # create NeoPixel driver on pin for 8 pixels

pixels[0] = [64,154,227]    # set the pixel
pixels[1] = [128,0,128]
pixels[2] = [50,150,50]
pixels[3] = [255,30,30]
pixels[4] = [0,128,255]
pixels[5] = [99,199,0]
pixels[6] = [128,128,128]
pixels[7] = [255,100,0]

pixels.write()              # write data to all pixels
`,
    idee: {
      kort: {
        simpel:
          'Je maakt eerst een lijstje met acht kleuren, één voor elke LED. Pas als het lijstje klaar is, stuur je het in één keer over de draad. Dan gaan alle LEDs tegelijk aan.',
        verdieping:
          'NeoPixel houdt een buffer bij van 8 × 3 bytes. pixels[i] = [r, g, b] verandert alleen de buffer; pixels.write() stuurt de hele buffer naar de strip. Elke kleur loopt van 0 (uit) tot 255 (vol).',
      },
      stappen: [
        { titel: 'De pin en de strip', regels: [4, 5], simpel: 'IO14 wordt een uitgang, en daaraan hangt een strip van acht LEDs.' },
        { titel: 'Acht kleuren', regels: [7, 8, 9, 10, 11, 12, 13, 14], simpel: 'Elke LED krijgt drie getallen: hoeveel rood, hoeveel groen en hoeveel blauw.' },
        { titel: 'Versturen', regels: [16], simpel: 'Pas nu gaan de LEDs aan: alle kleuren in één keer naar de strip.' },
      ],
      vragen: [
        {
          vraag: 'Waarom begint het tellen bij 0?',
          simpel: 'In Python is het eerste vakje van een lijst altijd nummer 0. De achtste LED is dus pixels[7].',
        },
        {
          vraag: 'Wat gebeurt er zonder pixels.write()?',
          simpel: 'Niets: de kleuren staan dan alleen in het geheugen van de ESP32 en komen nooit bij de strip aan.',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'Pin uit machine, en NeoPixel: de bibliotheek voor dit soort ledstrips.', verdieping: 'neopixel zit al in MicroPython; je hoeft niets te uploaden.' },
      { regels: [4], simpel: 'IO14 wordt een uitgang: hier gaat de datadraad op.', koppeling: ['esp32:IO14'] },
      { regels: [5], simpel: 'Aan die pin hangt een strip met 8 LEDs.' },
      { regels: [7], simpel: 'De eerste LED (nummer 0) wordt lichtblauw: 64 rood, 154 groen, 227 blauw.' },
      { regels: [8], simpel: 'Paars: rood en blauw, geen groen.' },
      { regels: [9], simpel: 'Groen.' },
      { regels: [10], simpel: 'Rood.' },
      { regels: [11], simpel: 'Blauw.' },
      { regels: [12], simpel: 'Geelgroen.' },
      { regels: [13], simpel: 'Grijs: alle drie half. Op een LED ziet dat er wit uit.' },
      { regels: [14], simpel: 'Oranje: veel rood, een beetje groen.' },
      { regels: [16], simpel: 'Stuur alles naar de strip. Nu gaan de LEDs aan.', koppeling: ['stroompad'] },
    ],
  },

  gedrag: {
    soort: 'reeks',
    beelden: [
      {
        ms: 1000,
        modules: { strip1: { pixels: ['#409ae3', '#800080', '#329632', '#ff1e1e', '#0080ff', '#63c700', '#808080', '#ff6400'] } },
      },
    ],
  },

  verwachting: {
    simpel: 'Alle acht LEDs gaan tegelijk aan, elk in een andere kleur, en blijven zo branden.',
    verdieping: 'Het programma loopt één keer; de strip onthoudt de kleuren tot de stroom eraf gaat of er nieuwe data komt.',
  },

  probleemoplossing: [
    {
      symptoom: 'Er gaat geen enkele LED aan',
      controleer: [
        'De gele draad zit op DOUT (het einde van de strip) in plaats van DIN.',
        'De gele draad zit niet op IO14.',
        '5V of GND ontbreekt.',
      ],
    },
    {
      symptoom: 'De kleuren kloppen niet',
      controleer: ['Sommige strips verwachten groen-rood-blauw in plaats van rood-groen-blauw. Wissel dan de eerste twee getallen om.'],
    },
    {
      symptoom: 'Alleen de eerste paar LEDs doen het',
      controleer: ['In de code staat een kleiner aantal dan 8 bij NeoPixel(pin, 8).'],
    },
  ],

  uitdagingen: [
    { titel: 'Regenboog', opdracht: 'Geef de acht LEDs samen de kleuren van de regenboog.' },
    { titel: 'Lopend lichtje', opdracht: 'Laat één LED aan en de rest uit, en laat dat lichtje steeds een plek opschuiven.' },
    { titel: 'Alles uit', opdracht: 'Schrijf een stukje code dat alle LEDs uitzet, met een for-lus in plaats van acht regels.' },
  ],
}
