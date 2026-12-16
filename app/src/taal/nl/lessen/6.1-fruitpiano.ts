import { FRUIT_NOTEN } from '../../../hardware/modules'
import type { Esp32Pin } from '../../../hardware/esp32'
import type { Les } from '../../../model/types'
import { melodie } from './3.2-melodie'

/** De aanraakpinnen en hun noten, in de volgorde van de code (regel 5 en 6). */
const AANRAAK: Esp32Pin[] = ['IO4', 'IO15', 'IO13', 'IO12', 'IO14', 'IO27', 'IO33', 'IO32']
const NOTEN = [262, 294, 330, 349, 392, 440, 494, 523]
const KLEUR_NAAM = ['citroen', 'appel', 'sinaasappel', 'kiwi', 'druif', 'banaan', 'pruim', 'peer']

/**
 * Les 6.1 — Fruitpiano.
 * Bron: MicroPython-les 6.1 "Fruit Piano", gecontroleerd met `circuit_6.1_fruit_piano.png`.
 * In de tekening (`6.1_fruit_piano_bb.png`) steekt een losse ESP32 in het breadboard. Hier zit hij, zoals
 * in alle andere lessen, op het uitbreidingsbord. Elektrisch is het hetzelfde: de zoemerkring van 3.2,
 * alleen aan IO25, en acht draden van de aanraakpinnen naar het fruit.
 */
export const fruitpiano: Les = {
  id: '6.1-fruitpiano',
  nummer: '6.1',
  titel: 'Fruitpiano',
  hoofdstuk: 'projecten',
  duurMinuten: 35,
  leerdoelen: [
    'Aanraakpinnen: de ESP32 voelt zelf of je iets aanraakt',
    'Een lijst doorlopen met enumerate: pin en noot horen bij elkaar',
    'Een drempelwaarde kiezen voor een meting',
  ],
  missie: {
    simpel:
      'Maak een piano van fruit. Acht stukken fruit hangen elk aan een draad. Raak er een aan en de zoemer speelt een noot: van do tot de hoge do.',
    verdieping:
      'Tien pinnen van de ESP32 kunnen aanraking voelen. De chip meet hoeveel lading de pin kan vasthouden. Je lichaam houdt ook lading vast: raak je het fruit aan, dan zakt de meting van TouchPad.read() flink. Onder de 200 speelt de code de noot die bij die pin hoort.',
  },
  bronAfbeelding: '6.1_fruit_piano_bb.png',
  bordKolom: melodie.bordKolom,

  onderdelen: [
    // De zoemerkring van 3.2 (passieve zoemer), maar de stuurdraad naar IO25.
    ...melodie.onderdelen.map((o) => (o.id === 'd2' && o.type === 'draad' ? { ...o, naar: 'esp32:IO25' as const } : o)),
    { id: 'fruit1', type: 'module', model: 'fruit' },
    ...AANRAAK.map((pin, i) => ({ id: `f${i + 1}`, type: 'draad' as const, kleur: 'groen' as const, van: `esp32:${pin}` as const, naar: `mod:fruit:${FRUIT_NOTEN[i]}` as const })),
  ],
  signalen: [{ pin: 'IO25', richting: 'uit' }, ...AANRAAK.map((pin) => ({ pin, richting: 'in' as const }))],

  bouwstappen: [
    ...melodie.bouwstappen.map((s) =>
      s.plaats.includes('d2')
        ? { ...s, simpel: 'Blauwe draad van j20 naar IO25.', verdieping: 'Zoals in de code: PWM(Pin(25)). Heb je 3.2 nog staan? Verplaats dan alleen deze draad van IO14 naar IO25: IO14 heb je straks nodig voor het fruit.' }
        : s,
    ),
    {
      titel: 'Het fruit',
      plaats: ['fruit1', ...AANRAAK.map((_, i) => `f${i + 1}`)],
      simpel: `Leg acht stukken fruit klaar. Steek in elk stuk het ene eind van een draad. Het andere eind gaat naar een pin: ${AANRAAK.map((p, i) => `${FRUIT_NOTEN[i]} naar ${p}`).join(', ')}.`,
      verdieping: 'Elke vrucht met veel sap werkt: appel, banaan, sinaasappel, maar ook een augurk. Het fruit hoeft geen stroom te geleiden zoals een draad. Het werkt als een groot aanraakvlak aan de pin.',
      valkuil: 'Laat de stukken fruit elkaar niet raken. Dan voelen twee pinnen dezelfde hand, en hoor je de verkeerde noot.',
    },
  ],

  code: {
    bestand: '6.1_fruit_piano.py',
    bron: `from machine import Pin, PWM, TouchPad
import time

# Define the touch pins and their corresponding notes
touch_pins = [4, 15, 13, 12, 14, 27, 33, 32]  # Use valid touch-capable pins
notes = [262, 294, 330, 349, 392, 440, 494, 523]

# Initialize the touch sensors
touch_sensors = [TouchPad(Pin(pin)) for pin in touch_pins]

# Initialize the buzzer
buzzer = PWM(Pin(25), duty=0)

# Function to play a tone
def play_tone(frequency, duration):
    buzzer.freq(frequency)
    buzzer.duty(512)
    time.sleep_ms(duration)
    buzzer.duty(0)

touch_threshold = 200

# Main loop to check for touch inputs and play the corresponding note
while True:
    for i, touch_sensor in enumerate(touch_sensors):
        value = touch_sensor.read()
        print(i,value)
        if value < touch_threshold:
            play_tone(notes[i], 100)
            time.sleep_ms(50)
        time.sleep(0.01)
`,
    idee: {
      kort: {
        simpel: 'De code kijkt steeds alle acht stukken fruit langs. Raakt iemand er een aan? Dan speelt de zoemer de noot die bij dat stuk hoort.',
        verdieping: 'TouchPad(Pin(4)).read() geeft een getal: zonder aanraking een paar honderd, met een vinger erop veel minder. Elke ronde leest de lus de acht pinnen één voor één, en speelt 100 ms een noot als de meting onder touch_threshold (200) zakt.',
      },
      stappen: [
        { titel: 'Twee lijsten die bij elkaar horen', regels: [5, 6], simpel: 'Acht pinnen en acht noten. De eerste pin hoort bij de eerste noot, enzovoort.' },
        { titel: 'Klaarzetten', regels: [9, 12], simpel: 'Van elke pin een aanraaksensor maken, en de zoemer aan IO25.' },
        { titel: 'Langs alle fruit', regels: [24, 25, 26, 27, 28, 29], simpel: 'Steeds opnieuw: lees elk stuk fruit. Zakt de meting onder 200? Speel de noot.' },
      ],
      vragen: [
        {
          vraag: 'Waarom niet IO0 en IO2? Die kunnen ook aanraking voelen.',
          simpel: 'Die twee gebruikt de ESP32 bij het opstarten en het laden van code. Hangt daar een stuk fruit aan, dan kan het opstarten mislukken.',
        },
        {
          vraag: 'Wat doet enumerate?',
          simpel: 'Hij geeft bij elke sensor ook het nummer: 0, 1, 2... Met dat nummer pakt de code de goede noot uit de lijst notes.',
        },
        {
          vraag: 'Waarom 200?',
          simpel: 'Dat is de drempel: daaronder telt het als aanraking. Bij jou kan een ander getal beter werken. Kijk in de uitvoer wat het fruit meet met en zonder vinger.',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'Pinnen, PWM, aanraaksensoren en tijd laden.' },
      { regels: [5], simpel: 'De acht pinnen waar het fruit aan hangt.', koppeling: AANRAAK.map((p) => `esp32:${p}` as const) },
      { regels: [6], simpel: 'De noten in Hz: C4 (262) tot C5 (523), een hele toonladder.' },
      { regels: [9], simpel: 'Maak van elke pin een aanraaksensor.' },
      { regels: [12], simpel: 'De zoemer aan IO25, eerst stil (duty 0).', koppeling: ['esp32:IO25'] },
      { regels: [15, 16, 17, 18, 19], simpel: 'Een functie voor één noot: toonhoogte kiezen, aan, even wachten, uit. Net als tone() in 3.2.' },
      { regels: [21], simpel: 'Onder dit getal telt het als aanraking.' },
      { regels: [24], simpel: 'Steeds opnieuw.' },
      { regels: [25], simpel: 'Langs alle acht stukken fruit, met hun nummer i.' },
      { regels: [26, 27], simpel: 'Lees het stuk fruit en print nummer en meting.' },
      { regels: [28, 29, 30], simpel: 'Aangeraakt? Speel 100 ms de noot, en wacht dan nog 50 ms.', koppeling: ['stroompad'] },
      { regels: [31], simpel: 'Wacht 10 ms voor het volgende stuk fruit.' },
    ],
  },

  gedrag: {
    soort: 'programma',
    tikMs: 50,
    start: { teller: -1, noot: -1, totMs: -1 },
    stap(m, g, ms) {
      // Een tik op een stuk fruit in het paneel is een korte aanraking: één noot van 150 ms (100 + 50 ms wachten).
      const teller = m.waarde('fruit1.toetsTeller')
      if (g.teller < 0) g.teller = teller
      if (teller !== g.teller) {
        g.teller = teller
        const i = m.waarde('fruit1.toets')
        if (i >= 0 && m.verbonden(AANRAAK[i], `fruit1.${FRUIT_NOTEN[i]}`)) {
          g.noot = i
          g.totMs = ms + 150
        }
      }
      const speelt = ms < g.totMs
      // Zonder aanraking meet een pin een paar honderd, met een vinger erop veel minder.
      const print = AANRAAK.map((_, i) => `${i} ${speelt && i === g.noot ? 80 : 450}`)
      return speelt ? { pwm: { IO25: 0.5 }, toon: NOTEN[g.noot], print } : { print }
    },
  },

  verwachting: {
    simpel: 'Raak een stuk fruit aan (in de app: tik op een noot in het paneel) en de zoemer speelt die noot. Van de citroen (C4) tot de peer (C5): een hele toonladder.',
    verdieping: 'In de uitvoer zie je steeds acht regels: het nummer van het fruit en wat het meet. Zonder aanraking een paar honderd, met je vinger erop onder de 200.',
  },

  probleemoplossing: [
    {
      symptoom: 'Er komt geen geluid',
      controleer: [
        'De passieve zoemer zit erin (groen printje aan de achterkant).',
        'De stuurdraad zit aan IO25, niet meer aan IO14.',
        'De transistor zit andersom: de platte kant hoort naar je toe.',
      ],
    },
    {
      symptoom: 'Een noot speelt vanzelf, of nooit',
      controleer: [
        'Kijk in de uitvoer wat dat stuk fruit meet. Ligt het zonder aanraking al onder 200? Verlaag dan touch_threshold, bijvoorbeeld naar 100.',
        'Twee stukken fruit raken elkaar.',
        `De draad zit los. Volgorde: ${KLEUR_NAAM.map((n, i) => `${n} (${FRUIT_NOTEN[i]})`).join(', ')}.`,
      ],
    },
  ],

  uitdagingen: [
    { titel: 'Langer spelen', opdracht: 'Laat elke noot 300 ms klinken in plaats van 100.' },
    { titel: 'Eigen melodie', opdracht: 'Speel "Vader Jacob" op het fruit. Welke noten heb je nodig?' },
  ],
}
