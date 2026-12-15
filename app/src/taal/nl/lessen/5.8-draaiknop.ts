import type { Les } from '../../../model/types'

/**
 * Les 5.8 — Aan de knop draaien.
 * Bron: MicroPython-les 5.8 "Turn the Knob", bedrading afgelezen van
 * `_images/5.8_potentiometer_bb.png` en gecontroleerd met `circuit_5.8_potentiometer.png`.
 * De tekening nummert de rijen van boven naar onder j…a; hier is rij a van de tekening rij j.
 */
export const draaiknop: Les = {
  id: '5.8-draaiknop',
  nummer: '5.8',
  titel: 'Aan de knop draaien',
  hoofdstuk: 'sensoren',
  duurMinuten: 25,
  leerdoelen: [
    'Een potmeter: een weerstand met een schuivend middenpootje',
    'Een analoge ingang omrekenen naar de PWM van een LED',
    'Spanning en ADC-waarde naast elkaar printen',
  ],
  missie: {
    simpel:
      'Een potmeter is een draaiknop, zoals de volumeknop van een oude radio. Draai je eraan, dan verandert de spanning op het middelste pootje. De ESP32 meet die spanning en maakt de LED net zo fel.',
    verdieping:
      'De potmeter is een weerstand van 10 kΩ tussen GND en 3,3 V, met een loper (het middelste pootje) die over de weerstand schuift. Zo is hij een instelbare spanningsdeler. IO35 meet de spanning (0–4095); de code rekent dat om naar een PWM-waarde van 0–1023 voor IO26.',
  },
  bronAfbeelding: '5.8_potentiometer_bb.png',
  bordKolom: 14,

  onderdelen: [
    { id: 'led1', type: 'led', kleur: 'rood', pootjes: { anode: 'f20', kathode: 'f19' } },
    { id: 'r1', type: 'weerstand', ohm: 220, pootjes: { a: 'h20', b: 'h24' } },
    { id: 'd1', type: 'draad', kleur: 'groen', van: 'j24', naar: 'esp32:IO26' },
    { id: 'd2', type: 'draad', kleur: 'zwart', van: 'j19', naar: 'onder-:19' },
    { id: 'pot1', type: 'sensor', model: 'potmeter', pootjes: { a: 'h28', w: 'h29', b: 'h30' } },
    { id: 'd3', type: 'draad', kleur: 'zwart', van: 'j28', naar: 'onder-:27' },
    { id: 'd4', type: 'draad', kleur: 'geel', van: 'j29', naar: 'esp32:IO35' },
    { id: 'd5', type: 'draad', kleur: 'rood', van: 'j30', naar: 'onder+:30' },
    { id: 'd6', type: 'draad', kleur: 'zwart', van: 'onder-:16', naar: 'esp32:GND' },
    { id: 'd7', type: 'draad', kleur: 'rood', van: 'onder+:18', naar: 'esp32:3V3' },
  ],
  signalen: [
    { pin: 'IO26', richting: 'uit' },
    { pin: 'IO35', richting: 'in', analoog: true },
  ],

  bouwstappen: [
    {
      titel: 'De LED en zijn weerstand',
      plaats: ['led1', 'r1'],
      simpel: 'LED met de lange poot in f20, korte poot in f19. Weerstand van h20 naar h24.',
    },
    {
      titel: 'LED naar IO26 en de min-rail',
      plaats: ['d1', 'd2'],
      simpel: 'Groene draad van j24 naar IO26, zwarte draad van j19 naar de min-rail.',
    },
    {
      titel: 'Zet de potmeter neer',
      plaats: ['pot1'],
      simpel: 'De drie pootjes in h28, h29 en h30, de draaiknop naar boven.',
    },
    {
      titel: 'De potmeter aansluiten',
      plaats: ['d3', 'd4', 'd5'],
      simpel: 'Linkerpootje naar de min-rail (zwart), middelste naar IO35 (geel), rechterpootje naar de plus-rail (rood).',
      verdieping: 'De buitenste pootjes zijn de twee uiteinden van de weerstand; het middelste is de loper.',
    },
    {
      titel: 'De rails aan het bord',
      plaats: ['d6', 'd7'],
      simpel: 'Min-rail naar GND (zwart), plus-rail naar 3V3 (rood).',
    },
  ],

  code: {
    bestand: '5.8_turn_the_knob.py',
    bron: `from machine import ADC, Pin, PWM
import time

pot = ADC(Pin(35, Pin.IN)) # create an ADC object acting on a pin

# Configure the ADC attenuation to 11dB for full range
pot.atten(pot.ATTN_11DB)

# Create a PWM object
led = PWM(Pin(26), freq=1000)

while True:
    # Read a raw analog value in the range of 0-4095
    value = pot.read()

    # Scale the value to the range of 0-1023 for ESP32 PWM duty cycle
    pwm_value = int(value * 1023 / 4095)

    # Update the LED brightness based on the potentiometer value
    led.duty(pwm_value)

    # Read the voltage in microvolts and convert it to volts
    voltage = pot.read_uv() / 1000000

    # Print the raw value and the voltage
    print(f"value: {value}, Voltage: {voltage}V")

    # Wait for 0.5 seconds before taking the next reading
    time.sleep(0.5)
`,
    idee: {
      kort: { simpel: 'Meet de knop (0–4095), reken dat om naar 0–1023, en geef de LED die felheid. Twee keer per seconde.' },
      stappen: [
        { titel: 'Een meter en een dimmer', regels: [4, 7, 10], simpel: 'Een ADC op pin 35 voor de knop, PWM op pin 26 voor de LED.' },
        { titel: 'Meten en omrekenen', regels: [14, 17, 20], simpel: 'Lees de knop, deel door 4 (ongeveer), en zet de LED.' },
        { titel: 'Laten zien', regels: [23, 26, 29], simpel: 'Reken ook de spanning uit, print allebei, en wacht.' },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'ADC, Pin, PWM en de tijd laden.' },
      { regels: [4], simpel: 'Een spanningsmeter op pin 35.', koppeling: ['esp32:IO35'] },
      { regels: [7], simpel: 'Meet het hele bereik, tot ± 3,3 V.' },
      { regels: [10], simpel: 'PWM op pin 26: de LED kan dimmen.', verdieping: '1000 keer per seconde aan en uit; de duty bepaalt hoe lang hij aan is.', koppeling: ['esp32:IO26'] },
      { regels: [12], simpel: 'Steeds opnieuw.' },
      { regels: [14], simpel: 'Lees de knop: 0 tot 4095.' },
      { regels: [17], simpel: 'Omrekenen naar 0 tot 1023.', verdieping: 'De PWM van de ESP32 telt tot 1023; de ADC tot 4095.' },
      { regels: [20], simpel: 'Zet de LED zo fel.', koppeling: ['stroompad'] },
      { regels: [23], simpel: 'De spanning in volt.', verdieping: 'read_uv() geeft microvolt, al gecorrigeerd voor deze ESP32.' },
      { regels: [26], simpel: 'Print het getal en de spanning.' },
      { regels: [29], simpel: 'Wacht een halve seconde.' },
    ],
  },

  gedrag: { soort: 'analoog', ingang: 'IO35', uitgang: 'IO26' },
  uitvoer: (m) => {
    const v = m.analoog('IO35')
    const volt = Math.round(m.spanning('IO35') * 1000) / 1000
    return [`value: ${v}, Voltage: ${volt}V`]
  },

  verwachting: {
    simpel: 'Draai aan de knop (in de app: het schuifje Draaiknop): de LED wordt feller of zachter, en de Shell print het getal en de spanning.',
  },

  probleemoplossing: [
    {
      symptoom: 'De LED doet niets als je draait',
      controleer: ['Het middelste pootje moet naar IO35, niet een buitenste.', 'Werkt de LED-kring? Zet in de code eens led.duty(1023).'],
    },
    {
      symptoom: 'Het getal springt alleen tussen 0 en 4095',
      controleer: ['De potmeter zit verkeerd: een buitenste pootje zit aan IO35.'],
    },
  ],

  uitdagingen: [
    { titel: 'Andersom', opdracht: 'Laat de LED zachter worden als je de knop opendraait.' },
    { titel: 'Drie standen', opdracht: 'Gebruik de knop als keuzeschakelaar: uit, half en vol.' },
  ],
}
