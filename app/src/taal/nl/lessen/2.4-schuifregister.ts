import type { Les } from '../../../model/types'

/**
 * Les 2.4 — Schuifregister 74HC595.
 * Bron: MicroPython-les 2.4 "Microchip - 74HC595", bedrading afgelezen van `_images/2.4_74hc595_bb.png`.
 */
export const schuifregister: Les = {
  id: '2.4-schuifregister',
  nummer: '2.4',
  titel: 'Lichtslinger met een 74HC595',
  hoofdstuk: 'licht',
  duurMinuten: 40,
  leerdoelen: [
    'Met 3 pinnen 8 LEDs aansturen via een schuifregister',
    'Hoe je een chip goed in het breadboard zet en van stroom voorziet',
    'Getallen als bits: elke bit is één LED',
  ],
  missie: {
    simpel:
      'Acht LEDs aansturen met maar drie draden vanaf de ESP32. Dat lukt met een chip die de standen één voor één binnenkrijgt en ze daarna allemaal tegelijk doorzet. Het resultaat: een lichtslinger die aan- en weer uitloopt.',
    verdieping:
      'De 74HC595 is een serieel-in/parallel-uit-schuifregister. De ESP32 schuift 8 bits in via DS (data) en SHcp (klok), en zet ze met STcp (latch) tegelijk op Q0–Q7.',
  },
  bronAfbeelding: '2.4_74hc595_bb.png',
  bordKolom: 13,

  onderdelen: [
    // Rails: beide plus-rails aan 3V3, beide min-rails aan GND.
    { id: 'v1', type: 'draad', kleur: 'zwart', van: 'boven-:12', naar: 'onder-:12' },
    { id: 'v2', type: 'draad', kleur: 'rood', van: 'boven+:13', naar: 'onder+:13' },
    { id: 'v3', type: 'draad', kleur: 'rood', van: 'onder+:12', naar: 'esp32:3V3' },
    { id: 'v4', type: 'draad', kleur: 'zwart', van: 'onder-:16', naar: 'esp32:GND' },

    // De chip, inkeping links: pin 1 (Q1) in f24, pin 16 (VCC) in e24.
    { id: 'ic1', type: 'chip', model: '74hc595', pin1: 'f24' },
    { id: 's1', type: 'draad', kleur: 'rood', van: 'a24', naar: 'boven+:24' },   // VCC
    { id: 's2', type: 'draad', kleur: 'rood', van: 'a30', naar: 'boven+:30' },   // MR
    { id: 's3', type: 'draad', kleur: 'zwart', van: 'a27', naar: 'boven-:27' },  // OE
    { id: 's4', type: 'draad', kleur: 'zwart', van: 'j31', naar: 'onder-:31' },  // GND

    // Stuurdraden naar de ESP32.
    { id: 'c1', type: 'draad', kleur: 'blauw', van: 'd26', naar: 'esp32:IO25' },  // DS
    { id: 'c2', type: 'draad', kleur: 'goud', van: 'c29', naar: 'esp32:IO26' },   // SHcp
    { id: 'c3', type: 'draad', kleur: 'paars', van: 'b28', naar: 'esp32:IO27' },  // STcp

    // Acht weerstanden over het middenkanaal en acht LEDs met de korte poot in de min-rail.
    { id: 'r1', type: 'weerstand', ohm: 220, pootjes: { a: 'd35', b: 'f35' } },
    { id: 'r2', type: 'weerstand', ohm: 220, pootjes: { a: 'd38', b: 'f38' } },
    { id: 'r3', type: 'weerstand', ohm: 220, pootjes: { a: 'd41', b: 'f41' } },
    { id: 'r4', type: 'weerstand', ohm: 220, pootjes: { a: 'd44', b: 'f44' } },
    { id: 'r5', type: 'weerstand', ohm: 220, pootjes: { a: 'd47', b: 'f47' } },
    { id: 'r6', type: 'weerstand', ohm: 220, pootjes: { a: 'd50', b: 'f50' } },
    { id: 'r7', type: 'weerstand', ohm: 220, pootjes: { a: 'd53', b: 'f53' } },
    { id: 'r8', type: 'weerstand', ohm: 220, pootjes: { a: 'd56', b: 'f56' } },
    { id: 'led1', type: 'led', kleur: 'rood', pootjes: { anode: 'a35', kathode: 'boven-:34' } },
    { id: 'led2', type: 'led', kleur: 'geel', pootjes: { anode: 'a38', kathode: 'boven-:37' } },
    { id: 'led3', type: 'led', kleur: 'groen', pootjes: { anode: 'a41', kathode: 'boven-:40' } },
    { id: 'led4', type: 'led', kleur: 'blauw', pootjes: { anode: 'a44', kathode: 'boven-:43' } },
    { id: 'led5', type: 'led', kleur: 'rood', pootjes: { anode: 'a47', kathode: 'boven-:46' } },
    { id: 'led6', type: 'led', kleur: 'geel', pootjes: { anode: 'a50', kathode: 'boven-:49' } },
    { id: 'led7', type: 'led', kleur: 'groen', pootjes: { anode: 'a53', kathode: 'boven-:52' } },
    { id: 'led8', type: 'led', kleur: 'blauw', pootjes: { anode: 'a56', kathode: 'boven-:55' } },

    // Uitgangen naar de weerstanden.
    { id: 'q0', type: 'draad', kleur: 'oranje', van: 'a25', naar: 'h35' },  // Q0
    { id: 'q1', type: 'draad', kleur: 'geel', van: 'j24', naar: 'j38' },  // Q1
    { id: 'q2', type: 'draad', kleur: 'cyaan', van: 'j25', naar: 'j41' },  // Q2
    { id: 'q3', type: 'draad', kleur: 'blauw', van: 'j26', naar: 'j44' },  // Q3
    { id: 'q4', type: 'draad', kleur: 'oranje', van: 'j27', naar: 'j47' },  // Q4
    { id: 'q5', type: 'draad', kleur: 'goud', van: 'j28', naar: 'j50' },  // Q5
    { id: 'q6', type: 'draad', kleur: 'groen', van: 'j29', naar: 'j53' },  // Q6
    { id: 'q7', type: 'draad', kleur: 'bruin', van: 'j30', naar: 'j56' },  // Q7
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
      simpel: 'Verbind de bovenste rails met de onderste (zwart met min, rood met plus). Dan rood van de plus-rail naar 3V3 en zwart van de min-rail naar GND.',
      verdieping: 'De chip krijgt zijn stroom van boven, de ESP32 zit onder. Zo heb je op beide plekken 3,3 V en GND bij de hand.',
    },
    {
      titel: 'Zet de chip over het middenkanaal',
      plaats: ['ic1'],
      simpel: 'Inkeping naar links, pootjes in kolom 24 tot en met 31, over het kanaal heen.',
      verdieping: 'Pin 1 zit linksonder naast de inkeping (f24); je telt tegen de klok in tot pin 16 linksboven (e24).',
      valkuil: 'Verkeerd om? Dan krijgt hij stroom op de verkeerde pinnen en wordt hij heet. Check de inkeping vóór je stroom aanzet.',
    },
    {
      titel: 'Voeding en stuurpinnen van de chip',
      plaats: ['s1', 's2', 's3', 's4'],
      simpel: 'Rood van a24 en a30 naar de plus-rail, zwart van a27 naar de min-rail, en zwart van j31 naar de onderste min-rail.',
      verdieping: 'VCC (16) en MR (10) aan 3,3 V: stroom, en "niet wissen". OE (13) en GND (8) aan GND: uitgangen aan.',
    },
    {
      titel: 'Drie stuurdraden naar de ESP32',
      plaats: ['c1', 'c2', 'c3'],
      simpel: 'Blauw van d26 naar IO25, goud van c29 naar IO26, paars van b28 naar IO27.',
      verdieping: 'DS (data) = IO25, SHcp (schuiven) = IO26, STcp (latch: doorzetten) = IO27. Precies zoals de code ze noemt: sdi, srclk en rclk.',
    },
    {
      titel: 'Acht weerstanden',
      plaats: ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8'],
      simpel: 'Elke 220 Ω van rij d naar rij f, over het kanaal, in kolom 35, 38, 41 … 56.',
      verdieping: 'Elke uitgang krijgt zijn eigen weerstand: zo krijgt elke LED zijn eigen veilige stroom.',
    },
    {
      titel: 'Acht LEDs',
      plaats: ['led1', 'led2', 'led3', 'led4', 'led5', 'led6', 'led7', 'led8'],
      simpel: 'Lange poot in rij a boven elke weerstand, korte poot in de bovenste min-rail, één kolom naar links.',
      valkuil: 'Korte poot in de plus-rail? Dan blijft die LED uit.',
    },
    {
      titel: 'Uitgangen naar de weerstanden',
      plaats: ['q0', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'],
      simpel: 'Q0 (a25) met een oranje draad naar h35. Daarna Q1 tot en met Q7 (j24 … j30) naar j38, j41 … j56.',
      verdieping: 'Q0 zit apart, bovenaan op pin 15. Q1–Q7 zijn de pinnen 1–7 aan de onderkant.',
    },
  ],

  code: {
    bestand: '2.4_microchip_74hc595.py',
    bron: `import machine
import time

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

num = 0

# Shift data into the 74HC595 to create a moving LED pattern
for i in range(16):
    if i < 8:
        num = (num << 1) + 1  # Shift left and set the least significant bit to 1
    elif i >= 8:
        num = (num & 0b01111111) << 1  # Mask the most significant bit and shift left
    hc595_shift(num)  # Shift the current value into the 74HC595
    print("{:0>8b}".format(num))  # Print the current value in binary format
    time.sleep_ms(200)  # Wait 200 milliseconds before shifting the next value
`,
    idee: {
      kort: {
        simpel:
          'Zie de chip als een treintje met 8 wagons, één per LED, dat langs een perron staat. De ESP32 heeft maar één deur om passagiers in te laten: "aan" of "uit". Dus stapt er telkens één in, en de hele trein schuift een wagon door om plaats te maken. Pas als alle 8 wagons gevuld zijn, klinkt het fluitsignaal, en iedereen stapt tegelijk uit op het perron. Dat perron, dat zijn de LEDs. Zo zie je nooit een half gevulde trein, alleen het eindresultaat. Dat herhaalt de ESP32 16 keer met steeds een andere bezetting, en zo ontstaat een lichtslinger.',
        verdieping:
          'Serieel in, parallel uit: met 3 pinnen bestuur je 8 uitgangen. DS is de data, SHcp de schuifklok, STcp de latch die het hele rijtje in één keer naar Q0–Q7 doorzet.',
      },
      stappen: [
        {
          titel: 'De deur, de schuifknop en het fluitsignaal',
          regels: [5, 6, 7],
          simpel: 'Drie pinnen, drie rollen: de deur waar de passagier instapt (data), de knop die de trein een wagon laat doorschuiven (schuifklok) en het fluitsignaal (latch).',
        },
        {
          titel: 'Eén trein vullen',
          regels: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
          simpel:
            'Deze functie heet hc595_shift en vult één trein. Eerst gaat het perron dicht: nog niemand stapt uit. Dan acht keer: zet een passagier bij de deur (aan of uit) en laat de trein één wagon doorschuiven. Wie het eerst instapte, zit na acht keer helemaal achterin. Zijn alle wagons vol, dan het fluitsignaal: iedereen stapt tegelijk uit en de LEDs tonen het nieuwe patroon.',
          verdieping:
            'De bits gaan van hoog (7) naar laag (0) erin: wat het eerst binnenkomt, wordt het verst doorgeschoven en eindigt op Q7. 1 & (dat >> bit) pakt precies één bit uit het getal.',
        },
        {
          titel: 'Het patroon: eerst erbij, dan eraf',
          regels: [26, 27, 28, 29, 30, 31, 32, 33],
          simpel:
            'Het getal num is de bezetting van de trein, in enen (aan) en nullen (uit): 00000001, 00000011, 00000111 … tot 11111111, een volle trein. Daarna lopen de wagons weer leeg: 11111110, 11111100 … tot 00000000. Zestien ritten in totaal.',
          verdieping: '(num << 1) + 1 schuift alle bits een plek op en zet er een 1 achter. (num & 0b01111111) << 1 gooit het hoogste bit weg en zet er een 0 achter.',
        },
        {
          titel: 'Laten zien, even wachten, volgende',
          regels: [34, 35, 36],
          simpel: 'Stuur de trein weg, schrijf de bezetting op in de uitvoer en wacht 0,2 seconde. Dan de volgende rit. Net als bij een flipboekje wordt een reeks stilstaande beelden zo een bewegend licht.',
        },
      ],
      vragen: [
        {
          vraag: 'Waarom gaan de LEDs één voor één aan, en niet allemaal in één keer?',
          simpel:
            'Er lopen twee dingen door elkaar. Het instappen gaat inderdaad één voor één, want er is maar één deur (één datadraad). Maar dat zie je niet: de passagiers blijven in de trein tot het fluitsignaal, en dan stappen ze alle 8 tegelijk uit. Het instappen duurt bovendien nog geen duizendste seconde. Het oplopende licht dat je wél ziet, is iets anders: dat is de dienstregeling van het programma. Het laat 16 ritten na elkaar rijden, met steeds één passagier meer of minder, omdat dat een mooi effect geeft. Wil je alle 8 tegelijk aan? Dan stuur je één volle trein: hc595_shift(0b11111111).',
          verdieping:
            'In de chip zitten twee registers: het schuifregister (gevuld via DS en SHcp) en het opslagregister dat aan de pootjes Q0–Q7 zit. STcp kopieert het eerste in één keer naar het tweede. Daarom flikkert er niets tijdens het schuiven.',
        },
        {
          vraag: 'Waarom een chip, en niet gewoon 8 pinnen van de ESP32?',
          simpel:
            'Dat kan ook, maar dan heb je 8 pinnen en 8 draden nodig. Met de chip zijn het er 3. En je kunt meer treinen achter elkaar koppelen: wie uit de laatste wagon schuift, stapt de volgende trein in. Zo stuur je 16 of 24 LEDs, nog steeds met dezelfde 3 draden.',
        },
      ],
    },
    annotaties: [
      { regels: [5, 6, 7], simpel: 'Drie pinnen worden uitgang: data, latch en schuifklok.', koppeling: ['esp32:IO25', 'esp32:IO27', 'esp32:IO26'] },
      { regels: [10], simpel: 'Een eigen functie: "stuur dit getal naar de chip".' },
      { regels: [12], simpel: 'Latch laag: de uitgangen blijven nog zoals ze waren.', koppeling: ['esp32:IO27'] },
      {
        regels: [14, 16],
        simpel: 'Loop de 8 bits langs, de hoogste eerst, en pak steeds één bit.',
        verdieping: '1 & (dat >> bit) schuift het getal naar rechts en houdt alleen het laatste bit over.',
      },
      { regels: [18, 20, 22], simpel: 'Zet de bit op DS en geef een puls op SHcp: alle bits schuiven één plek op.', koppeling: ['esp32:IO25', 'esp32:IO26'] },
      { regels: [24], simpel: 'Latch hoog: alle LEDs tegelijk naar het nieuwe patroon.', koppeling: ['esp32:IO27', 'stroompad'] },
      {
        regels: [29, 30, 31],
        simpel: 'De eerste 8 keer: steeds één LED erbij.',
        verdieping: '(num << 1) + 1 schuift alle bits één plek op en zet er een 1 achter: 1, 11, 111 …',
      },
      {
        regels: [32, 33],
        simpel: 'Daarna: steeds één LED eraf, aan dezelfde kant als waar ze aangingen.',
        verdieping: '(num & 0b01111111) << 1 gooit het hoogste bit weg en schuift op: er komt een 0 achteraan.',
      },
      { regels: [34, 35, 36], simpel: 'Stuur het getal naar de chip, toon het in Thonny en wacht 0,2 seconde.' },
    ],
    speelknoppen: [{ regel: 36, waarde: 200, label: 'Wachttijd (ms)', bereik: [20, 1000], stap: 10, gedrag: 'stapMs' }],
  },

  gedrag: { soort: 'patroon', chip: 'ic1', waarden: [1, 3, 7, 15, 31, 63, 127, 255, 254, 252, 248, 240, 224, 192, 128, 0], stapMs: 200 },

  verwachting: { simpel: 'De LEDs gaan één voor één aan, van links naar rechts, en daarna in dezelfde volgorde weer uit. Daarna stopt het programma.' },

  probleemoplossing: [
    {
      symptoom: 'Geen enkele LED gaat aan',
      controleer: ['Zit de inkeping links?', 'Zijn VCC (a24) en MR (a30) met de plus-rail verbonden, en OE (a27) met de min-rail?', 'Zijn de bovenste rails met de onderste verbonden?'],
    },
    {
      symptoom: 'De chip wordt warm',
      controleer: ['Haal meteen de USB-kabel eruit: de chip staat waarschijnlijk verkeerd om.'],
    },
    {
      symptoom: 'Eén LED blijft uit',
      controleer: ['Die LED zit verkeerd om (korte poot in de rail?).', 'De draad van zijn uitgang zit één gaatje naast de weerstand.'],
    },
    {
      symptoom: 'De LEDs gaan in een vreemde volgorde aan',
      controleer: ['SHcp en STcp zijn verwisseld: check de goud- en paarse draad.'],
    },
  ],

  uitdagingen: [
    { titel: 'Eigen patroon', opdracht: 'Laat alleen de eerste en de laatste LED branden: welk getal stuur je? (Tip: 0b10000001.)' },
    { titel: 'Looplicht', opdracht: 'Laat steeds één LED branden die van links naar rechts loopt.' },
    { titel: 'Voor altijd', opdracht: 'Zet de for-lus in een while True zodat de slinger blijft lopen.' },
  ],
}
