import type { Les } from '../../../model/types'

/**
 * Les 6.8 — Plantenwachter.
 * Bron: MicroPython-les 6.8 "Plant Monitor", bedrading afgelezen van
 * `_images/6.8_plant_monitor_l293d_bb.png` en gecontroleerd met `circuit_6.8_plant_monitor_l293d.png`.
 * Rijletters gespiegeld (J → a). De bovenste plus-rail krijgt 3,3 V via kolom 20 (de VCC van de DHT11);
 * de onderste plus-rail is 5 V. De inspringing van de code stond in de handleiding verkeerd; hier hersteld.
 */
export const plantenwachter: Les = {
  id: '6.8-plantenwachter',
  nummer: '6.8',
  titel: 'Plantenwachter',
  hoofdstuk: 'projecten',
  duurMinuten: 60,
  leerdoelen: [
    'Een groter project bouwen uit onderdelen die je al kent',
    'Vier sensoren uitlezen en om de beurt op een scherm zetten',
    'Een pomp aan- en uitzetten met één knop',
  ],
  missie: {
    simpel:
      'Je plant krijgt een eigen wachter. Een scherm laat om de beurt de temperatuur en luchtvochtigheid zien, en hoe nat de aarde is en hoeveel licht er is. Droog? Druk op de knop en de pomp geeft water.',
    verdieping:
      'Alles uit de eerdere lessen samen: de DHT11 (5.13), de bodemvochtsensor (5.9), een LDR (5.7), een knop (5.1), de pomp met de L293D (4.2) en het LCD (2.6). De knop werkt met een interrupt op IO32, dat een interne pull-down heeft.',
  },
  bronAfbeelding: '6.8_plant_monitor_l293d_bb.png',
  bordKolom: 19,

  onderdelen: [
    { id: 'v1', type: 'draad', kleur: 'rood', van: 'onder+:18', naar: 'esp32:5V' },
    { id: 'v2', type: 'draad', kleur: 'zwart', van: 'onder-:19', naar: 'esp32:GND' },

    { id: 'ic1', type: 'chip', model: 'l293d', pin1: 'f9' },
    { id: 'd1', type: 'draad', kleur: 'rood', van: 'a9', naar: 'g9' },
    { id: 'd2', type: 'draad', kleur: 'rood', van: 'j9', naar: 'onder+:9' },
    { id: 'd3', type: 'draad', kleur: 'groen', van: 'g10', naar: 'esp32:IO27' },
    { id: 'd4', type: 'draad', kleur: 'zwart', van: 'j12', naar: 'onder-:12' },
    { id: 'd5', type: 'draad', kleur: 'geel', van: 'g15', naar: 'esp32:IO26' },
    { id: 'd6', type: 'draad', kleur: 'rood', van: 'j16', naar: 'onder+:16' },
    { id: 'p1', type: 'module', model: 'pomp' },
    { id: 'd7', type: 'draad', kleur: 'blauw', van: 'j11', naar: 'mod:pomp:zwart' },
    { id: 'd8', type: 'draad', kleur: 'oranje', van: 'i14', naar: 'mod:pomp:rood' },

    { id: 'dht1', type: 'sensor', model: 'dht11', pootjes: { VCC: 'f20', DATA: 'f21', NC: 'f22', GND: 'f23' } },
    { id: 'd9', type: 'draad', kleur: 'paars', van: 'g20', naar: 'boven+:18' },
    { id: 'd10', type: 'draad', kleur: 'paars', van: 'j20', naar: 'esp32:3V3' },
    { id: 'd11', type: 'draad', kleur: 'blauw', van: 'j21', naar: 'esp32:IO13' },
    { id: 'd12', type: 'draad', kleur: 'zwart', van: 'j23', naar: 'onder-:23' },

    { id: 'knop1', type: 'knop', pootjes: { a1: 'e28', a2: 'f28', b1: 'e30', b2: 'f30' } },
    { id: 'd13', type: 'draad', kleur: 'paars', van: 'a30', naar: 'boven+:30' },
    { id: 'd14', type: 'draad', kleur: 'bruin', van: 'j28', naar: 'esp32:IO32' },

    { id: 'ldr1', type: 'sensor', model: 'ldr', pootjes: { a: 'f35', b: 'f36' } },
    { id: 'd15', type: 'draad', kleur: 'paars', van: 'g36', naar: 'boven+:37' },
    { id: 'd16', type: 'draad', kleur: 'wit', van: 'h35', naar: 'esp32:IO35' },
    { id: 'r1', type: 'weerstand', ohm: 10000, pootjes: { a: 'i35', b: 'onder-:35' } },

    { id: 'vocht1', type: 'module', model: 'grond' },
    { id: 'd17', type: 'draad', kleur: 'paars', van: 'j36', naar: 'mod:grond:VCC' },
    { id: 'd18', type: 'draad', kleur: 'zwart', van: 'mod:grond:GND', naar: 'onder-:37' },
    { id: 'd19', type: 'draad', kleur: 'oranje', van: 'mod:grond:AOUT', naar: 'esp32:IO14' },

    { id: 'lcd1', type: 'module', model: 'lcd1602' },
    { id: 'd20', type: 'draad', kleur: 'zwart', van: 'mod:lcd1602:GND', naar: 'onder-:33' },
    { id: 'd21', type: 'draad', kleur: 'rood', van: 'mod:lcd1602:VCC', naar: 'onder+:31' },
    { id: 'd22', type: 'draad', kleur: 'geel', van: 'mod:lcd1602:SDA', naar: 'esp32:IO21' },
    { id: 'd23', type: 'draad', kleur: 'groen', van: 'mod:lcd1602:SCL', naar: 'esp32:IO22' },
  ],
  signalen: [
    { pin: 'IO27', richting: 'uit' },
    { pin: 'IO26', richting: 'uit' },
    { pin: 'IO13', richting: 'in' },
    { pin: 'IO14', richting: 'in', analoog: true },
    { pin: 'IO35', richting: 'in', analoog: true },
    { pin: 'IO32', richting: 'in', intern: 'neer' },
    { pin: 'IO21', richting: 'uit' },
    { pin: 'IO22', richting: 'uit' },
  ],

  bouwstappen: [
    {
      titel: 'De rails aan het bord',
      plaats: ['v1', 'v2'],
      simpel: 'Onderste plus-rail naar 5V (rood), min-rail naar GND (zwart).',
      verdieping: 'De bovenste plus-rail krijgt straks 3,3 V. Zo heb je beide spanningen bij de hand: 5 V voor de pomp en het LCD, 3,3 V voor de sensoren.',
    },
    {
      titel: 'De motorchip',
      plaats: ['ic1', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6'],
      simpel: 'De L293D over het middenkanaal, inkeping naar links, pootjes in kolom 9 tot en met 16. Rood van a9 naar g9 en van j9 naar de plus-rail. Groen van g10 naar IO27, zwart van j12 naar de min-rail, geel van g15 naar IO26, rood van j16 naar de plus-rail.',
      verdieping: 'Net als in 4.2: VCC1 (a9), EN12 (j9) en VCC2 (j16) aan 5 V, 1A aan IO27, 2A aan IO26.',
    },
    {
      titel: 'De pomp',
      plaats: ['p1', 'd7', 'd8'],
      simpel: 'Blauw van j11 naar de zwarte draad van de pomp, oranje van i14 naar de rode.',
      verdieping: 'j11 is uitgang 1Y, i14 uitgang 2Y.',
      valkuil: 'De pomp heeft het batterijpakket nodig: steek het in en zet het schuifje op het uitbreidingsbord op ON. Houd water ver van de elektronica.',
    },
    {
      titel: 'De temperatuursensor',
      plaats: ['dht1', 'd9', 'd10', 'd11', 'd12'],
      simpel: 'De DHT11 met het rooster naar je toe in f20 tot en met f23. Paars van g20 naar de bovenste plus-rail en van j20 naar 3V3. Blauw van j21 naar IO13, zwart van j23 naar de min-rail.',
      verdieping: 'Kolom 20 brengt 3,3 V naar de DHT11 én naar de bovenste plus-rail, voor de knop en de lichtsensor.',
    },
    {
      titel: 'De knop',
      plaats: ['knop1', 'd13', 'd14'],
      simpel: 'De knop over het middenkanaal in kolom 28 en 30. Paars van a30 naar de bovenste plus-rail, bruin van j28 naar IO32.',
      verdieping: 'Geen weerstand: IO32 heeft binnenin een pull-down. Los leest hij 0, ingedrukt 1.',
    },
    {
      titel: 'De lichtsensor',
      plaats: ['ldr1', 'd15', 'd16', 'r1'],
      simpel: 'De LDR in f35 en f36. Paars van g36 naar de bovenste plus-rail, wit van h35 naar IO35, en 10 kΩ van i35 naar de min-rail.',
      verdieping: 'Andersom dan in 5.7: de LDR zit nu aan de plus. Meer licht geeft hier een hoger getal.',
    },
    {
      titel: 'De bodemvochtsensor',
      plaats: ['vocht1', 'd17', 'd18', 'd19'],
      simpel: 'VCC naar j36 (paars, 3,3 V), GND naar de min-rail (zwart), AOUT naar IO14 (oranje).',
    },
    {
      titel: 'Het LCD',
      plaats: ['lcd1', 'd20', 'd21', 'd22', 'd23'],
      simpel: 'GND naar de min-rail, VCC naar de onderste plus-rail, SDA naar IO21 (geel), SCL naar IO22 (groen).',
    },
  ],

  code: {
    bestand: '6.8_plant_monitor.py',
    bron: `from machine import ADC, Pin
import time
import dht
from lcd1602 import LCD

# DHT11
dht11 = dht.DHT11(Pin(13))

# Soil moisture
moisture_pin = ADC(Pin(14))
moisture_pin.atten(ADC.ATTN_11DB)

# Photoresistor
photoresistor = ADC(Pin(35))
photoresistor.atten(ADC.ATTN_11DB)

# Button and pump
button = Pin(32, Pin.IN)

motor1A = Pin(27, Pin.OUT)
motor2A = Pin(26, Pin.OUT)

# I2C LCD1602 setup
lcd = LCD()

# Rotate the pump
def rotate():
    motor1A.value(1)
    motor2A.value(0)

# Stop the pump
def stop():
    motor1A.value(0)
    motor2A.value(0)

button_state = False

# Define the button callback function to toggle the button state
def button_callback(pin):
    global button_state
    button_state = not button_state

# Attach the button callback function to the rising edge of the button pin
button.irq(trigger=Pin.IRQ_RISING, handler=button_callback)

page = 0
temp = 0
humi = 0

try:
    while True:

        # If the button is pressed and button state is True
        if button_state:
            print("rotate")
            rotate()

        # If the button is pressed again and button state is False
        if not button_state:
            print("stop")
            stop()
        time.sleep(2)

        # Clear the LCD display
        lcd.clear()

        # Toggle the value of the page variable between 0 and 1
        page=(page+1)%2

        # When page is 1, display temperature and humidity on the LCD1602
        if page is 1:
            try:
                # Measure temperature and humidity
                dht11.measure()

                # Get temperature and humidity values
                temp = dht11.temperature()
                humi = dht11.humidity()
            except Exception as e:
                print("Error: ", e)

            # Display temperature and humidity
            lcd.write(0, 0, "Temp: {}\\xDFC".format(temp))
            lcd.write(0, 1, "Humi: {}%".format(humi))

        # If page is 0, display the soil moisture and light
        else:
            light = photoresistor.read()
            moisture = moisture_pin.read()

            # Clear the LCD display
            lcd.clear()

            # Display the value of soil moisture and light
            lcd.write(0, 0, f"Moisture: {moisture}")
            lcd.write(0, 1, f"Light: {light}")

except KeyboardInterrupt:
    # Stop the motor when KeyboardInterrupt is caught
    stop()
`,
    idee: {
      kort: {
        simpel: 'Elke 2 seconden: zet de pomp aan of uit, en laat afwisselend de temperatuur en luchtvochtigheid, of het bodemvocht en het licht zien. De knop zet de pomp aan of uit.',
        verdieping: 'De knop zet alleen button_state om (via een interrupt). Pas bij het begin van de volgende ronde zet de lus de pomp echt aan of uit: dat kan tot 2 seconden duren.',
      },
      stappen: [
        { titel: 'Sensoren, knop en pomp', regels: [7, 10, 11, 14, 15, 18, 20, 21, 24], simpel: 'DHT11 op IO13, bodemvocht op IO14, licht op IO35, de knop op IO32, de pomp op IO27 en IO26, en het LCD.' },
        { titel: 'Pomp aan en uit', regels: [27, 28, 29, 32, 33, 34], simpel: 'rotate zet 1A hoog en 2A laag: de pomp draait. stop zet beide laag.' },
        { titel: 'De knop', regels: [36, 39, 40, 41, 44], simpel: 'Elke keer dat IO32 van 0 naar 1 gaat (indrukken), draait button_state om.' },
        { titel: 'Elke 2 seconden', regels: [51, 54, 55, 56, 59, 60, 61, 62], simpel: 'Pomp aan of uit volgens button_state, en wachten.' },
        { titel: 'Twee schermen om de beurt', regels: [65, 68, 71, 74, 77, 78, 83, 84, 88, 89, 95, 96], simpel: 'page wisselt tussen 1 en 0: temperatuur en vocht, of bodemvocht en licht.' },
      ],
      vragen: [
        {
          vraag: 'Waarom gaat de pomp niet meteen aan?',
          simpel: 'De knop verandert alleen button_state. De lus kijkt daar maar eens per 2 seconden naar.',
        },
        {
          vraag: 'Wat is \\xDF?',
          simpel: 'De code voor het graden-teken (°) op dit LCD.',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2, 3, 4], simpel: 'Pinnen, ADC, tijd, de DHT11 en het LCD laden.' },
      { regels: [7], simpel: 'De DHT11 op IO13.', koppeling: ['esp32:IO13'] },
      { regels: [10, 11], simpel: 'Een ADC op IO14 voor de bodemvochtsensor.', koppeling: ['esp32:IO14'] },
      { regels: [14, 15], simpel: 'Een ADC op IO35 voor de lichtsensor.', koppeling: ['esp32:IO35'] },
      { regels: [18], simpel: 'IO32 wordt een ingang voor de knop.', koppeling: ['esp32:IO32'] },
      { regels: [20, 21], simpel: 'Twee uitgangen naar de motorchip: 1A en 2A.', koppeling: ['esp32:IO27', 'esp32:IO26'] },
      { regels: [24], simpel: 'Maak het LCD klaar.' },
      { regels: [27, 28, 29], simpel: 'Pomp aan: 1A hoog, 2A laag.', koppeling: ['stroompad'] },
      { regels: [32, 33, 34], simpel: 'Pomp uit: beide laag.' },
      { regels: [36], simpel: 'Begin met de pomp uit.' },
      { regels: [39, 40, 41], simpel: 'Bij een druk: button_state draait om.' },
      { regels: [44], simpel: 'Koppel die functie aan het moment dat IO32 van 0 naar 1 gaat.' },
      { regels: [46, 47, 48], simpel: 'Welk scherm, en de laatste temperatuur en luchtvochtigheid.' },
      { regels: [50, 51], simpel: 'Steeds opnieuw, tot je het programma stopt.' },
      { regels: [54, 55, 56], simpel: 'Pomp aan? Print "rotate" en laat hem draaien.' },
      { regels: [59, 60, 61], simpel: 'Pomp uit? Print "stop" en zet hem stil.' },
      { regels: [62], simpel: 'Wacht 2 seconden.' },
      { regels: [65], simpel: 'Maak het scherm leeg.' },
      { regels: [68], simpel: 'Wissel van scherm: 0 wordt 1, 1 wordt 0.' },
      { regels: [71, 72, 74, 77, 78], simpel: 'Scherm 1: meet temperatuur en luchtvochtigheid.' },
      { regels: [79, 80], simpel: 'Lukt het meten niet, print dan de fout. De oude waarden blijven staan.' },
      { regels: [83, 84], simpel: 'Zet temperatuur en luchtvochtigheid op het scherm.' },
      { regels: [87, 88, 89], simpel: 'Scherm 0: lees het licht en het bodemvocht (0–4095).' },
      { regels: [92, 95, 96], simpel: 'Zet ze op het scherm.' },
      { regels: [98, 100], simpel: 'Stop je het programma, dan gaat de pomp uit.' },
    ],
  },

  gedrag: {
    soort: 'programma',
    tikMs: 100,
    start: { aan: 0, pomp: 0, knop: 0, pagina: 0, temp: 0, vocht: 0, fout: 0, scherm: -1 },
    stap(m, g, ms) {
      // De interrupt: van 0 naar 1 op IO32 (indrukken) draait button_state om.
      const knop = m.digitaal('IO32')
      if (g.knop === 0 && knop === 1) g.aan = g.aan ? 0 : 1
      g.knop = knop
      if (ms % 2000 === 0) {
        // Einde van de 2 seconden: scherm wisselen en vullen (regel 65–96)…
        if (ms > 0) {
          g.pagina = (g.pagina + 1) % 2
          if (g.pagina === 1) {
            g.fout = m.werkt('dht1') ? 0 : 1
            if (!g.fout) {
              g.temp = m.waarde('dht1.temp')
              g.vocht = m.waarde('dht1.vocht')
            }
          }
          g.scherm = g.pagina
        }
        // …en het begin van de volgende ronde: de pomp (regel 54–61).
        g.pomp = g.aan
      }
      const regels = g.scherm === 1 ? [`Temp: ${g.temp}°C`, `Humi: ${g.vocht}%`]
        : g.scherm === 0 ? [`Moisture: ${m.analoog('IO14')}`, `Light: ${m.analoog('IO35')}`]
        : ['', '']
      const print = [...(g.scherm === 1 && g.fout ? ['Error:  [Errno 116] ETIMEDOUT'] : []), g.pomp ? 'rotate' : 'stop']
      return { hoog: g.pomp ? ['IO27'] : [], modules: { lcd1: { regels } }, print }
    },
  },

  verwachting: {
    simpel: 'Het scherm wisselt elke 2 seconden: "Temp" en "Humi", dan "Moisture" en "Light". Druk op de knop en binnen 2 seconden gaat de pomp aan; nog een keer drukken en hij stopt.',
    verdieping: 'De bodemvochtsensor geeft een lager getal als de aarde natter is. De lichtsensor zit hier aan de plus: meer licht geeft een hoger getal.',
  },

  probleemoplossing: [
    {
      symptoom: 'De pomp draait niet',
      controleer: [
        'Het batterijpakket zit erin en het schuifje op het uitbreidingsbord staat op ON.',
        'a9 en g9 zijn verbonden, en j9 en j16 zitten aan de onderste plus-rail.',
        'Je hebt na het drukken minder dan 2 seconden gewacht.',
      ],
    },
    {
      symptoom: 'In de Shell staat "Error: [Errno 116] ETIMEDOUT"',
      controleer: ['De DHT11 krijgt geen 3,3 V, of de blauwe draad zit niet op IO13.'],
    },
    {
      symptoom: 'Het scherm blijft leeg',
      controleer: ['lcd1602.py staat niet op de ESP32.', 'Draai aan het blauwe knopje achter op het LCD (contrast).'],
    },
  ],

  uitdagingen: [
    { titel: 'Automatisch water', opdracht: 'Laat de pomp vanzelf 3 seconden lopen als het bodemvocht boven een grens komt (droge aarde).' },
    { titel: 'Nachtrust', opdracht: 'Zet het scherm uit (lcd.clear()) als het donker is.' },
  ],
}
