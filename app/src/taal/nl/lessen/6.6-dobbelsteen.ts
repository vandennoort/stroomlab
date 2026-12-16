import type { Les } from '../../../model/types'
import { cijferdisplay } from './2.5-cijferdisplay'

/** De cijfercodes uit de code: bit 0 = segment a. */
const SEGCODE = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f]

/**
 * Les 6.6 — Digitale dobbelsteen.
 * Bron: MicroPython-les 6.6 "Digital Dice", bedrading afgelezen van `_images/6.6_DICE_bb.png`. Dezelfde
 * chip en hetzelfde display als 2.5 (gecontroleerd: zelfde gaatjes), met andere draden naar de rails
 * en een knop in e18–f20. Het schakelschema (`circuit_6.6_electronic_dice.png`) zet de knop tussen 3,3 V
 * en IO13; de tekening en de tekst van de handleiding tussen GND en IO13, met de interne pull-up van
 * IO13. Dat laatste past bij de code (IRQ_FALLING), dus dat staat hier.
 */
export const dobbelsteen: Les = {
  id: '6.6-dobbelsteen',
  nummer: '6.6',
  titel: 'Digitale dobbelsteen',
  hoofdstuk: 'projecten',
  duurMinuten: 30,
  leerdoelen: [
    'Een interrupt: de knop roept zelf een functie aan',
    'Toevalsgetallen tussen 1 en 6',
    'Een eerdere schakeling uitbreiden',
  ],
  missie: {
    simpel:
      'Het cijferdisplay uit 2.5 wordt een dobbelsteen. De cijfers rollen razendsnel; druk op de knop en hij stopt op een getal van 1 tot 6. Nog een keer drukken en hij rolt weer.',
    verdieping:
      'De knop zit tussen IO13 en GND, zonder weerstand: de ESP32 houdt IO13 zelf hoog met een interne pull-up. Druk je, dan valt IO13 naar 0. Op dat moment (IRQ_FALLING) roept de ESP32 button_callback aan, die button_state omdraait.',
  },
  bronAfbeelding: '6.6_DICE_bb.png',
  bordKolom: 18,

  onderdelen: [
    { id: 'v1', type: 'draad', kleur: 'zwart', van: 'boven-:15', naar: 'onder-:15' },
    { id: 'v2', type: 'draad', kleur: 'rood', van: 'boven+:16', naar: 'onder+:16' },
    { id: 'v3', type: 'draad', kleur: 'zwart', van: 'onder-:17', naar: 'esp32:GND' },
    { id: 'v4', type: 'draad', kleur: 'rood', van: 'onder+:15', naar: 'esp32:3V3' },
    ...cijferdisplay.onderdelen.filter((o) => !['v1', 'v2', 'v3', 'v4'].includes(o.id)),
    { id: 'knop1', type: 'knop', pootjes: { a1: 'e18', a2: 'f18', b1: 'e20', b2: 'f20' } },
    { id: 'k1', type: 'draad', kleur: 'zwart', van: 'j18', naar: 'onder-:18' },
    { id: 'k2', type: 'draad', kleur: 'blauw', van: 'j20', naar: 'esp32:IO13' },
  ],
  signalen: [...cijferdisplay.signalen, { pin: 'IO13', richting: 'in', intern: 'op' }],

  bouwstappen: [
    {
      titel: 'Stroom op beide rails',
      plaats: ['v1', 'v2', 'v3', 'v4'],
      simpel: 'Zwart van de min-rail boven naar de min-rail onder (kolom 15), rood van plus naar plus (kolom 16). Dan zwart van de min-rail onder (kolom 17) naar GND, en rood van de plus-rail onder (kolom 15) naar 3V3.',
      verdieping: 'Bijna zoals in 2.5, alleen een kolom verschoven: in de tekening van 6.6 staan deze draden iets anders.',
    },
    ...cijferdisplay.bouwstappen.slice(1),
    {
      titel: 'De knop',
      plaats: ['knop1', 'k1', 'k2'],
      simpel: 'De knop over het middenkanaal, met zijn pootjes in kolom 18 en 20. Zwart van j18 naar de min-rail, blauw van j20 naar IO13.',
      verdieping: 'Geen weerstand nodig: IO13 heeft er binnenin een die hem naar 3,3 V trekt (pull-up). Indrukken maakt hem 0.',
      valkuil: 'De twee pootjes aan dezelfde kant van de knop zijn altijd verbonden. Staat hij een kwartslag gedraaid, dan is IO13 altijd 0.',
    },
  ],

  code: {
    bestand: '6.6_electronic_dice.py',
    bron: `import machine
import time
import random

# Define the segment code for a common anode 7-segment display
SEGCODE = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f]

# Initialize the pins for the 74HC595 shift register
sdi = machine.Pin(25, machine.Pin.OUT)  # DS
rclk = machine.Pin(27, machine.Pin.OUT)  # STcp
srclk = machine.Pin(26, machine.Pin.OUT)  # SHcp

button = machine.Pin(13, machine.Pin.IN) # Button pin

# Define the hc595_shift function to shift data into the 74HC595 shift register
def hc595_shift(dat):
    # Set the RCLK pin to low
    rclk.off()

    # Iterate through each bit (from 7 to 0)
    for bit in range(7, -1, -1):
        # Extract the current bit from the input data
        value = 1 & (dat >> bit)

        # Set the SRCLK pin to low
        srclk.off()

        # Set the value of the SDI pin
        sdi.value(value)

        # Clock the current bit into the shift register by setting the SRCLK pin to high
        srclk.on()

    # Latch the data into the storage register by setting the RCLK pin to high
    rclk.on()

# Initialize the random seed
random.seed(time.ticks_us())


num = 1
button_state = False

# Define the button callback function to toggle the button state
def button_callback(pin):
    global button_state
    button_state = not button_state

# Attach the button callback function to the falling edge of the button pin
button.irq(trigger=machine.Pin.IRQ_FALLING, handler=button_callback)

# Continuously display the current digit on the 7-segment display, scrolling if button is not pressed
while True:

    # Display the current digit on the 7-segment display
    hc595_shift(SEGCODE[num])

    # If the button is pressed and button state is True
    if button_state:
        pass

    # If the button is pressed again and button state is False, generate a new random digit
    if not button_state:
        num = random.randint(1, 6)
        time.sleep_ms(10) # Adjust this value to control the display refresh rate
`,
    idee: {
      kort: {
        simpel: 'De lus laat steeds een toevallig getal van 1 tot 6 zien, zo snel dat het lijkt te rollen. De knop zet het rollen stil of weer aan.',
        verdieping: 'De lus vraagt de knop niet zelf. Dat doet een interrupt: de ESP32 onderbreekt de lus op het moment dat IO13 van 1 naar 0 gaat, voert button_callback uit, en gaat verder waar hij was.',
      },
      stappen: [
        { titel: 'Zoals in 2.5', regels: [6, 9, 10, 11, 16], simpel: 'De cijfercodes, de drie stuurpinnen en de functie die een byte naar de chip schuift.' },
        { titel: 'De knop', regels: [13, 42, 45, 46, 47, 50], simpel: 'IO13 is een ingang. Bij elke druk draait button_state om: van rollen naar stil, of terug.' },
        { titel: 'Rollen', regels: [53, 56, 63, 64, 65], simpel: 'Laat het getal zien. Rollen we? Kies dan een nieuw getal en wacht 10 ms.' },
      ],
      vragen: [
        {
          vraag: 'Waarom rolt hij meteen bij de start?',
          simpel: 'button_state begint als False, en "if not button_state" is dan waar. Pas na de eerste druk staat hij stil.',
        },
        {
          vraag: 'Waarom staat er "pass" bij regel 60?',
          simpel: 'Daar gebeurt niets: het getal blijft gewoon staan. pass is Python voor "niets doen".',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2, 3], simpel: 'machine, tijd en toeval laden.' },
      { regels: [6], simpel: 'Welke segmenten aan moeten voor 0 tot en met 9, net als in 2.5.' },
      { regels: [9], simpel: 'DS: de databit.', koppeling: ['esp32:IO25'] },
      { regels: [10], simpel: 'STcp: zet het resultaat op de uitgangen.', koppeling: ['esp32:IO27'] },
      { regels: [11], simpel: 'SHcp: schuif één plekje op.', koppeling: ['esp32:IO26'] },
      { regels: [13], simpel: 'IO13 wordt een ingang voor de knop.', koppeling: ['esp32:IO13'], verdieping: 'Zonder Pin.PULL_UP: op dit uitbreidingsbord heeft IO13 de weerstand al.' },
      { regels: [16, 18, 21, 23, 26, 29, 32, 35], simpel: 'Schuif acht bits één voor één de chip in, en zet ze dan in één keer op de uitgangen.' },
      { regels: [38], simpel: 'Zet de toevalsgenerator op een startpunt dat elke keer anders is.' },
      { regels: [41], simpel: 'Begin met het getal 1.' },
      { regels: [42], simpel: 'Begin met rollen.' },
      { regels: [45, 46, 47], simpel: 'Wat er gebeurt als je drukt: button_state draait om.' },
      { regels: [50], simpel: 'Koppel die functie aan het moment dat IO13 van 1 naar 0 valt: als je de knop indrukt.' },
      { regels: [53], simpel: 'Steeds opnieuw.' },
      { regels: [56], simpel: 'Laat het getal zien.', koppeling: ['stroompad'] },
      { regels: [59, 60], simpel: 'Staat hij stil? Dan niets doen.' },
      { regels: [63, 64], simpel: 'Rollen we? Kies een nieuw getal van 1 tot en met 6.' },
      { regels: [65], simpel: 'Wacht 10 ms.' },
    ],
  },

  gedrag: {
    soort: 'programma',
    tikMs: 60,
    start: { getal: 1, stil: 0, knop: 1 },
    stap(m, g) {
      // De interrupt: van 1 naar 0 op IO13 (indrukken) draait button_state om.
      const knop = m.digitaal('IO13')
      if (g.knop === 1 && knop === 0) g.stil = g.stil ? 0 : 1
      g.knop = knop
      // Eerst het getal laten zien, dan (als hij rolt) een nieuw kiezen.
      const getoond = g.getal
      if (!g.stil) g.getal = 1 + Math.floor(Math.random() * 6)
      return { chips: { ic1: SEGCODE[getoond] } }
    },
  },

  verwachting: {
    simpel: 'Het display rolt door de getallen 1 tot en met 6. Druk op de knop: hij stopt op één getal. Druk nog eens: hij rolt weer.',
    verdieping: 'Een knop stuitert een beetje: soms telt één druk als twee en lijkt er niets te gebeuren. Druk dan nog eens.',
  },

  probleemoplossing: [
    {
      symptoom: 'De knop doet niets',
      controleer: [
        'De blauwe draad zit niet op IO13, of de zwarte niet op de min-rail.',
        'De knop staat een kwartslag gedraaid.',
      ],
    },
    {
      symptoom: 'Het display doet raar',
      controleer: ['Zie 2.5: controleer de inkeping van de chip en de acht segmentdraden.'],
    },
  ],

  uitdagingen: [
    { titel: 'Uitrollen', opdracht: 'Laat de dobbelsteen na de druk nog even langzamer doorrollen voordat hij stopt.' },
    { titel: 'Twee dobbelstenen', opdracht: 'Print ook een tweede worp in de Shell en tel ze op.' },
  ],
}
