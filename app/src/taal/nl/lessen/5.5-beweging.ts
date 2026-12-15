import type { Les } from '../../../model/types'

/**
 * Les 5.5 — Beweging zien.
 * Bron: MicroPython-les 5.5 "Detect Human Movement", bedrading afgelezen van `_images/5.5_pir_bb.png`
 * en gecontroleerd met `circuit_5.5_pir.png`.
 */
export const beweging: Les = {
  id: '5.5-beweging',
  nummer: '5.5',
  titel: 'Beweging zien',
  hoofdstuk: 'sensoren',
  duurMinuten: 25,
  leerdoelen: [
    'Hoe een PIR-sensor warmte ziet bewegen',
    'Een interrupt: de ESP32 reageert meteen als een pin verandert',
    'Een vlag onthouden en in de lus afhandelen',
  ],
  missie: {
    simpel:
      'Mensen en dieren geven warmte af, ook als je het niet ziet. De witte koepel van de PIR-sensor vangt die warmte op. Loopt er iemand langs, dan gaat de LED vijf seconden aan, net als een lamp in de gang die vanzelf aanspringt.',
    verdieping:
      'PIR staat voor passief infrarood. Achter de koepel (een fresnellens) zitten twee sensorvlakjes; beweegt er een warm voorwerp, dan zien ze om de beurt meer warmte en wordt OUT HIGH. De code laat een interrupt op de stijgende flank een vlag zetten en zet in de lus de LED 5 s aan.',
  },
  bronAfbeelding: '5.5_pir_bb.png',
  bordKolom: 16,

  onderdelen: [
    { id: 'led1', type: 'led', kleur: 'rood', pootjes: { anode: 'f28', kathode: 'f27' } },
    { id: 'r1', type: 'weerstand', ohm: 220, pootjes: { a: 'h28', b: 'h32' } },
    { id: 'd1', type: 'draad', kleur: 'geel', van: 'j32', naar: 'esp32:IO26' },
    { id: 'd2', type: 'draad', kleur: 'zwart', van: 'j27', naar: 'onder-:27' },
    { id: 'd3', type: 'draad', kleur: 'zwart', van: 'onder-:18', naar: 'esp32:GND' },
    { id: 'd4', type: 'draad', kleur: 'rood', van: 'onder+:16', naar: 'esp32:3V3' },
    { id: 'pir1', type: 'module', model: 'pir' },
    { id: 'd5', type: 'draad', kleur: 'rood', van: 'onder+:39', naar: 'mod:pir:VCC' },
    { id: 'd6', type: 'draad', kleur: 'zwart', van: 'onder-:41', naar: 'mod:pir:GND' },
    { id: 'd7', type: 'draad', kleur: 'blauw', van: 'mod:pir:OUT', naar: 'esp32:IO14' },
  ],
  signalen: [
    { pin: 'IO26', richting: 'uit' },
    { pin: 'IO14', richting: 'in' },
  ],

  bouwstappen: [
    {
      titel: 'De LED en zijn weerstand',
      plaats: ['led1', 'r1'],
      simpel: 'LED met de lange poot in f28, korte poot in f27. Weerstand van h28 naar h32.',
    },
    {
      titel: 'LED naar IO26 en de min-rail',
      plaats: ['d1', 'd2'],
      simpel: 'Gele draad van j32 naar IO26, zwarte draad van j27 naar de min-rail.',
    },
    {
      titel: 'De rails aan het bord',
      plaats: ['d3', 'd4'],
      simpel: 'Min-rail naar GND (zwart), plus-rail naar 3V3 (rood).',
    },
    {
      titel: 'De PIR-sensor aansluiten',
      plaats: ['pir1', 'd5', 'd6', 'd7'],
      simpel: 'VCC aan de plus-rail, GND aan de min-rail, en de middelste pin (OUT) naar IO14.',
      verdieping: 'Op de print staan − S + bij de pinnen: − is GND, S is OUT, + is VCC.',
      valkuil: 'Draai de twee oranje knopjes op de sensor helemaal tegen de klok in: dan reageert hij het best.',
    },
  ],

  code: {
    bestand: '5.5_detect_human_movement.py',
    bron: `import machine
import time

# Define pins
PIR_PIN = 14    # PIR sensor
LED_PIN = 26    # LED

# Initialize the PIR sensor pin as an input pin
pir_sensor = machine.Pin(PIR_PIN, machine.Pin.IN, machine.Pin.PULL_DOWN)
# Initialize the LED pin as an output pin
led = machine.Pin(LED_PIN, machine.Pin.OUT)

# Global flag to indicate motion detected
motion_detected_flag = False

# Function to handle the interrupt
def motion_detected(pin):
    global motion_detected_flag
    print("Motion detected!")
    motion_detected_flag = True

# Attach the interrupt to the PIR sensor pin
pir_sensor.irq(trigger=machine.Pin.IRQ_RISING, handler=motion_detected)

# Main loop
while True:
    if motion_detected_flag:
        led.value(1)  # Turn on the LED
        time.sleep(5)  # Keep the LED on for 5 seconds
        led.value(0)  # Turn off the LED
        motion_detected_flag = False
`,
    idee: {
      kort: {
        simpel: 'De sensor tikt de ESP32 op de schouder zodra hij iets ziet (een interrupt). De ESP32 schrijft dat op een briefje (de vlag) en kijkt in de lus naar het briefje: staat er iets op, dan gaat de LED vijf seconden aan.',
      },
      stappen: [
        { titel: 'Twee pinnen', regels: [5, 6, 9, 11], simpel: 'Pin 14 luistert naar de PIR, pin 26 stuurt de LED.' },
        { titel: 'Het briefje', regels: [14, 17, 18, 19, 20], simpel: 'Een functie die "Motion detected!" print en de vlag op True zet.' },
        { titel: 'Op de schouder tikken', regels: [23], simpel: 'Koppel die functie aan pin 14: hij draait zodra de pin van 0 naar 1 gaat.' },
        { titel: 'De lus', regels: [26, 27, 28, 29, 30, 31], simpel: 'Staat de vlag op True? LED 5 seconden aan, uit, en de vlag weer op False.' },
      ],
      vragen: [
        {
          vraag: 'Waarom zet de functie niet zelf de LED aan?',
          simpel: 'Een interrupt moet heel kort zijn: de ESP32 onderbreekt er alles voor. Vijf seconden wachten doe je in de gewone lus.',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'De modules voor pinnen en tijd laden.' },
      { regels: [5, 6], simpel: 'Welke pin waarvoor is.' },
      {
        regels: [9],
        simpel: 'Pin 14 wordt een ingang.',
        verdieping: 'PULL_DOWN houdt de pin op 0 zolang de PIR niets zegt.',
        koppeling: ['esp32:IO14'],
      },
      { regels: [11], simpel: 'Pin 26 wordt een uitgang voor de LED.', koppeling: ['esp32:IO26'] },
      { regels: [14], simpel: 'De vlag: nog niets gezien.' },
      { regels: [17, 18, 19, 20], simpel: 'Deze functie draait als er beweging is: hij print een melding en zet de vlag.', verdieping: 'global zorgt dat de functie de vlag buiten de functie verandert, niet een kopie.' },
      { regels: [23], simpel: 'Koppel de functie aan pin 14.', verdieping: 'IRQ_RISING: alleen als de pin van LOW naar HIGH gaat.' },
      { regels: [26, 27], simpel: 'Steeds opnieuw: is de vlag gezet?' },
      { regels: [28], simpel: 'LED aan.', koppeling: ['stroompad'] },
      { regels: [29], simpel: 'Vijf seconden wachten.' },
      { regels: [30, 31], simpel: 'LED uit, en de vlag weer neer.' },
    ],
  },

  // Benadering: in de app volgt de LED de sensor; de vijf seconden nalooptijd van de code zie je niet.
  gedrag: { soort: 'volg', ingang: 'IO14', uitgang: 'IO26' },
  uitvoer: (m) => (m.werkt('pir1') && m.digitaal('IO14') ? ['Motion detected!'] : []),

  verwachting: {
    simpel: 'Beweeg voor de sensor (in de app: "Voor de sensor" op beweging): de Shell print Motion detected! en de LED gaat aan. In het echt blijft hij nog vijf seconden branden.',
    verdieping: 'De sensor zelf heeft ook een nalooptijd: OUT blijft een paar seconden hoog. Na het aanzetten heeft hij ± 30 s nodig om te wennen aan de kamer.',
  },

  probleemoplossing: [
    {
      symptoom: 'De LED gaat steeds vanzelf aan',
      controleer: ['Geef de sensor na het aanzetten een halve minuut rust.', 'Een verwarming of zon in de buurt ziet hij ook als warmte.'],
    },
    {
      symptoom: 'Hij reageert nooit',
      controleer: ['Draai beide knopjes tegen de klok in.', 'Kijk of OUT (de middelste pin) naar IO14 gaat.'],
    },
  ],

  uitdagingen: [
    { titel: 'Langer licht', opdracht: 'Laat de LED tien seconden branden in plaats van vijf.' },
    { titel: 'Teller', opdracht: 'Tel hoe vaak er beweging was en print het aantal.' },
  ],
}
