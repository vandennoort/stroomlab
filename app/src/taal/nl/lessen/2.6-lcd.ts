import type { Les } from '../../../model/types'

/**
 * Les 2.6 — Letters op een scherm.
 * Bron: MicroPython-les 2.6 "Display Characters", bedrading afgelezen van `_images/2.6_i2clcd1602_bb.png`:
 * GND → GND, VCC → 5V, SDA → IO21, SCL → IO22. Geen breadboard: de vier draden gaan direct naar de ESP32.
 * De bibliotheek lcd1602.py moet op de ESP32 staan (handleiding 1.4).
 */
export const lcd: Les = {
  id: '2.6-lcd',
  nummer: '2.6',
  titel: 'Letters op een scherm',
  hoofdstuk: 'licht',
  duurMinuten: 25,
  leerdoelen: [
    'Een LCD-scherm aansluiten met maar vier draden (I2C)',
    'Een bibliotheek gebruiken: code die iemand anders al schreef',
    'Tekst op twee regels zetten en het scherm weer leegmaken',
  ],
  missie: {
    simpel:
      'Tot nu toe kon de ESP32 alleen lampjes aan en uit zetten. Nu laat je hem echte woorden laten zien, op een schermpje met twee regels van zestien tekens.',
    verdieping:
      'Een LCD1602 met I2C-adapter op de achterkant. In plaats van zestien draden zijn er nog maar vier nodig: voeding, GND en twee signaallijnen (SDA voor data, SCL voor de klok). De bibliotheek lcd1602.py regelt het gesprek met het scherm.',
  },
  bronAfbeelding: '2.6_i2clcd1602_bb.png',

  onderdelen: [
    { id: 'lcd1', type: 'module', model: 'lcd1602' },
    { id: 'd1', type: 'draad', kleur: 'zwart', van: 'mod:lcd1602:GND', naar: 'esp32:GND' },
    { id: 'd2', type: 'draad', kleur: 'rood', van: 'mod:lcd1602:VCC', naar: 'esp32:5V' },
    { id: 'd3', type: 'draad', kleur: 'geel', van: 'mod:lcd1602:SDA', naar: 'esp32:IO21' },
    { id: 'd4', type: 'draad', kleur: 'oranje', van: 'mod:lcd1602:SCL', naar: 'esp32:IO22' },
  ],
  signalen: [
    { pin: 'IO21', richting: 'uit' },
    { pin: 'IO22', richting: 'uit' },
  ],

  bouwstappen: [
    {
      titel: 'Leg het scherm klaar',
      plaats: ['lcd1'],
      simpel: 'Leg het LCD-scherm naast de ESP32, met de vier pinnen (GND, VCC, SDA, SCL) naar het bord toe. Het breadboard heb je deze keer niet nodig.',
      verdieping: 'Op de achterkant zit een klein printje: de I2C-adapter. Daarop zit ook een blauw draaiknopje voor het contrast.',
    },
    {
      titel: 'Voeding',
      plaats: ['d1', 'd2'],
      simpel: 'Zwarte draad van GND op het scherm naar GND op de ESP32. Rode draad van VCC naar 5V.',
      verdieping: 'Het scherm heeft 5 V nodig voor een goed contrast. De ESP32 geeft die door vanuit de USB-kabel.',
      valkuil: 'Verwissel GND en VCC niet: dan kan het scherm stuk.',
    },
    {
      titel: 'De twee datadraden',
      plaats: ['d3', 'd4'],
      simpel: 'Gele draad van SDA naar IO21, oranje draad van SCL naar IO22.',
      verdieping: 'IO21 en IO22 zijn de standaard I2C-pinnen van de ESP32. De bibliotheek gaat ervan uit dat het scherm daar zit.',
      valkuil: 'SDA en SCL omgewisseld? Dan blijft het scherm leeg. Er gaat niets stuk.',
    },
  ],

  code: {
    bestand: '2.6_liquid_crystal_display.py',
    bron: `# Import the LCD class from the lcd1602 module
from lcd1602 import LCD

import time

# Create an instance of the LCD class and assign it to the lcd variable
lcd = LCD()
# Set the string " Hello!\\n"
string = " Hello!\\n"
# Display the string on the LCD screen
lcd.message(string)

time.sleep(2)
# Set the string "    Sunfounder!"
string = "    Sunfounder!"
# Display the string on the LCD screen
lcd.message(string)

time.sleep(2)
# Clear the LCD screen
lcd.clear()
`,
    idee: {
      kort: {
        simpel:
          'Het scherm praat de taal van de ESP32 niet zomaar. Daarom gebruik je een bibliotheek: een bestand met code die het gesprek al regelt. Jij zegt alleen nog wat er op het scherm moet, en wanneer het weer leeg mag.',
        verdieping:
          'I2C: twee lijnen, SDA (data) en SCL (klok). Elk apparaat heeft een eigen adres; dit scherm meestal 0x27. De bibliotheek stuurt per teken de juiste bytes. \\n in een tekst betekent: verder op de volgende regel.',
      },
      stappen: [
        { titel: 'De bibliotheek', regels: [2, 4], simpel: 'Haal de LCD-code uit lcd1602.py, en time om te wachten.' },
        { titel: 'Het scherm klaarzetten', regels: [7], simpel: 'Maak een scherm-object. Vanaf nu is lcd jouw scherm.' },
        { titel: 'Eerste regel', regels: [9, 11, 13], simpel: '" Hello!" op de eerste regel. Het \\n aan het eind zet de cursor op de tweede regel. Dan twee seconden wachten.' },
        { titel: 'Tweede regel', regels: [15, 17, 19], simpel: '"Sunfounder!" komt op de tweede regel, want daar staat de cursor nu.' },
        { titel: 'Leegmaken', regels: [21], simpel: 'Alles weg. Het programma is klaar en herhaalt zich niet.' },
      ],
      vragen: [
        {
          vraag: 'Waarom komt "Sunfounder!" op de tweede regel?',
          simpel: 'Door het \\n achter "Hello!". Dat is geen tekst die je ziet, maar een teken voor "nieuwe regel".',
          verdieping: 'lcd.message() schrijft verder waar de cursor staat. Zonder \\n zou "Sunfounder!" direct achter "Hello!" komen.',
        },
        {
          vraag: 'Hoe zet ik een getal op het scherm?',
          simpel: 'Maak er eerst tekst van: lcd.message(str(42)).',
          verdieping: 'message() verwacht een string. str() zet een getal om naar tekst.',
        },
      ],
    },
    annotaties: [
      { regels: [2], simpel: 'Haal de LCD-code uit de bibliotheek lcd1602.', verdieping: 'Staat lcd1602.py niet op de ESP32, dan krijg je hier een ImportError.' },
      { regels: [4], simpel: 'time, om te kunnen wachten.' },
      { regels: [7], simpel: 'Maak verbinding met het scherm.', verdieping: 'De bibliotheek zoekt het scherm op IO21 (SDA) en IO22 (SCL).', koppeling: ['esp32:IO21', 'esp32:IO22'] },
      { regels: [9], simpel: 'De tekst voor de eerste regel. \\n betekent: daarna naar de volgende regel.' },
      { regels: [11], simpel: 'Zet de tekst op het scherm.', koppeling: ['stroompad'] },
      { regels: [13, 19], simpel: 'Twee seconden wachten, zodat je het kunt lezen.' },
      { regels: [15], simpel: 'De tekst voor de tweede regel, met vier spaties ervoor.' },
      { regels: [17], simpel: 'Erbij zetten. De eerste regel blijft staan.' },
      { regels: [21], simpel: 'Het scherm leegmaken.' },
    ],
  },

  gedrag: {
    soort: 'reeks',
    beelden: [
      { ms: 2000, modules: { lcd1: { regels: [' Hello!', ''] } } },
      { ms: 2000, modules: { lcd1: { regels: [' Hello!', '    Sunfounder!'] } } },
      { ms: 2000, modules: { lcd1: { regels: ['', ''] } } },
    ],
  },

  verwachting: {
    simpel: 'Eerst verschijnt "Hello!", twee seconden later "Sunfounder!" op de tweede regel. Weer twee seconden later is het scherm leeg.',
    verdieping: 'Het programma loopt één keer. Druk opnieuw op Run (F5) om het nog eens te zien. De achtergrondverlichting blijft aan.',
  },

  probleemoplossing: [
    {
      symptoom: 'ImportError: no module named \'lcd1602\'',
      controleer: ['De bibliotheek staat nog niet op de ESP32. Upload lcd1602.py via Thonny (handleiding, stap 1.4).'],
    },
    {
      symptoom: 'Het scherm licht op, maar je ziet geen tekst',
      controleer: [
        'Draai met een schroevendraaier aan het blauwe knopje op de achterkant: dat is het contrast.',
        'SDA en SCL zijn omgewisseld: SDA hoort op IO21, SCL op IO22.',
      ],
    },
    {
      symptoom: 'Het scherm blijft helemaal donker',
      controleer: ['VCC zit niet op 5V, of GND niet op GND.'],
    },
    {
      symptoom: 'OSError of foutmelding over I2C',
      controleer: ['Sommige schermen hebben adres 0x3F in plaats van 0x27. Pas dat aan in lcd1602.py.'],
    },
  ],

  uitdagingen: [
    { titel: 'Je eigen naam', opdracht: 'Zet je eigen naam op de eerste regel en je leeftijd op de tweede.' },
    { titel: 'Aftellen', opdracht: 'Tel af van 10 naar 0 op het scherm, één getal per seconde. Gebruik lcd.clear() en str().' },
    { titel: 'Knipperende tekst', opdracht: 'Laat een woord vijf keer knipperen door het steeds te tonen en weer weg te halen.' },
  ],
}
