import type { Les } from '../../../model/types'

/**
 * Les 5.9 — Natte grond meten.
 * Bron: MicroPython-les 5.9 "Measure Soil Moisture", bedrading afgelezen van
 * `_images/5.9_moisture_bb.png` en gecontroleerd met `circuit_5.9_soil_moisture.png`.
 */
export const grond: Les = {
  id: '5.9-grond',
  nummer: '5.9',
  titel: 'Natte grond meten',
  hoofdstuk: 'sensoren',
  duurMinuten: 15,
  leerdoelen: [
    'Een module die een spanning doorgeeft in plaats van 0 of 1',
    'Dezelfde ADC-code voor een andere sensor gebruiken',
  ],
  missie: {
    simpel:
      'Steek deze pen in de aarde van een plant. Hoe natter de aarde, hoe lager de spanning die de pen doorgeeft. De ESP32 meet die spanning en print een getal: zo weet je of de plant water nodig heeft.',
    verdieping:
      'De capacitieve sensor meet hoe goed de aarde lading vasthoudt; water verandert dat sterk. De module zet dat om in een spanning op AOUT (± 2,6 V droog, ± 1,2 V nat). IO35 meet die spanning met de ADC.',
  },
  bronAfbeelding: '5.9_moisture_bb.png',

  onderdelen: [
    { id: 'grond1', type: 'module', model: 'grond' },
    { id: 'd1', type: 'draad', kleur: 'zwart', van: 'mod:grond:GND', naar: 'esp32:GND' },
    { id: 'd2', type: 'draad', kleur: 'rood', van: 'mod:grond:VCC', naar: 'esp32:3V3' },
    { id: 'd3', type: 'draad', kleur: 'blauw', van: 'mod:grond:AOUT', naar: 'esp32:IO35' },
  ],
  signalen: [{ pin: 'IO35', richting: 'in', analoog: true }],

  bouwstappen: [
    {
      titel: 'Leg de sensor klaar',
      plaats: ['grond1'],
      simpel: 'Leg de bodemvochtsensor naast het bord, met de punt van je af.',
      valkuil: 'Steek hem alleen tot de witte streep in de aarde: het printje erboven mag niet nat worden.',
    },
    {
      titel: 'Drie draden',
      plaats: ['d1', 'd2', 'd3'],
      simpel: 'GND naar GND (zwart), VCC naar 3V3 (rood) en AOUT naar IO35 (blauw).',
    },
  ],

  code: {
    bestand: '5.9_moisture.py',
    bron: `from machine import ADC,Pin
import time

# create an ADC object acting on a pin
moisture = ADC(Pin(35, Pin.IN))

# Configure the ADC attenuation to 11dB for full range
moisture.atten(moisture.ATTN_11DB)

while True:

    # read a raw analog value in the range 0-4095
    value = moisture.read()
    print(value)
    time.sleep(0.05)
`,
    idee: {
      kort: { simpel: 'Dezelfde code als bij de LDR: meet de spanning op IO35 en print het getal. Natter is een kleiner getal.' },
      stappen: [
        { titel: 'Een meter op IO35', regels: [5, 8], simpel: 'Maak een ADC op pin 35, voor 0 tot 3,3 V.' },
        { titel: 'Meten en printen', regels: [10, 13, 14, 15], simpel: 'Lees het getal, print het, wacht even.' },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'ADC en Pin laden, en de tijd.' },
      { regels: [5], simpel: 'Een spanningsmeter op pin 35.', koppeling: ['esp32:IO35'] },
      { regels: [8], simpel: 'Meet het hele bereik, tot ± 3,3 V.' },
      { regels: [10], simpel: 'Steeds opnieuw.' },
      { regels: [13], simpel: 'Lees een getal van 0 tot 4095.' },
      { regels: [14], simpel: 'Print het in de Shell.' },
      { regels: [15], simpel: 'Wacht 0,05 seconde.' },
    ],
  },

  gedrag: { soort: 'lees' },
  uitvoer: (m) => [String(m.analoog('IO35'))],

  verwachting: {
    simpel: 'In de lucht print de Shell een groot getal. Steek de pen in natte aarde (in de app: het schuifje Vocht omhoog), dan wordt het getal kleiner.',
  },

  probleemoplossing: [
    {
      symptoom: 'Het getal is altijd 0',
      controleer: ['AOUT zit niet aan IO35, of VCC niet aan 3V3.'],
    },
    {
      symptoom: 'Het getal verandert nauwelijks',
      controleer: ['Steek de pen dieper in de aarde, tot de witte streep.', 'Giet wat water bij en wacht even.'],
    },
  ],

  uitdagingen: [
    { titel: 'Water geven!', opdracht: 'Laat een LED branden als het getal boven een grens komt: de plant heeft dorst.' },
    { titel: 'IJken', opdracht: 'Meet het getal in de lucht en in een glas water. Reken daarmee een percentage vocht uit.' },
  ],
}
