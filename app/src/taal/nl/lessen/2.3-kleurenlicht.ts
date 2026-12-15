import type { Les } from '../../../model/types'

/**
 * Les 2.3 — Kleurenlicht.
 * Bron: MicroPython-les 2.3 "Colorful Light", bedrading afgelezen van `_images/2.3_color_light_bb.png`
 * en de pootjes van `_images/rgb_pin.jpg` (R, langste poot = kathode, G, B).
 */
export const kleurenlicht: Les = {
  id: '2.3-kleurenlicht',
  nummer: '2.3',
  titel: 'Kleurenlicht',
  hoofdstuk: 'licht',
  duurMinuten: 25,
  leerdoelen: [
    'Een RGB-LED: drie LEDs (rood, groen, blauw) in één huisje',
    'Kleuren mengen met licht: rood en blauw samen geeft paars',
    'Drie PWM-pinnen tegelijk aansturen met één eigen functie',
  ],
  missie: {
    simpel:
      'Eén LED die elke kleur kan maken. Binnenin zitten drie kleine LEDs: rood, groen en blauw. Door ze samen te laten branden, meng je nieuwe kleuren, net als de pixels van een beeldscherm.',
    verdieping:
      'Een RGB-LED met gemeenschappelijke kathode: drie anodes (R, G, B) en één gedeelde min. IO27, IO26 en IO25 sturen elk een kleur met PWM (0–1023). Additieve kleurmenging: R + B = magenta, R + G = geel, G + B = cyaan.',
  },
  bronAfbeelding: '2.3_color_light_bb.png',

  onderdelen: [
    // Pootjes van links naar rechts: rood, kathode (langste), groen, blauw.
    { id: 'rgb1', type: 'rgb-led', pootjes: { rood: 'c27', kathode: 'c28', groen: 'c29', blauw: 'c30' } },
    // Elke kleur een eigen 220 Ω, over het middenkanaal.
    { id: 'r1', type: 'weerstand', ohm: 220, pootjes: { a: 'e27', b: 'g27' } },
    { id: 'r2', type: 'weerstand', ohm: 220, pootjes: { a: 'e29', b: 'g29' } },
    { id: 'r3', type: 'weerstand', ohm: 220, pootjes: { a: 'e30', b: 'g30' } },
    { id: 'd1', type: 'draad', kleur: 'zwart', van: 'd28', naar: 'onder-:23' },
    { id: 'd2', type: 'draad', kleur: 'zwart', van: 'onder-:21', naar: 'esp32:GND' },
    { id: 'd3', type: 'draad', kleur: 'rood', van: 'j27', naar: 'esp32:IO27' },
    { id: 'd4', type: 'draad', kleur: 'groen', van: 'j29', naar: 'esp32:IO26' },
    { id: 'd5', type: 'draad', kleur: 'blauw', van: 'j30', naar: 'esp32:IO25' },
  ],
  signalen: [
    { pin: 'IO27', richting: 'uit' },
    { pin: 'IO26', richting: 'uit' },
    { pin: 'IO25', richting: 'uit' },
  ],

  bouwstappen: [
    {
      titel: 'Zet de RGB-LED in het breadboard',
      plaats: ['rgb1'],
      simpel: 'Vier pootjes in c27, c28, c29 en c30. De langste poot (de min) gaat in c28, het pootje links ervan (rood) in c27.',
      verdieping: 'Gemeenschappelijke kathode: de drie LEDs binnenin delen één min-poot. Elke anode heeft zijn eigen kleur.',
      valkuil: 'Kijk goed naar de langste poot: zit die niet in c28, dan kloppen de kleuren niet of blijft de LED uit.',
    },
    {
      titel: 'Drie weerstanden',
      plaats: ['r1', 'r2', 'r3'],
      simpel: 'Drie keer 220 Ω, over het middenkanaal: van e27 naar g27, van e29 naar g29 en van e30 naar g30. Kolom 28 blijft vrij.',
      verdieping: 'Elke kleur krijgt een eigen weerstand. Rood heeft een lagere drempel (± 2,0 V) dan groen en blauw (± 3 V), dus rood brandt bij dezelfde weerstand het felst.',
      valkuil: 'Geen weerstand in kolom 28: daar komt straks de draad naar GND.',
    },
    {
      titel: 'De min naar GND',
      plaats: ['d1', 'd2'],
      simpel: 'Zwarte draad van d28 naar de min-rail onder, en van de min-rail naar GND op het bord.',
    },
    {
      titel: 'Drie stuurdraden',
      plaats: ['d3', 'd4', 'd5'],
      simpel: 'Rood van j27 naar IO27, groen van j29 naar IO26, blauw van j30 naar IO25.',
      verdieping: 'Zoals in de code: RED_PIN = 27, GREEN_PIN = 26, BLUE_PIN = 25. Kleur van de draad = kleur van de LED die hij stuurt.',
    },
  ],

  code: {
    bestand: '2.3_colorful_light.py',
    bron: `from machine import Pin, PWM
import time

# Define the GPIO pins for the RGB LED
RED_PIN = 27
GREEN_PIN = 26
BLUE_PIN = 25

# Set up the PWM channels
red = PWM(Pin(RED_PIN))
green = PWM(Pin(GREEN_PIN))
blue = PWM(Pin(BLUE_PIN))

# Set the PWM frequency
red.freq(1000)
green.freq(1000)
blue.freq(1000)

def set_color(r, g, b):
    red.duty(r)
    green.duty(g)
    blue.duty(b)

while True:
    # Set different colors and wait for a while
    set_color(1023, 0, 0) # Red
    time.sleep(1)
    set_color(0, 1023, 0) # Green
    time.sleep(1)
    set_color(0, 0, 1023) # Blue
    time.sleep(1)
    set_color(1023, 0, 1023) # purple
    time.sleep(1)
`,
    idee: {
      kort: {
        simpel:
          'Drie kraantjes, drie kleuren. Elk kraantje kan helemaal dicht (0), helemaal open (1023) of daartussen. Wat je ziet, is het mengsel van de drie: alleen rood is rood, rood en blauw samen is paars. De code zet steeds een andere menging en wacht dan een seconde.',
        verdieping:
          'Drie PWM-kanalen op 1000 Hz. set_color(r, g, b) zet de duty cycle van elk kanaal (0–1023). Licht mengt additief: alle drie vol geeft (ongeveer) wit.',
      },
      stappen: [
        { titel: 'Welke pin is welke kleur?', regels: [5, 6, 7], simpel: 'Rood op 27, groen op 26, blauw op 25. Namen in plaats van getallen maken de code leesbaar.' },
        { titel: 'Drie PWM-pinnen', regels: [10, 11, 12, 15, 16, 17], simpel: 'Elke kleur krijgt een eigen PWM-pin, die 1000 keer per seconde aan en uit gaat.' },
        { titel: 'Eén functie voor een kleur', regels: [19, 20, 21, 22], simpel: 'set_color zet alle drie de kraantjes in één keer. Zo hoef je dat maar één keer te schrijven.' },
        { titel: 'Rood, groen, blauw, paars', regels: [24, 25, 26, 27, 28, 29, 30, 31, 32, 33], simpel: 'Vier kleuren na elkaar, elk een seconde. Daarna begint het opnieuw.' },
      ],
      vragen: [
        {
          vraag: 'Hoe maak je geel?',
          simpel: 'Rood en groen samen: set_color(1023, 1023, 0). Licht mengt anders dan verf.',
          verdieping: 'Additieve menging: R + G = geel, G + B = cyaan, R + B = magenta, R + G + B = wit.',
        },
        {
          vraag: 'Waarom is het paars meer roze?',
          simpel: 'Rood brandt bij 3,3 V veel feller dan blauw. In het mengsel wint rood dus.',
          verdieping: 'Blauw heeft een drempel van ± 3,1 V; bij 3,3 V blijft er weinig over voor de stroom. Wil je zuiverder paars, zet rood dan lager, bijvoorbeeld set_color(300, 0, 1023).',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'Pin en PWM uit machine, en time voor het wachten.' },
      { regels: [5], simpel: 'Rood zit op pin 27.', koppeling: ['esp32:IO27'] },
      { regels: [6], simpel: 'Groen zit op pin 26.', koppeling: ['esp32:IO26'] },
      { regels: [7], simpel: 'Blauw zit op pin 25.', koppeling: ['esp32:IO25'] },
      { regels: [10, 11, 12], simpel: 'Van elke pin een PWM-pin maken.', verdieping: 'Elk PWM-object krijgt een eigen kanaal; de drie lopen los van elkaar.' },
      { regels: [15, 16, 17], simpel: 'Alle drie 1000 keer per seconde aan en uit.' },
      {
        regels: [19, 20, 21, 22],
        simpel: 'Een eigen functie: geef drie getallen (rood, groen, blauw) en de LED krijgt die kleur.',
        verdieping: 'def maakt een functie. r, g en b zijn de parameters: de getallen die je bij het aanroepen meegeeft.',
      },
      { regels: [24], simpel: 'Alles hieronder blijft zich herhalen.' },
      { regels: [26], simpel: 'Alleen rood, helemaal aan.', koppeling: ['stroompad'] },
      { regels: [28], simpel: 'Alleen groen.' },
      { regels: [30], simpel: 'Alleen blauw.' },
      { regels: [32], simpel: 'Rood én blauw: paars.' },
      { regels: [27, 29, 31, 33], simpel: 'Elke kleur blijft een seconde staan.' },
    ],
  },

  gedrag: {
    soort: 'reeks',
    beelden: [
      { ms: 1000, pwm: { IO27: 1 } },
      { ms: 1000, pwm: { IO26: 1 } },
      { ms: 1000, pwm: { IO25: 1 } },
      { ms: 1000, pwm: { IO27: 1, IO25: 1 } },
    ],
  },

  verwachting: {
    simpel: 'De LED wordt rood, groen, blauw en paars, elke kleur een seconde, en dan opnieuw.',
    verdieping: 'Blauw is zwakker dan rood en groen: bij 3,3 V en 220 Ω loopt er door blauw maar ± 1 mA.',
  },

  probleemoplossing: [
    {
      symptoom: 'De kleuren kloppen niet (rood is groen, of andersom)',
      controleer: [
        'De langste poot zit niet in c28: draai de LED zo dat het pootje links van de langste in c27 zit.',
        'De draden zitten op de verkeerde pinnen: rood naar IO27, groen naar IO26, blauw naar IO25.',
      ],
    },
    {
      symptoom: 'De LED blijft helemaal uit',
      controleer: ['De zwarte draad van d28 naar de min-rail, of van de min-rail naar GND, ontbreekt.', 'De RGB-LED staat een rij te laag of te hoog: alle vier pootjes in rij c.'],
    },
    {
      symptoom: 'Eén kleur doet het niet',
      controleer: ['De weerstand van die kleur zit niet in dezelfde kolom als het pootje (27, 29 of 30).'],
    },
  ],

  uitdagingen: [
    { titel: 'Regenboog', opdracht: 'Laat de LED alle kleuren van de regenboog langsgaan: rood, oranje, geel, groen, blauw, paars.' },
    { titel: 'Kleurverloop', opdracht: 'Laat de LED langzaam van rood naar blauw overvloeien, met een for-lus zoals in les 2.2.' },
    { titel: 'Wit', opdracht: 'Probeer zo zuiver mogelijk wit te maken. Welke getallen heb je nodig, en waarom niet gewoon drie keer 1023?' },
  ],
}
