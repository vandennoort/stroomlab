import type { Les } from '../../../model/types'

/**
 * Les 5.3 — Obstakel zien.
 * Bron: MicroPython-les 5.3 "Detect the Obstacle", bedrading afgelezen van `_images/5.3_avoid_bb.png`
 * en gecontroleerd met `circuit_5.3_avoid.png`. Die twee verschillen: de tekening zet VCC op 5V, het
 * schema op 3,3 V. Wij volgen het schema: dan geeft OUT nooit meer dan 3,3 V aan de ESP32.
 */
export const obstakel: Les = {
  id: '5.3-obstakel',
  nummer: '5.3',
  titel: 'Obstakel zien',
  hoofdstuk: 'sensoren',
  duurMinuten: 15,
  leerdoelen: [
    'Een module die zelf een 0 of 1 doorgeeft aan de ESP32',
    'Waarom "0" hier betekent dat er iets is',
    'Waarden printen in de Shell',
  ],
  missie: {
    simpel:
      'Deze module stuurt onzichtbaar infrarood licht vooruit. Staat er iets voor, dan kaatst het licht terug en ziet de ontvanger het. De ESP32 print 0 als er iets voor staat, en 1 als de weg vrij is.',
    verdieping:
      'De module vergelijkt het teruggekaatste licht met een drempel (het draaiknopje). Ziet hij genoeg, dan maakt hij OUT LOW. Je stelt de afstand in met het knopje: tussen ± 2 en 30 cm.',
  },
  bronAfbeelding: '5.3_avoid_bb.png',

  onderdelen: [
    { id: 'obst1', type: 'module', model: 'obstakel' },
    { id: 'd1', type: 'draad', kleur: 'blauw', van: 'mod:obstakel:OUT', naar: 'esp32:IO14' },
    { id: 'd2', type: 'draad', kleur: 'zwart', van: 'mod:obstakel:GND', naar: 'esp32:GND' },
    { id: 'd3', type: 'draad', kleur: 'rood', van: 'mod:obstakel:VCC', naar: 'esp32:3V3' },
  ],
  signalen: [{ pin: 'IO14', richting: 'in' }],

  bouwstappen: [
    {
      titel: 'Leg de module klaar',
      plaats: ['obst1'],
      simpel: 'Leg de obstakelsensor naast het bord, met de twee "ogen" van je af.',
    },
    {
      titel: 'Drie draden',
      plaats: ['d1', 'd2', 'd3'],
      simpel: 'OUT naar IO14 (blauw), GND naar GND (zwart) en VCC naar 3V3 (rood).',
      verdieping: 'Het breadboard is niet nodig: de module heeft zelf pinnen. In de tekening van de handleiding gaat VCC naar 5V, in het schema naar 3,3 V. De module werkt op allebei; met 3,3 V krijgt de ESP32 nooit te veel spanning op IO14.',
      valkuil: 'VCC en GND verwisseld? Dan wordt de module warm. Haal de stroom er meteen af.',
    },
  ],

  code: {
    bestand: '5.3_avoid.py',
    bron: `import machine
import time

ir_avoid = machine.Pin(14, machine.Pin.IN, machine.Pin.PULL_UP) # avoid module pin

while True:

    # Print values of the obstacle avoidance module
    print(ir_avoid.value())
    time.sleep(0.1)
`,
    idee: {
      kort: { simpel: 'Tien keer per seconde kijken en printen wat de module zegt: 0 (iets gezien) of 1 (niets).' },
      stappen: [
        { titel: 'Een ingang voor de module', regels: [4], simpel: 'Pin 14 leest de OUT van de module.' },
        { titel: 'Lezen en printen', regels: [6, 9, 10], simpel: 'In de lus: print wat de pin leest, en wacht 0,1 seconde.' },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'De modules voor pinnen en tijd laden.' },
      {
        regels: [4],
        simpel: 'Pin 14 wordt een ingang.',
        verdieping: 'PULL_UP zet een interne weerstand naar 3,3 V aan: zonder module leest de pin 1.',
        koppeling: ['esp32:IO14'],
      },
      { regels: [6], simpel: 'Steeds opnieuw.' },
      { regels: [9], simpel: 'Print de waarde: 0 of 1.', verdieping: 'De module trekt OUT naar 0 V zodra hij iets ziet: "actief laag".' },
      { regels: [10], simpel: 'Wacht 0,1 seconde.' },
    ],
  },

  gedrag: { soort: 'lees' },
  uitvoer: (m) => [String(m.werkt('obst1') ? m.digitaal('IO14') : 1)],

  verwachting: {
    simpel: 'Houd je hand voor de sensor (in de app: zet "Voor de sensor" op iets): de Shell print 0 en het tweede lampje gaat aan. Haal je hand weg: 1.',
  },

  probleemoplossing: [
    {
      symptoom: 'Hij print altijd 0 of altijd 1',
      controleer: ['Draai aan het blauwe knopje: dat stelt in hoe ver hij kijkt.', 'Fel zonlicht bevat ook infrarood en verwart de sensor.'],
    },
    {
      symptoom: 'Er brandt geen lampje op de module',
      controleer: ['VCC zit niet aan 3V3 of GND niet aan GND.'],
    },
  ],

  uitdagingen: [
    { titel: 'Waarschuwing', opdracht: 'Laat een LED branden zolang er iets voor de sensor staat.' },
    { titel: 'Tellen', opdracht: 'Tel hoe vaak er iets langs de sensor komt en print het aantal.' },
  ],
}
