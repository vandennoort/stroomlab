import type { Les } from '../../../model/types'

/**
 * Les 6.3 — Licht-theremin.
 * Bron: MicroPython-les 6.3 "Light Theremin", bedrading afgelezen van `_images/6.3_theremin_bb.png`
 * en gecontroleerd met `circuit_6.3_light_theremin.png`. De tekening heeft rij J bovenaan; hier staat
 * rij a bovenaan, dus de rijletters zijn gespiegeld (J → a, A → j). Kolommen zijn gelijk.
 */
export const theremin: Les = {
  id: '6.3-theremin',
  nummer: '6.3',
  titel: 'Licht-theremin',
  hoofdstuk: 'projecten',
  duurMinuten: 35,
  leerdoelen: [
    'Een sensor ijken: eerst meten wat de kleinste en grootste waarde is',
    'Een getal van het ene bereik naar het andere omrekenen',
    'Licht omzetten in geluid',
  ],
  missie: {
    simpel:
      'Een theremin is een muziekinstrument dat je speelt zonder het aan te raken. Deze versie luistert naar licht: beweeg je hand boven de lichtsensor en de zoemer speelt hogere of lagere tonen.',
    verdieping:
      'De eerste vijf seconden ijkt de code de lichtsensor: de LED brandt en de code onthoudt de laagste en hoogste waarde die hij meet. Daarna rekent interval_mapping elke meting om naar een toon tussen 50 en 6000 Hz.',
  },
  bronAfbeelding: '6.3_theremin_bb.png',
  bordKolom: 13,

  onderdelen: [
    { id: 'v1', type: 'draad', kleur: 'zwart', van: 'onder-:11', naar: 'esp32:GND' },
    { id: 'v2', type: 'draad', kleur: 'rood', van: 'onder+:33', naar: 'esp32:3V3' },

    { id: 't1', type: 'transistor', pootjes: { e: 'b12', b: 'b13', c: 'b14' } },
    { id: 'd1', type: 'draad', kleur: 'zwart', van: 'e12', naar: 'onder-:12' },
    { id: 'r1', type: 'weerstand', ohm: 1000, pootjes: { a: 'g13', b: 'e13' } },
    { id: 'd2', type: 'draad', kleur: 'blauw', van: 'j13', naar: 'esp32:IO13' },
    { id: 'z1', type: 'zoemer', soort: 'passief', pootjes: { plus: 'b18', min: 'b16' } },
    { id: 'd3', type: 'draad', kleur: 'cyaan', van: 'e14', naar: 'e16' },
    { id: 'd4', type: 'draad', kleur: 'rood', van: 'e18', naar: 'onder+:18' },

    { id: 'led1', type: 'led', kleur: 'rood', pootjes: { anode: 'f25', kathode: 'f24' } },
    { id: 'r2', type: 'weerstand', ohm: 220, pootjes: { a: 'h21', b: 'h25' } },
    { id: 'd5', type: 'draad', kleur: 'geel', van: 'j21', naar: 'esp32:IO26' },
    { id: 'd6', type: 'draad', kleur: 'zwart', van: 'j24', naar: 'onder-:24' },

    { id: 'ldr1', type: 'sensor', model: 'ldr', pootjes: { a: 'f28', b: 'f29' } },
    { id: 'd7', type: 'draad', kleur: 'zwart', van: 'j28', naar: 'onder-:28' },
    { id: 'd8', type: 'draad', kleur: 'paars', van: 'i29', naar: 'esp32:IO35' },
    { id: 'r3', type: 'weerstand', ohm: 10000, pootjes: { a: 'j29', b: 'onder+:29' } },
  ],
  signalen: [
    { pin: 'IO13', richting: 'uit' },
    { pin: 'IO26', richting: 'uit' },
    { pin: 'IO35', richting: 'in', analoog: true },
  ],

  bouwstappen: [
    {
      titel: 'De rails aan het bord',
      plaats: ['v1', 'v2'],
      simpel: 'Min-rail naar GND (zwart), plus-rail naar 3V3 (rood).',
    },
    {
      titel: 'Transistor en zoemer',
      plaats: ['t1', 'd1', 'r1', 'd2', 'z1', 'd3', 'd4'],
      simpel: 'De S8050 met de platte kant naar je toe in b12, b13 en b14. De passieve zoemer met de min in b16 en de plus in b18. Zwart van e12 naar de min-rail, 1 kΩ van e13 naar g13, blauw van j13 naar IO13, een kort draadje van e14 naar e16 en rood van e18 naar de plus-rail.',
      verdieping: 'Dezelfde zoemerschakeling als in 3.2: IO13 stuurt via 1 kΩ de basis, de collector trekt de min van de zoemer naar GND.',
      valkuil: 'Pak de passieve zoemer (groen printje aan de achterkant). De actieve kent maar één toon.',
    },
    {
      titel: 'De ijk-LED',
      plaats: ['led1', 'r2', 'd5', 'd6'],
      simpel: 'LED met de lange poot in f25 en de korte in f24. 220 Ω van h21 naar h25, geel van j21 naar IO26, zwart van j24 naar de min-rail.',
    },
    {
      titel: 'De lichtsensor',
      plaats: ['ldr1', 'd7', 'd8', 'r3'],
      simpel: 'De LDR in f28 en f29. Zwart van j28 naar de min-rail, paars van i29 naar IO35, en 10 kΩ van j29 naar de plus-rail.',
      verdieping: 'Dezelfde spanningsdeler als in 5.7: meer licht geeft een lager getal.',
    },
  ],

  code: {
    bestand: '6.3_light_theremin.py',
    bron: `from machine import Pin, PWM, ADC
import time

# Initialize LED pin
led = Pin(26, Pin.OUT)

# Initialize light sensor
sensor = ADC(Pin(35))
sensor.atten(ADC.ATTN_11DB)

# Initialize buzzer
buzzer = PWM(Pin(13), freq=440, duty=0)

light_low=4095
light_high=0

# Map the interval of input values to output values
def interval_mapping(x, in_min, in_max, out_min, out_max):
    return (x - in_min) * (out_max - out_min) / (in_max - in_min) + out_min

# Create a tone using the specified pin, frequency, and duration
def tone(pin,frequency,duration):
    pin.freq(frequency)
    pin.duty(512)
    time.sleep_ms(duration)
    pin.duty(0)

# Calibrate the photoresistor's maximum and minimum values in 5 seconds.
timer_init_start = time.ticks_ms()
led.value(1) # turn on the LED
while time.ticks_diff(time.ticks_ms(), timer_init_start)<5000:
    light_value = sensor.read()
    if light_value > light_high:
        light_high = light_value
    if light_value < light_low:
        light_low = light_value
led.value(0) # turn off the LED

# Play the tones based on the light values
while True:
    light_value  = sensor.read()
    pitch = int(interval_mapping(light_value,light_low,light_high,50,6000))
    if pitch > 50 :
        tone(buzzer,pitch,20)
    time.sleep_ms(10)
`,
    idee: {
      kort: {
        simpel: 'Eerst vijf seconden ijken: de LED brandt, en jij beweegt je hand boven de sensor. De code onthoudt het donkerste en het lichtste. Daarna wordt elk lichtniveau een toon.',
        verdieping: 'interval_mapping is een rechte lijn: light_low wordt 50 Hz, light_high wordt 6000 Hz, en alles daartussen naar verhouding. Een meting buiten het geijkte bereik geeft een toon buiten 50–6000 Hz.',
      },
      stappen: [
        { titel: 'LED, sensor en zoemer', regels: [5, 8, 9, 12], simpel: 'De LED aan IO26, de lichtsensor aan IO35, de zoemer aan IO13.' },
        { titel: 'Omrekenen en piepen', regels: [18, 19, 22, 23, 24, 25, 26], simpel: 'Twee functies: een getal omrekenen naar een ander bereik, en een korte toon spelen.' },
        { titel: 'Vijf seconden ijken', regels: [29, 30, 31, 32, 33, 34, 35, 36, 37], simpel: 'LED aan. Vijf seconden lang: is de meting lager of hoger dan wat we kenden? Onthoud hem. Dan LED uit.' },
        { titel: 'Spelen', regels: [40, 41, 42, 43, 44, 45], simpel: 'Meet het licht, reken het om naar een toon en speel die 20 ms. Steeds opnieuw.' },
      ],
      vragen: [
        {
          vraag: 'Wat gebeurt er als je tijdens het ijken niets beweegt?',
          simpel: 'Dan zijn het donkerste en het lichtste hetzelfde getal. interval_mapping deelt dan door nul, en het programma stopt met een foutmelding.',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'Pinnen, PWM, de ADC en tijd laden.' },
      { regels: [5], simpel: 'IO26 wordt een uitgang voor de LED.', koppeling: ['esp32:IO26'] },
      { regels: [8, 9], simpel: 'Een ADC op IO35 voor de lichtsensor, met bereik tot ± 3,3 V.', koppeling: ['esp32:IO35'] },
      { regels: [12], simpel: 'PWM op IO13 voor de zoemer, eerst stil (duty 0).', koppeling: ['esp32:IO13'] },
      { regels: [14, 15], simpel: 'Begin met het donkerste op 4095 en het lichtste op 0, zodat elke echte meting ze verbetert.' },
      { regels: [18, 19], simpel: 'Reken x om van het ene bereik (in_min–in_max) naar het andere (out_min–out_max).' },
      { regels: [22, 23, 24, 25, 26], simpel: 'Speel een toon: stel de frequentie in, zet hem aan, wacht, en weer uit.' },
      { regels: [29], simpel: 'Onthoud wanneer het ijken begint.' },
      { regels: [30], simpel: 'LED aan: nu ijken.', koppeling: ['stroompad'] },
      { regels: [31], simpel: 'Herhaal zolang er nog geen 5000 ms voorbij zijn.' },
      { regels: [32, 33, 34, 35, 36], simpel: 'Meet, en onthoud de hoogste en de laagste meting.' },
      { regels: [37], simpel: 'LED uit: klaar met ijken.' },
      { regels: [40, 41], simpel: 'Steeds opnieuw: meet het licht.' },
      { regels: [42], simpel: 'Reken het licht om naar een toon tussen 50 en 6000 Hz.' },
      { regels: [43, 44], simpel: 'Hoger dan 50 Hz? Speel hem 20 ms.' },
      { regels: [45], simpel: 'Wacht 10 ms.' },
    ],
  },

  gedrag: {
    soort: 'programma',
    tikMs: 100,
    start: { laag: 4095, hoog: 0, fout: 0 },
    stap(m, g, ms) {
      if (g.fout) return { print: ['Traceback (most recent call last):', 'ZeroDivisionError: divide by zero'] }
      const licht = m.analoog('IO35')
      // Vijf seconden ijken, met de LED aan (regel 29–37).
      if (ms < 5000) {
        g.hoog = Math.max(g.hoog, licht)
        g.laag = Math.min(g.laag, licht)
        return { hoog: ['IO26'] }
      }
      if (g.hoog === g.laag) {
        g.fout = 1
        return { print: ['Traceback (most recent call last):', 'ZeroDivisionError: divide by zero'] }
      }
      const toon = Math.trunc(((licht - g.laag) * (6000 - 50)) / (g.hoog - g.laag) + 50)
      return toon > 50 ? { pwm: { IO13: 0.5 }, toon } : {}
    },
  },

  verwachting: {
    simpel: 'Eerst brandt de LED vijf seconden: beweeg dan je hand boven de sensor (in de app: schuif het licht heen en weer). Daarna gaat de LED uit en piept de zoemer: hoe meer licht, hoe lager de toon.',
    verdieping: 'Beweeg je tijdens het ijken niets, dan stopt het programma met ZeroDivisionError: delen door nul. Druk dan opnieuw op Run.',
  },

  probleemoplossing: [
    {
      symptoom: 'Je hoort niets',
      controleer: [
        'Het programma is gestopt met ZeroDivisionError: tijdens het ijken veranderde het licht niet.',
        'De transistor zit andersom: de platte kant hoort naar je toe.',
        'Je gebruikt de actieve zoemer.',
      ],
    },
    {
      symptoom: 'De toon verandert nauwelijks',
      controleer: ['Je hebt tijdens het ijken je hand niet ver genoeg weg gehaald of niet dicht genoeg bij gehouden. Start opnieuw.'],
    },
  ],

  uitdagingen: [
    { titel: 'Omgekeerd', opdracht: 'Laat de toon juist hoger worden als er meer licht is.' },
    { titel: 'Toonladder', opdracht: 'Speel alleen echte noten (C, D, E, …): rond de toon af naar de dichtstbijzijnde noot uit een lijst.' },
  ],
}
