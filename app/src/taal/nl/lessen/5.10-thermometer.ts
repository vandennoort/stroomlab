import type { Les } from '../../../model/types'

/**
 * Les 5.10 — Thermometer.
 * Bron: MicroPython-les 5.10 "Thermometer", bedrading afgelezen van `_images/5.10_thermistor_bb.png`
 * en gecontroleerd met `circuit_5.10_thermistor.png`. De bron heeft ook een versie met het LCD
 * (5.10_thermistor_lcd.py); die laten we hier weg.
 */
export const thermometer: Les = {
  id: '5.10-thermometer',
  nummer: '5.10',
  titel: 'Thermometer',
  hoofdstuk: 'sensoren',
  duurMinuten: 25,
  leerdoelen: [
    'Een thermistor: een weerstand die verandert met de temperatuur',
    'Van gemeten spanning terugrekenen naar weerstand en temperatuur',
    'Getallen netjes printen met twee cijfers achter de komma',
  ],
  missie: {
    simpel:
      'Een thermistor is een weerstand die minder remt naarmate hij warmer wordt. Net als bij de LDR maakt hij samen met een gewone weerstand een spanning. De code rekent die spanning terug naar graden en print de temperatuur.',
    verdieping:
      '3,3 V → 10 kΩ → IO35 → thermistor → GND. Uit de spanning Vr volgt de weerstand Rt = 10 kΩ × Vr / (3,3 − Vr). Met de B-waarde (3950) volgt de temperatuur: 1/T = ln(Rt / 10 kΩ) / B + 1/298,15 K. Bij 25 °C is Rt precies 10 kΩ.',
  },
  bronAfbeelding: '5.10_thermistor_bb.png',
  bordKolom: 22,

  onderdelen: [
    { id: 'ntc1', type: 'sensor', model: 'thermistor', pootjes: { a: 'f23', b: 'f25' } },
    { id: 'd1', type: 'draad', kleur: 'zwart', van: 'h23', naar: 'esp32:GND' },
    { id: 'd2', type: 'draad', kleur: 'blauw', van: 'h25', naar: 'esp32:IO35' },
    { id: 'r1', type: 'weerstand', ohm: 10000, pootjes: { a: 'j25', b: 'onder+:25' } },
    { id: 'd3', type: 'draad', kleur: 'rood', van: 'onder+:27', naar: 'esp32:3V3' },
  ],
  signalen: [{ pin: 'IO35', richting: 'in', analoog: true }],

  bouwstappen: [
    {
      titel: 'Zet de thermistor neer',
      plaats: ['ntc1'],
      simpel: 'De twee pootjes in f23 en f25. Hij heeft geen plus of min.',
      verdieping: 'De opdruk 103 betekent 10 × 10³ Ω: 10 kΩ bij 25 °C.',
    },
    {
      titel: 'Naar GND en IO35',
      plaats: ['d1', 'd2'],
      simpel: 'Zwarte draad van h23 naar GND, blauwe draad van h25 naar IO35.',
    },
    {
      titel: 'De tweede weerstand naar 3,3 V',
      plaats: ['r1', 'd3'],
      simpel: '10 kΩ van j25 naar de plus-rail. Rode draad van de plus-rail naar 3V3.',
      valkuil: 'De plus-rail is de onderste rij, bij de rode lijn.',
    },
  ],

  code: {
    bestand: '5.10_thermistor.py',
    bron: `from machine import ADC, Pin
import time
import math

# Define the beta value of the thermistor, typically provided in the datasheet
beta = 3950

# Create an ADC object (thermistor)
thermistor = ADC(Pin(35, Pin.IN))

# Set the attenuation
thermistor.atten(thermistor.ATTN_11DB)

# Start an infinite loop to continuously monitor the temperature
while True:
    # Read the voltage in microvolts and convert it to volts
    Vr = thermistor.read_uv() / 1000000

    # Calculate the resistance of the thermistor based on the measured voltage
    Rt = 10000 * Vr / (3.3 - Vr)

    # Use the beta parameter and resistance value to calculate the temperature in Kelvin
    temp = 1 / (((math.log(Rt / 10000)) / beta) + (1 / (273.15 + 25)))

    # Convert to Celsius
    Cel = temp - 273.15

    # Convert to Fahrenheit
    Fah = Cel * 1.8 + 32

    # Print the temperature values in both Celsius and Fahrenheit
    print('Celsius: %.2f C  Fahrenheit: %.2f F' % (Cel, Fah))
    time.sleep(0.5)
`,
    idee: {
      kort: { simpel: 'Meet de spanning, reken uit hoeveel de thermistor remt, en zoek op welke temperatuur daarbij hoort. Print dat in graden Celsius en Fahrenheit.' },
      stappen: [
        { titel: 'Voorbereiden', regels: [6, 9, 12], simpel: 'De B-waarde van de thermistor, en een ADC op pin 35.' },
        { titel: 'Van spanning naar weerstand', regels: [17, 20], simpel: 'Meet de spanning en reken de weerstand van de thermistor uit.' },
        { titel: 'Van weerstand naar temperatuur', regels: [23, 26, 29], simpel: 'Met de formule van de thermistor naar kelvin, en dan naar °C en °F.' },
        { titel: 'Printen', regels: [32, 33], simpel: 'Print beide temperaturen en wacht een halve seconde.' },
      ],
    },
    annotaties: [
      { regels: [1, 2, 3], simpel: 'ADC, Pin, tijd en wiskunde laden.' },
      { regels: [6], simpel: 'De B-waarde: hoe sterk de thermistor reageert op warmte.' },
      { regels: [9], simpel: 'Een spanningsmeter op pin 35.', koppeling: ['esp32:IO35'] },
      { regels: [12], simpel: 'Meet het hele bereik, tot ± 3,3 V.' },
      { regels: [15], simpel: 'Steeds opnieuw.' },
      { regels: [17], simpel: 'De spanning in volt.' },
      { regels: [20], simpel: 'De weerstand van de thermistor.', verdieping: 'De spanningsdeler omgedraaid: Rt / 10 kΩ = Vr / (3,3 − Vr).' },
      { regels: [23], simpel: 'De temperatuur in kelvin.', verdieping: 'De B-formule: 1/T = ln(Rt/R₀)/B + 1/T₀, met R₀ = 10 kΩ bij T₀ = 298,15 K (25 °C).' },
      { regels: [26], simpel: 'Kelvin naar Celsius: min 273,15.' },
      { regels: [29], simpel: 'Celsius naar Fahrenheit.' },
      { regels: [32], simpel: 'Print allebei, met twee cijfers achter de komma.' },
      { regels: [33], simpel: 'Wacht een halve seconde.' },
    ],
  },

  gedrag: { soort: 'lees' },
  uitvoer: (m) => {
    const vr = m.spanning('IO35')
    if (vr <= 0 || vr >= 3.3) return ['ValueError: math domain error']
    const rt = (10000 * vr) / (3.3 - vr)
    const cel = 1 / (Math.log(rt / 10000) / 3950 + 1 / (273.15 + 25)) - 273.15
    return [`Celsius: ${cel.toFixed(2)} C  Fahrenheit: ${(cel * 1.8 + 32).toFixed(2)} F`]
  },

  verwachting: {
    simpel: 'De Shell print de temperatuur van de kamer. Houd de thermistor tussen je vingers (in de app: het schuifje Temperatuur omhoog): hij loopt op.',
  },

  probleemoplossing: [
    {
      symptoom: 'De temperatuur klopt niet (veel te hoog of te laag)',
      controleer: ['De thermistor en de 10 kΩ zijn verwisseld: dan rekent de code de verkeerde kant op.', 'De 10 kΩ is een andere weerstand.'],
    },
    {
      symptoom: 'ValueError: math domain error',
      controleer: ['IO35 meet 0 V of 3,3 V: een draad zit los of iets is kortgesloten.'],
    },
  ],

  uitdagingen: [
    { titel: 'Te warm', opdracht: 'Laat een LED branden boven de 28 °C.' },
    { titel: 'Op het scherm', opdracht: 'Toon de temperatuur op het LCD uit les 2.6.' },
  ],
}
