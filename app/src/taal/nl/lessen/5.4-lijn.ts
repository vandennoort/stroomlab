import type { Les } from '../../../model/types'

/**
 * Les 5.4 — De lijn volgen.
 * Bron: MicroPython-les 5.4 "Detect the Line", bedrading afgelezen van `_images/5.4_line_bb.png`
 * en gecontroleerd met `circuit_5.4_line.png`.
 */
export const lijn: Les = {
  id: '5.4-lijn',
  nummer: '5.4',
  titel: 'De lijn volgen',
  hoofdstuk: 'sensoren',
  duurMinuten: 15,
  leerdoelen: [
    'Hoe een lijnvolger zwart en wit uit elkaar houdt',
    'Met if en else twee verschillende teksten printen',
  ],
  missie: {
    simpel:
      'Onder deze module zit een lampje en een oogje, allebei voor infrarood. Wit kaatst het licht terug, zwart slokt het op. Zo weet de ESP32 of hij boven een zwarte lijn hangt. Zo rijden robotauto\'s over een lijn.',
    verdieping:
      'De TCRT5000 bevat een IR-LED en een fototransistor. Boven wit valt er veel licht op de fototransistor en maakt de module S LOW (0); boven zwart blijft S HIGH (1). Het knopje stelt de drempel in.',
  },
  bronAfbeelding: '5.4_line_bb.png',

  onderdelen: [
    { id: 'lijn1', type: 'module', model: 'lijn' },
    { id: 'd1', type: 'draad', kleur: 'zwart', van: 'mod:lijn:G', naar: 'esp32:GND' },
    { id: 'd2', type: 'draad', kleur: 'rood', van: 'mod:lijn:V+', naar: 'esp32:3V3' },
    { id: 'd3', type: 'draad', kleur: 'blauw', van: 'mod:lijn:S', naar: 'esp32:IO14' },
  ],
  signalen: [{ pin: 'IO14', richting: 'in' }],

  bouwstappen: [
    {
      titel: 'Leg de module klaar',
      plaats: ['lijn1'],
      simpel: 'Leg de lijnvolger naast het bord. Het oogje zit aan de onderkant.',
    },
    {
      titel: 'Drie draden',
      plaats: ['d1', 'd2', 'd3'],
      simpel: 'G naar GND (zwart), V+ naar 3V3 (rood) en S naar IO14 (blauw).',
      valkuil: 'Gebruik de GND naast 3V3 op de onderste rij pinnen, dan blijven de draden kort.',
    },
  ],

  code: {
    bestand: '5.4_detect_the_line.py',
    bron: `import machine
import time

# Create a pin object named greyscale, set pin number 14 as input
line = machine.Pin(14, machine.Pin.IN)

while True:
    # Check if the value is 1 (black)
    if line.value() == 1:
        # Print "black"
        print("black")
        time.sleep(0.5)
    # If the value is not 1 (it's 0, which means white)
    else :
        # Print "white"
        print("white")
        time.sleep(0.5)
`,
    idee: {
      kort: { simpel: 'Twee keer per seconde kijken: leest de pin 1, dan print hij "black", anders "white".' },
      stappen: [
        { titel: 'Een ingang voor de sensor', regels: [5], simpel: 'Pin 14 leest de S van de module.' },
        { titel: 'Zwart of wit?', regels: [9, 11, 14, 16], simpel: '1 is zwart, 0 is wit.' },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'De modules voor pinnen en tijd laden.' },
      { regels: [5], simpel: 'Pin 14 wordt een ingang.', koppeling: ['esp32:IO14'] },
      { regels: [7], simpel: 'Steeds opnieuw.' },
      { regels: [9], simpel: 'Leest de pin 1? Dan hangt hij boven zwart.' },
      { regels: [11, 12], simpel: 'Print "black" en wacht een halve seconde.' },
      { regels: [14, 16, 17], simpel: 'Anders: print "white" en wacht.' },
    ],
  },

  gedrag: { soort: 'lees' },
  uitvoer: (m) => (m.werkt('lijn1') ? [m.digitaal('IO14') ? 'black' : 'white'] : ['white']),

  verwachting: {
    simpel: 'Houd de sensor boven een zwarte lijn (in de app: "Onder de sensor" op zwart): de Shell print black. Boven wit papier: white.',
  },

  probleemoplossing: [
    {
      symptoom: 'Hij print altijd hetzelfde',
      controleer: ['Houd de sensor 1 à 2 cm boven het papier: verder weg ziet hij niets terug.', 'Draai aan het knopje tot het lampje net uitgaat boven zwart.'],
    },
  ],

  uitdagingen: [
    { titel: 'Lampje', opdracht: 'Laat een LED branden zolang de sensor boven zwart hangt.' },
    { titel: 'Sneller', opdracht: 'Maak de pauze korter. Hoe snel kun je een streep over de sensor halen en hem toch zien?' },
  ],
}
