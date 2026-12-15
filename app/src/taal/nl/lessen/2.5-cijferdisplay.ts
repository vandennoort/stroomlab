import type { Les } from '../../../model/types'

/**
 * Les 2.5 — Cijferdisplay.
 * Bron: MicroPython-les 2.5 "Number Display", bedrading afgelezen van `_images/2.5_segment_bb.png`.
 * De chip staat op dezelfde plek als in les 2.4; Q0–Q7 gaan naar de segmenten a–g en dp.
 */
export const cijferdisplay: Les = {
  id: '2.5-cijferdisplay',
  nummer: '2.5',
  titel: 'Cijferdisplay',
  hoofdstuk: 'licht',
  duurMinuten: 40,
  leerdoelen: [
    'Een 7-segmentdisplay: acht LEDs in de vorm van een cijfer',
    'Een cijfer als bitpatroon: welk segment aan, welk uit',
    'De 74HC595 uit les 2.4 opnieuw gebruiken voor iets anders',
  ],
  missie: {
    simpel:
      'Je maakt een display dat van 0 tot 9 telt, zoals op een wekker. Elk streepje van het cijfer is een eigen LED. De chip uit les 2.4 zet ze voor je aan en uit.',
    verdieping:
      'Een 7-segmentdisplay met gemeenschappelijke kathode: segmenten a–g en de punt (dp) zijn LEDs die één min-pin delen. De 74HC595 zet een byte op Q0–Q7, en elke bit hoort bij één segment (Q0 = a … Q7 = dp).',
  },
  bronAfbeelding: '2.5_segment_bb.png',
  bordKolom: 18,

  onderdelen: [
    // Rails: boven en onder met elkaar verbonden, plus aan 3V3 en min aan GND.
    { id: 'v1', type: 'draad', kleur: 'zwart', van: 'boven-:16', naar: 'onder-:16' },
    { id: 'v2', type: 'draad', kleur: 'rood', van: 'boven+:17', naar: 'onder+:17' },
    { id: 'v3', type: 'draad', kleur: 'zwart', van: 'onder-:18', naar: 'esp32:GND' },
    { id: 'v4', type: 'draad', kleur: 'rood', van: 'onder+:15', naar: 'esp32:3V3' },

    // De chip, inkeping links: pin 1 (Q1) in f24, pin 16 (VCC) in e24. Zelfde plek als in les 2.4.
    { id: 'ic1', type: 'chip', model: '74hc595', pin1: 'f24' },
    { id: 's1', type: 'draad', kleur: 'rood', van: 'a24', naar: 'boven+:24' },   // VCC
    { id: 's2', type: 'draad', kleur: 'zwart', van: 'a27', naar: 'boven-:27' },  // OE
    { id: 's3', type: 'draad', kleur: 'rood', van: 'a30', naar: 'boven+:30' },   // MR
    { id: 's4', type: 'draad', kleur: 'zwart', van: 'g31', naar: 'boven-:33' },  // GND

    // Stuurdraden naar de ESP32.
    { id: 'c1', type: 'draad', kleur: 'blauw', van: 'd26', naar: 'esp32:IO25' },  // DS
    { id: 'c2', type: 'draad', kleur: 'paars', van: 'c29', naar: 'esp32:IO26' },  // SHcp
    { id: 'c3', type: 'draad', kleur: 'goud', van: 'b28', naar: 'esp32:IO27' },   // STcp

    // Het display over het kanaal: onder e, d, com, c, dp (h37–h41), boven g, f, com, a, b (d37–d41).
    { id: 'seg1', type: 'cijfer', pin1: 'h37' },
    // Eén weerstand in de gemeenschappelijke min, naar de bovenste min-rail.
    { id: 'r1', type: 'weerstand', ohm: 220, pootjes: { a: 'boven-:39', b: 'a39' } },

    // Uitgangen naar de segmenten.
    { id: 'qa', type: 'draad', kleur: 'cyaan', van: 'a25', naar: 'a40' },   // Q0 → a
    { id: 'qb', type: 'draad', kleur: 'bruin', van: 'j24', naar: 'a41' },   // Q1 → b
    { id: 'qc', type: 'draad', kleur: 'groen', van: 'j25', naar: 'j40' },   // Q2 → c
    { id: 'qd', type: 'draad', kleur: 'blauw', van: 'j26', naar: 'j38' },   // Q3 → d
    { id: 'qe', type: 'draad', kleur: 'oranje', van: 'j27', naar: 'j37' },  // Q4 → e
    { id: 'qf', type: 'draad', kleur: 'geel', van: 'i28', naar: 'b38' },    // Q5 → f
    { id: 'qg', type: 'draad', kleur: 'paars', van: 'h29', naar: 'a37' },   // Q6 → g
    { id: 'qp', type: 'draad', kleur: 'wit', van: 'j30', naar: 'j41' },     // Q7 → dp
  ],
  signalen: [
    { pin: 'IO25', richting: 'uit' },
    { pin: 'IO26', richting: 'uit' },
    { pin: 'IO27', richting: 'uit' },
  ],

  bouwstappen: [
    {
      titel: 'Stroom op beide rails',
      plaats: ['v1', 'v2', 'v3', 'v4'],
      simpel: 'Verbind de rails boven met die onder: zwart van min naar min (kolom 16), rood van plus naar plus (kolom 17). Dan zwart van de min-rail onder naar GND, en rood van de plus-rail onder naar 3V3.',
      verdieping: 'Chip en display krijgen hun stroom van de bovenste rails; de ESP32 zit onder. Zo heb je 3,3 V en GND op beide plekken.',
    },
    {
      titel: 'Zet de chip over het middenkanaal',
      plaats: ['ic1'],
      simpel: 'Inkeping naar links, pootjes in kolom 24 tot en met 31. Dezelfde plek als in les 2.4.',
      verdieping: 'Pin 1 zit linksonder naast de inkeping (f24); pin 16 linksboven (e24).',
      valkuil: 'Verkeerd om? Dan krijgt hij stroom op de verkeerde pinnen en wordt hij heet. Check de inkeping vóór je stroom aanzet.',
    },
    {
      titel: 'Voeding en stuurpinnen van de chip',
      plaats: ['s1', 's2', 's3', 's4'],
      simpel: 'Rood van a24 en a30 naar de plus-rail boven, zwart van a27 naar de min-rail boven. En een zwarte draad van g31 omhoog naar de min-rail boven, kolom 33.',
      verdieping: 'VCC (16) en MR (10) aan 3,3 V, OE (13) en GND (8) aan GND. Anders dan in 2.4 gaat GND van de chip naar de bovenste rail.',
    },
    {
      titel: 'Drie stuurdraden naar de ESP32',
      plaats: ['c1', 'c2', 'c3'],
      simpel: 'Blauw van d26 naar IO25, paars van c29 naar IO26, goud van b28 naar IO27.',
      verdieping: 'DS = IO25, SHcp = IO26, STcp = IO27: precies zoals in les 2.4.',
    },
    {
      titel: 'Zet het display over het middenkanaal',
      plaats: ['seg1'],
      simpel: 'De punt rechtsonder. Onderste pootjes in h37 tot en met h41, bovenste in d37 tot en met d41.',
      verdieping: 'Onder van links naar rechts: e, d, com, c, dp. Boven: g, f, com, a, b. De twee com-pinnen in het midden zijn binnenin verbonden.',
      valkuil: 'Ondersteboven? Dan zit de punt linksboven en kloppen de segmenten niet meer met de draden.',
    },
    {
      titel: 'Weerstand naar de min',
      plaats: ['r1'],
      simpel: '220 Ω van de min-rail boven (kolom 39) naar a39, boven de middelste pin van het display.',
      verdieping: 'Eén weerstand voor alle segmenten, in de gemeenschappelijke kathode. Hoe meer segmenten aan, hoe meer stroom ze moeten delen: een 8 is iets zwakker dan een 1.',
    },
    {
      titel: 'De bovenste segmenten: a, b, f en g',
      plaats: ['qa', 'qb', 'qf', 'qg'],
      simpel: 'Cyaan van a25 naar a40 (a), bruin van j24 naar a41 (b), geel van i28 naar b38 (f), paars van h29 naar a37 (g).',
      verdieping: 'Q0 (pin 15) zit als enige uitgang aan de bovenkant van de chip. Q1, Q5 en Q6 zitten onder en gaan met een lange draad naar boven.',
    },
    {
      titel: 'De onderste segmenten: c, d, e en dp',
      plaats: ['qc', 'qd', 'qe', 'qp'],
      simpel: 'Groen van j25 naar j40 (c), blauw van j26 naar j38 (d), oranje van j27 naar j37 (e), wit van j30 naar j41 (dp).',
    },
  ],

  code: {
    bestand: '2.5_number_display.py',
    bron: `import machine
import time

# Define the segment code for a common anode 7-segment display
SEGCODE = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f]

# Initialize the pins for the 74HC595 shift register
sdi = machine.Pin(25, machine.Pin.OUT)  # DS
rclk = machine.Pin(27, machine.Pin.OUT)  # STcp
srclk = machine.Pin(26, machine.Pin.OUT)  # SHcp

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

# Continuously loop through the numbers 0 to 9 and display them on the 7-segment display
while True:
    for num in range(10):
        hc595_shift(SEGCODE[num])  # Shift the segment code for the current number into the 74HC595
        time.sleep_ms(500)  # Wait 500 milliseconds before displaying the next number
`,
    idee: {
      kort: {
        simpel:
          'Elk cijfer is een rijtje van acht lampjes: aan of uit. Een 1 is "alleen de twee rechter streepjes", een 8 is "alles behalve de punt". De code heeft voor elk cijfer zo\'n rijtje klaarliggen, als een stempel. Met de trein uit les 2.4 stuurt hij het rijtje naar het display, en een halve seconde later het volgende cijfer.',
        verdieping:
          'SEGCODE bevat per cijfer een byte: bit 0 = segment a … bit 6 = g, bit 7 = dp. hc595_shift schuift de byte de 74HC595 in en zet hem met de latch op Q0–Q7.',
      },
      stappen: [
        { titel: 'Tien stempels', regels: [5], simpel: 'Voor elk cijfer van 0 tot 9 een getal dat zegt welke streepjes aan moeten.' },
        { titel: 'De drie stuurpinnen', regels: [8, 9, 10], simpel: 'Data, schuiven en het fluitsignaal: dezelfde drie als in les 2.4.' },
        { titel: 'Eén trein vullen', regels: [13, 15, 18, 20, 23, 26, 29, 32], simpel: 'Precies de functie uit les 2.4: acht passagiers instappen, dan het fluitsignaal.' },
        { titel: 'Tellen van 0 tot 9', regels: [35, 36, 37, 38], simpel: 'Pak het stempel van het volgende cijfer, stuur het naar het display, wacht een halve seconde.' },
      ],
      vragen: [
        {
          vraag: 'Waarom is een 2 gelijk aan 0x5b?',
          simpel: 'Voor een 2 moeten a, b, d, e en g aan. Schrijf je per segment een 1 of 0 op, van dp naar a, dan krijg je 01011011. Dat is 0x5b.',
          verdieping: '0x5b = 0b01011011: bits 0 (a), 1 (b), 3 (d), 4 (e) en 6 (g) zijn 1.',
        },
        {
          vraag: 'Er staat "common anode" in de code. Klopt dat?',
          simpel: 'Nee, dat is een foutje in het commentaar van de handleiding. Ons display heeft een gemeenschappelijke min (kathode): een 1 betekent "segment aan".',
          verdieping: 'Bij een gemeenschappelijke anode zou een 0 het segment aanzetten, en zou de com-pin aan 3,3 V moeten. Hier gaat com via de weerstand naar GND.',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'De modules voor pinnen en tijd laden.' },
      {
        regels: [5],
        simpel: 'Per cijfer welke segmenten aan moeten, als getal. 0x3f is een 0, 0x06 een 1, enzovoort.',
        verdieping: 'Hexadecimale getallen. 0x3f = 0b00111111: segment a tot en met f aan, g en dp uit.',
      },
      { regels: [8], simpel: 'Pin 25 is de data (DS).', koppeling: ['esp32:IO25'] },
      { regels: [9], simpel: 'Pin 27 is het fluitsignaal (STcp, de latch).', koppeling: ['esp32:IO27'] },
      { regels: [10], simpel: 'Pin 26 is de schuifklok (SHcp).', koppeling: ['esp32:IO26'] },
      { regels: [13], simpel: 'De functie die één byte naar de chip stuurt, zoals in les 2.4.' },
      { regels: [15], simpel: 'Perron dicht: de LEDs veranderen nog niet.' },
      { regels: [18, 20], simpel: 'Acht keer, van bit 7 naar bit 0: pak één bit uit het getal.', verdieping: '1 & (dat >> bit) schuift het gewenste bit naar rechts en houdt alleen dat ene bit over.' },
      { regels: [23, 26, 29], simpel: 'Zet de bit klaar en schuif de trein één wagon door.' },
      { regels: [32], simpel: 'Fluitsignaal: alle acht tegelijk naar het display.', koppeling: ['stroompad'] },
      { regels: [35, 36], simpel: 'Eindeloos: tel van 0 tot en met 9.' },
      { regels: [37], simpel: 'Stuur het stempel van dit cijfer naar het display.' },
      { regels: [38], simpel: 'Wacht een halve seconde (500 milliseconden).' },
    ],
    speelknoppen: [{ regel: 38, waarde: 500, label: 'Tijd per cijfer (ms)', bereik: [100, 2000], stap: 50, gedrag: 'stapMs' }],
  },

  gedrag: { soort: 'patroon', chip: 'ic1', waarden: [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f], stapMs: 500 },

  verwachting: {
    simpel: 'Het display telt van 0 tot 9, elk cijfer een halve seconde, en begint dan opnieuw bij 0.',
  },

  probleemoplossing: [
    {
      symptoom: 'Het display blijft helemaal donker',
      controleer: [
        'De weerstand van de min-rail naar a39 ontbreekt, of zit niet in kolom 39.',
        'De chip krijgt geen stroom: kijk de rode draden (a24, a30) en de zwarte (a27, g31) na.',
        'De rails boven zijn niet met die onder verbonden (kolom 16 en 17).',
      ],
    },
    {
      symptoom: 'Er verschijnen rare tekens in plaats van cijfers',
      controleer: [
        'Twee draden naar de segmenten zijn verwisseld: vergelijk met de laatste twee bouwstappen.',
        'Het display zit ondersteboven: de punt hoort rechtsonder.',
      ],
    },
    {
      symptoom: 'Eén streepje doet nooit mee',
      controleer: ['De draad naar dat segment zit één kolom naast het pootje.'],
    },
  ],

  uitdagingen: [
    { titel: 'Aftellen', opdracht: 'Laat het display aftellen van 9 naar 0, en dan de punt laten knipperen.' },
    { titel: 'Letters', opdracht: 'Maak de letters A, b, C, d, E en F. Welke getallen horen daarbij?' },
    { titel: 'Rondje', opdracht: 'Laat één streepje rondlopen langs de buitenkant: a, b, c, d, e, f.' },
  ],
}
