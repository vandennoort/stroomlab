import type { Les } from '../../../model/types'

/**
 * Les 5.13 — Temperatuur en vocht.
 * Bron: MicroPython-les 5.13 "Temperature - Humidity Sensor", bedrading afgelezen van
 * `_images/5.13_dht11_bb.png` en gecontroleerd met `circuit_5.13_dht11.png`. De bron heeft ook een
 * versie met het LCD (5.13_dht11_lcd.py); die laten we hier weg.
 */
export const dht11: Les = {
  id: '5.13-dht11',
  nummer: '5.13',
  titel: 'Temperatuur en vocht',
  hoofdstuk: 'sensoren',
  duurMinuten: 20,
  leerdoelen: [
    'Een sensor met een eigen chipje die getallen doorstuurt over één draad',
    'Een kant-en-klare bibliotheek gebruiken (dht)',
    'Met try en except een fout opvangen',
  ],
  missie: {
    simpel:
      'In dit blauwe kastje zit een thermometer en een vochtmeter, plus een chipje dat alles al uitrekent. Het stuurt de getallen over één draad naar de ESP32. De code vraagt elke seconde: hoe warm, en hoe vochtig?',
    verdieping:
      'De DHT11 meet 0–50 °C (± 2 °C) en 20–90 % relatieve vochtigheid (± 5 %). Op een startsein van de ESP32 stuurt hij 40 bits over DATA: vocht, temperatuur en een controlegetal. De MicroPython-module dht doet dat protocol voor je.',
  },
  bronAfbeelding: '5.13_dht11_bb.png',
  bordKolom: 21,

  onderdelen: [
    { id: 'dht1', type: 'sensor', model: 'dht11', pootjes: { VCC: 'f29', DATA: 'f30', NC: 'f31', GND: 'f32' } },
    { id: 'd1', type: 'draad', kleur: 'rood', van: 'j29', naar: 'esp32:3V3' },
    { id: 'd2', type: 'draad', kleur: 'geel', van: 'j30', naar: 'esp32:IO14' },
    { id: 'd3', type: 'draad', kleur: 'zwart', van: 'j32', naar: 'esp32:GND' },
  ],
  signalen: [{ pin: 'IO14', richting: 'in' }],

  bouwstappen: [
    {
      titel: 'Zet de DHT11 neer',
      plaats: ['dht1'],
      simpel: 'De vier pootjes in f29 tot en met f32, met het rooster naar je toe.',
      verdieping: 'Van links naar rechts: VCC, DATA, NC (niet aangesloten) en GND.',
    },
    {
      titel: 'Drie draden',
      plaats: ['d1', 'd2', 'd3'],
      simpel: 'Rode draad van j29 naar 3V3, gele van j30 naar IO14, zwarte van j32 naar GND.',
      valkuil: 'Het derde pootje (kolom 31) blijft leeg.',
    },
  ],

  code: {
    bestand: '5.13_dht11.py',
    bron: `import dht
import machine
import time

# Initialize the DHT11 sensor and connect it to pin 14
sensor = dht.DHT11(machine.Pin(14))

# Loop indefinitely to continuously measure temperature and humidity
while True:
    try:
        # Measure temperature and humidity
        sensor.measure()

        # Get temperature and humidity values
        temp = sensor.temperature()
        humi = sensor.humidity()

        # Print temperature and humidity
        print("Temperature: {}, Humidity: {}".format(temp, humi))

        # Wait for 1 second between measurements
        time.sleep(1)
    except Exception as e:
        print("Error: ", e)
        time.sleep(1)
`,
    idee: {
      kort: { simpel: 'Elke seconde vraagt de code de sensor om een meting, en print temperatuur en vocht. Gaat het mis, dan print hij de fout en probeert hij het een seconde later opnieuw.' },
      stappen: [
        { titel: 'De sensor op pin 14', regels: [1, 6], simpel: 'De bibliotheek dht kent de DHT11: zeg alleen op welke pin hij zit.' },
        { titel: 'Meten', regels: [12, 15, 16], simpel: 'Vraag om een meting en haal de twee getallen op.' },
        { titel: 'Printen of de fout opvangen', regels: [10, 19, 22, 23, 24, 25], simpel: 'Print ze. Lukt het niet, dan print de code de fout in plaats van te stoppen.' },
      ],
    },
    annotaties: [
      { regels: [1, 2, 3], simpel: 'De bibliotheek voor de DHT11, pinnen en tijd laden.' },
      { regels: [6], simpel: 'De sensor zit op pin 14.', koppeling: ['esp32:IO14'] },
      { regels: [9], simpel: 'Steeds opnieuw.' },
      { regels: [10], simpel: 'Probeer het volgende; gaat er iets mis, ga dan naar except.' },
      { regels: [12], simpel: 'Vraag om een meting.', verdieping: 'De ESP32 houdt DATA even laag als startsein; de sensor antwoordt met 40 bits.' },
      { regels: [15, 16], simpel: 'Haal de temperatuur (°C) en de vochtigheid (%) op.' },
      { regels: [19], simpel: 'Print allebei.' },
      { regels: [22], simpel: 'Wacht een seconde: vaker meten kan de DHT11 niet.' },
      { regels: [23, 24, 25], simpel: 'Ging het mis? Print de fout en wacht.' },
    ],
  },

  gedrag: { soort: 'lees' },
  uitvoer: (m) => (m.werkt('dht1')
    ? [`Temperature: ${Math.round(m.waarde('dht1.temp'))}, Humidity: ${Math.round(m.waarde('dht1.vocht'))}`]
    : ['Error:  [Errno 116] ETIMEDOUT']),

  verwachting: {
    simpel: 'De Shell print elke seconde de temperatuur en de luchtvochtigheid. Adem op de sensor (in de app: de schuifjes): de vochtigheid stijgt.',
  },

  probleemoplossing: [
    {
      symptoom: 'Error: [Errno 116] ETIMEDOUT',
      controleer: ['De sensor antwoordt niet: kijk of DATA (tweede pootje) naar IO14 gaat.', 'VCC en GND verwisseld? Haal meteen de stroom eraf.'],
    },
    {
      symptoom: 'De eerste meting is vreemd',
      controleer: ['Normaal: de sensor heeft een paar metingen nodig om op gang te komen.'],
    },
  ],

  uitdagingen: [
    { titel: 'Op het scherm', opdracht: 'Toon temperatuur en vocht op het LCD uit les 2.6.' },
    { titel: 'Benauwd', opdracht: 'Laat een LED branden als de vochtigheid boven de 70 % komt.' },
  ],
}
