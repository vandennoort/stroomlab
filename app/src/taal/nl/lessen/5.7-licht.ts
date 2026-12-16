import type { Les } from '../../../model/types'

/**
 * Les 5.7 — Licht voelen.
 * Bron: MicroPython-les 5.7 "Feel the Light", bedrading afgelezen van
 * `_images/5.7_photoresistor_bb.png` en gecontroleerd met `circuit_5.7_photoresistor.png`.
 */
export const licht: Les = {
  id: '5.7-licht',
  nummer: '5.7',
  titel: 'Licht voelen',
  hoofdstuk: 'sensoren',
  duurMinuten: 20,
  leerdoelen: [
    'Een analoge ingang: niet 0 of 1, maar een getal van 0 tot 4095',
    'Een spanningsdeler: twee weerstanden verdelen de 3,3 V',
    'Een lichtgevoelige weerstand (LDR) uitlezen',
  ],
  missie: {
    simpel:
      'Een LDR is een weerstand die verandert met licht: in het donker remt hij veel, in fel licht weinig. Samen met een gewone weerstand maakt hij een spanning die meebeweegt met het licht. De ESP32 meet die spanning en print een getal.',
    verdieping:
      '3,3 V → 10 kΩ → IO35 → LDR → GND. De spanning op IO35 is 3,3 × R_LDR / (R_LDR + 10 kΩ). De ADC zet 0–3,3 V om in 0–4095. Meer licht geeft een lagere weerstand, dus een lagere spanning en een kleiner getal.',
  },
  bronAfbeelding: '5.7_photoresistor_bb.png',
  bordKolom: 19,

  onderdelen: [
    { id: 'ldr1', type: 'sensor', model: 'ldr', pootjes: { a: 'f22', b: 'f25' } },
    { id: 'd1', type: 'draad', kleur: 'zwart', van: 'j22', naar: 'esp32:GND' },
    { id: 'd2', type: 'draad', kleur: 'blauw', van: 'h25', naar: 'esp32:IO35' },
    { id: 'r1', type: 'weerstand', ohm: 10000, pootjes: { a: 'j25', b: 'onder+:25' } },
    { id: 'd3', type: 'draad', kleur: 'paars', van: 'onder+:27', naar: 'esp32:3V3' },
  ],
  signalen: [{ pin: 'IO35', richting: 'in', analoog: true }],

  bouwstappen: [
    {
      titel: 'Zet de LDR neer',
      plaats: ['ldr1'],
      simpel: 'De twee pootjes in f22 en f25. Hij heeft geen plus of min.',
    },
    {
      titel: 'De LDR naar GND en IO35',
      plaats: ['d1', 'd2'],
      simpel: 'Zwarte draad van j22 naar GND, blauwe draad van h25 naar IO35.',
      verdieping: 'IO35 kan alleen lezen, en hij heeft een ADC: hij meet spanning.',
    },
    {
      titel: 'De tweede weerstand naar 3,3 V',
      plaats: ['r1', 'd3'],
      simpel: '10 kΩ van j25 naar de plus-rail. Een draad van de plus-rail naar 3V3.',
      verdieping: 'De 10 kΩ en de LDR samen vormen een spanningsdeler.',
      valkuil: 'Let op de onderste rail: de plus-rail is de onderste rij, bij de rode lijn.',
    },
  ],

  code: {
    bestand: '5.7_feel_the_light.py',
    bron: `from machine import ADC,Pin
import time

# create an ADC object acting on a pin
photoresistor = ADC(Pin(35, Pin.IN))

# Configure the ADC attenuation to 11dB for full range
photoresistor.atten(photoresistor.ATTN_11DB)

while True:

    # read a raw analog value in the range 0-4095
    value = photoresistor.read()
    print(value)
    time.sleep(0.05)
`,
    idee: {
      kort: { simpel: 'Twintig keer per seconde meet de ESP32 de spanning op IO35 en print hij het getal. Meer licht: een kleiner getal.' },
      stappen: [
        { titel: 'Een meter op IO35', regels: [5, 8], simpel: 'Maak een ADC (een spanningsmeter) op pin 35, voor 0 tot 3,3 V.' },
        { titel: 'Meten en printen', regels: [10, 13, 14, 15], simpel: 'Lees het getal (0–4095), print het, en wacht even.' },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'ADC en Pin laden, en de tijd.' },
      { regels: [5], simpel: 'Een spanningsmeter op pin 35.', verdieping: 'ADC staat voor analoog-digitaalomzetter.', koppeling: ['esp32:IO35'] },
      { regels: [8], simpel: 'Meet het hele bereik, tot ± 3,3 V.', verdieping: 'Met 11 dB demping meet de ADC tot ± 2,45 V netjes recht; daarboven wordt het minder precies.' },
      { regels: [10], simpel: 'Steeds opnieuw.' },
      { regels: [13], simpel: 'Lees een getal van 0 (0 V) tot 4095 (3,3 V).' },
      { regels: [14], simpel: 'Print het in de Shell.' },
      { regels: [15], simpel: 'Wacht 0,05 seconde.' },
    ],
  },

  gedrag: { soort: 'lees' },
  uitvoer: (m) => [String(m.analoog('IO35'))],

  verwachting: {
    simpel: 'De Shell print een getal. Houd je hand boven de LDR (in de app: het schuifje Licht omlaag), dan wordt het groter. Schijn er een lampje op, dan wordt het kleiner.',
  },

  probleemoplossing: [
    {
      symptoom: 'Het getal verandert niet',
      controleer: ['De blauwe draad zit in dezelfde kolom (25) als de 10 kΩ en de LDR.', 'De 10 kΩ zit in de plus-rail, niet in de min-rail.'],
    },
    {
      symptoom: 'Het getal is altijd 0 of altijd 4095',
      controleer: ['Is de LDR of de 10 kΩ kortgesloten? Dan staat IO35 direct aan GND of 3,3 V.'],
    },
  ],

  uitdagingen: [
    { titel: 'Nachtlampje', opdracht: 'Sluit een LED aan en laat hem branden als het donker wordt.' },
    { titel: 'Procent', opdracht: 'Reken het getal om naar een percentage licht en print dat.' },
  ],
}
