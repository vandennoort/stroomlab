import type { Beeld, Les } from '../../../model/types'

const PIEP: Beeld = { ms: 200, pwm: { IO14: 1 } }
const STIL: Beeld = { ms: 200 }

/**
 * Les 3.1 — Piep!
 * Bron: MicroPython-les 3.1 "Beep", bedrading afgelezen van `_images/3.1_buzzer_bb.png`, gecontroleerd
 * tegen `_images/circuit_3.1_buzzer.png`. De transistor staat met de platte kant naar rij j: E, B, C.
 */
export const piep: Les = {
  id: '3.1-piep',
  nummer: '3.1',
  titel: 'Piep!',
  hoofdstuk: 'geluid',
  duurMinuten: 25,
  leerdoelen: [
    'Een actieve zoemer laten piepen met een uitgang',
    'Een transistor als schakelaar: een kleine stroom zet een grotere aan',
    'Een for-lus binnen een while-lus: vier keer piepen, dan rust',
  ],
  missie: {
    simpel:
      'Je ESP32 gaat geluid maken. Een zoemer piept zodra er stroom door loopt. Omdat een zoemer meer stroom wil dan een pin kan geven, laat je een transistor het zware werk doen.',
    verdieping:
      'IO14 stuurt via 1 kΩ een klein stroompje (± 2,6 mA) in de basis van een NPN-transistor (S8050). Die gaat dan open tussen collector en emitter, zodat er ± 30 mA vanaf 3,3 V door de zoemer naar GND kan. De actieve zoemer heeft een eigen oscillator: spanning erop is genoeg voor een toon.',
  },
  bronAfbeelding: '3.1_buzzer_bb.png',
  bordKolom: 16,

  onderdelen: [
    // Platte kant naar je toe (naar rij j): emitter, basis, collector. De collector buigt naar kolom 26.
    { id: 't1', type: 'transistor', pootjes: { e: 'f23', b: 'f24', c: 'f26' } },
    { id: 'r1', type: 'weerstand', ohm: 1000, pootjes: { a: 'i20', b: 'i24' } },
    { id: 'd1', type: 'draad', kleur: 'zwart', van: 'g23', naar: 'esp32:GND' },
    { id: 'd2', type: 'draad', kleur: 'blauw', van: 'j20', naar: 'esp32:IO14' },
    { id: 'z1', type: 'zoemer', soort: 'actief', pootjes: { plus: 'f31', min: 'f28' } },
    { id: 'd3', type: 'draad', kleur: 'oranje', van: 'i26', naar: 'i28' },
    { id: 'd4', type: 'draad', kleur: 'rood', van: 'j31', naar: 'esp32:3V3' },
  ],
  signalen: [{ pin: 'IO14', richting: 'uit' }],

  bouwstappen: [
    {
      titel: 'Zet de transistor in het breadboard',
      plaats: ['t1'],
      simpel: 'De platte kant met de letters naar je toe. Drie pootjes in f23, f24 en f26: het rechterpootje buig je een gaatje verder.',
      verdieping: 'Van links naar rechts: emitter (E), basis (B), collector (C). Het is een NPN-transistor: stroom gaat erin bij de collector en eruit bij de emitter.',
      valkuil: 'Platte kant de verkeerde kant op? Dan zitten E en C omgewisseld en blijft het stil.',
    },
    {
      titel: 'Weerstand en GND',
      plaats: ['r1', 'd1'],
      simpel: 'De weerstand van 1 kΩ (bruin, zwart, zwart, bruin, bruin) van i20 naar i24. Zwarte draad van g23 naar GND op het bord.',
      verdieping: 'De weerstand beperkt de stroom in de basis tot ± 2,6 mA. Genoeg om de transistor open te zetten, en veilig voor de pin.',
    },
    {
      titel: 'De stuurdraad',
      plaats: ['d2'],
      simpel: 'Blauwe draad van j20 naar IO14.',
      verdieping: 'Zoals in de code: machine.Pin(14, machine.Pin.OUT).',
    },
    {
      titel: 'De zoemer',
      plaats: ['z1', 'd3'],
      simpel: 'Pak de zoemer met de dichte achterkant: dat is de actieve. Het plusje naar rechts: de korte poot in f28, de lange in f31. Oranje draadje van i26 naar i28.',
      verdieping: 'Het oranje draadje verbindt de collector met de min van de zoemer. Gaat de transistor open, dan loopt er stroom door de zoemer.',
      valkuil: 'Er zitten twee zoemers in de kit. Die met het groene printje aan de achterkant is de passieve: die piept niet vanzelf.',
    },
    {
      titel: 'De plus van de zoemer',
      plaats: ['d4'],
      simpel: 'Rode draad van j31 naar 3V3 op het bord.',
    },
  ],

  code: {
    bestand: '3.1_beep.py',
    bron: `import machine
import time

# Create a Pin object representing pin 14 and set it to output mode
buzzer = machine.Pin(14, machine.Pin.OUT)

# Enter an infinite loop
while True:
    # Iterate over the values 0 to 3 using a for loop
    for i in range(4):
        # Turn on the buzzer by setting its value to 1
        buzzer.value(1)
        # Pause for 0.2 seconds
        time.sleep(0.2)
        # Turn off the buzzer
        buzzer.value(0)
        # Pause for 0.2 seconds
        time.sleep(0.2)
    # Pause for 1 second before restarting the for loop
    time.sleep(1)
`,
    idee: {
      kort: {
        simpel:
          'Zelfde idee als het knipperen van een LED: aan, even wachten, uit, even wachten. Alleen hoor je het nu in plaats van dat je het ziet. Vier keer snel piepen, dan een seconde stil, en dat steeds opnieuw.',
        verdieping:
          'Een for-lus binnen een while-lus: de for-lus telt vier piepjes (i = 0, 1, 2, 3), de while-lus herhaalt het hele blok voor altijd. IO14 hoog = transistor open = zoemer aan.',
      },
      stappen: [
        { titel: 'De pin klaarzetten', regels: [5], simpel: 'IO14 wordt een uitgang. Daar hangt (via de transistor) de zoemer aan.' },
        { titel: 'Vier keer piepen', regels: [10, 12, 14, 16, 18], simpel: 'Aan, 0,2 seconde wachten, uit, 0,2 seconde wachten. Dat vier keer.' },
        { titel: 'Even rust', regels: [20], simpel: 'Een seconde stil. Daarna begint de while-lus opnieuw.' },
      ],
      vragen: [
        {
          vraag: 'Waarom niet de zoemer direct op IO14?',
          simpel: 'Dat kan wel, maar dan piept hij zachter. Een pin kan maar een klein beetje stroom geven; de transistor haalt de stroom uit de 3,3 V.',
          verdieping: 'Een ESP32-pin levert standaard ± 20 mA, en de spanning zakt als je er meer uit trekt. De zoemer wil ± 30 mA. De transistor versterkt: een kleine basisstroom stuurt een veel grotere collectorstroom.',
        },
        {
          vraag: 'Wat doet de weerstand van 1 kΩ?',
          simpel: 'Hij remt de stroom naar de transistor. Zonder weerstand loopt er te veel stroom uit de pin.',
          verdieping: 'Tussen basis en emitter zit een diode van ± 0,7 V. Zonder weerstand is er bijna niets dat de stroom remt: (3,3 − 0,7) V / 1 kΩ ≈ 2,6 mA met weerstand.',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'machine voor de pinnen, time voor het wachten.' },
      { regels: [5], simpel: 'IO14 wordt een uitgang.', koppeling: ['esp32:IO14'] },
      { regels: [8], simpel: 'Alles hieronder blijft zich herhalen.' },
      { regels: [10], simpel: 'Vier keer, met i = 0, 1, 2 en 3.', verdieping: 'range(4) geeft vier getallen, van 0 tot en met 3. i gebruiken we hier niet; het telt alleen.' },
      { regels: [12], simpel: 'IO14 hoog: de transistor gaat open en de zoemer piept.', koppeling: ['stroompad'] },
      { regels: [14, 18], simpel: '0,2 seconde wachten.' },
      { regels: [16], simpel: 'IO14 laag: de transistor gaat dicht, stilte.' },
      { regels: [20], simpel: 'Een seconde rust na vier piepjes.', verdieping: 'Let op het inspringen: deze regel hoort bij de while-lus, niet bij de for-lus.' },
    ],
  },

  gedrag: { soort: 'reeks', beelden: [PIEP, STIL, PIEP, STIL, PIEP, STIL, PIEP, STIL, { ms: 1000 }] },

  verwachting: {
    simpel: 'De zoemer piept vier keer snel achter elkaar, is een seconde stil, en begint dan opnieuw.',
    verdieping: 'Elke piep duurt 0,2 seconde, met 0,2 seconde stilte ertussen: samen 1,6 seconde piepen, dan 1 seconde rust.',
  },

  probleemoplossing: [
    {
      symptoom: 'Je hoort niets',
      controleer: [
        'Je gebruikt de passieve zoemer (groen printje aan de achterkant). Pak die met de dichte achterkant.',
        'De transistor zit andersom: de platte kant hoort naar je toe te wijzen.',
        'Het oranje draadje van i26 naar i28 ontbreekt.',
      ],
    },
    {
      symptoom: 'De zoemer piept continu, ook als de code stopt',
      controleer: ['De zoemer zit direct tussen 3V3 en GND: de min hoort via het oranje draadje naar de collector (kolom 26).'],
    },
    {
      symptoom: 'Heel zacht geluid',
      controleer: ['De plus en min van de zoemer zijn omgewisseld: het plusje bovenop hoort aan de kant van de rode draad.'],
    },
  ],

  uitdagingen: [
    { titel: 'Morse', opdracht: 'Laat de zoemer SOS piepen in morse: drie kort, drie lang, drie kort.' },
    { titel: 'Sneller en sneller', opdracht: 'Laat de piepjes steeds korter worden, zoals een parkeersensor die dichterbij komt.' },
    { titel: 'Licht en geluid', opdracht: 'Zet er een LED bij die tegelijk met de zoemer aangaat.' },
  ],
}
