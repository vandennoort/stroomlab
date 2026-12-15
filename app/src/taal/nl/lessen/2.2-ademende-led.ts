import type { Les } from '../../../model/types'
import { halloLed } from './2.1-hallo-led'

/**
 * Les 2.2 — Een LED laten ademen.
 * Bron: MicroPython-les 2.2 "Fading LED". Dezelfde schakeling als 2.1 (de handleiding gebruikt
 * dezelfde tekening, `_images/2.1_hello_led_bb.png`); alleen de code is anders: PWM op IO26.
 */
export const ademendeLed: Les = {
  id: '2.2-ademende-led',
  nummer: '2.2',
  titel: 'Een LED laten ademen',
  hoofdstuk: 'licht',
  duurMinuten: 15,
  leerdoelen: [
    'Wat PWM is: heel snel aan en uit, zodat het lijkt alsof de LED zachter brandt',
    'De duty cycle: welk deel van de tijd de pin aan staat',
    'Met een for-lus een getal stap voor stap laten oplopen en weer laten zakken',
  ],
  missie: {
    simpel:
      'In les 2.1 was de LED aan of uit. Nu laat je hem langzaam feller worden en weer zachter, alsof hij ademt. Op het breadboard verandert er niets: alleen de code is slimmer.',
    verdieping:
      'Een GPIO-pin kent maar twee standen: 3,3 V of 0 V. Met PWM (pulsbreedtemodulatie) schakelt de ESP32 de pin 1000 keer per seconde aan en uit. Hoe groter het deel van de tijd dat hij aan staat (de duty cycle, 0–1023), hoe feller de LED lijkt.',
  },
  bronAfbeelding: '2.1_hello_led_bb.png',

  // Precies dezelfde opbouw als les 2.1.
  onderdelen: halloLed.onderdelen,
  signalen: [{ pin: 'IO26', richting: 'uit' }],

  bouwstappen: [
    {
      titel: 'Zet de LED in het breadboard',
      plaats: ['led1'],
      simpel: 'Lange poot in f26, korte poot in f25. Staat de schakeling van les 2.1 er nog? Dan kun je meteen door naar de code.',
      verdieping: 'Dit is dezelfde schakeling als in les 2.1. Het verschil zit straks alleen in het signaal dat IO26 maakt.',
      valkuil: 'Verkeerd om? Dan blijft hij gewoon uit. Er gaat niets stuk.',
    },
    {
      titel: 'Plaats de weerstand',
      plaats: ['r1'],
      simpel: 'Van h26 naar h30. Welke kant op maakt niet uit.',
      verdieping: '220 Ω houdt de stroom op ongeveer 6 mA als de pin aan staat. Bij PWM is dat ook de stroom tijdens elk "aan"-moment; gemiddeld is het minder.',
    },
    {
      titel: 'Signaaldraad naar IO26',
      plaats: ['d1'],
      simpel: 'Blauwe draad van j30 naar IO26 op het bord.',
      verdieping: 'Bijna alle pinnen van de ESP32 kunnen PWM maken. IO26 is er één van.',
    },
    {
      titel: 'De weg terug naar GND',
      plaats: ['d2', 'd3'],
      simpel: 'Zwarte draad van j25 naar de min-rail, en van de min-rail naar GND op het bord.',
    },
  ],

  code: {
    bestand: '2.2_fading_led.py',
    bron: `# Import the necessary libraries
from machine import Pin, PWM
import time

# Create a PWM object
led = PWM(Pin(26), freq=1000)

while True:
    # Gradually increase brightness
    for duty_cycle in range(0, 1024, 1):
        led.duty(duty_cycle)
        time.sleep(0.01)

    # Gradually decrease brightness
    for duty_cycle in range(1023, -1, -1):
        led.duty(duty_cycle)
        time.sleep(0.01)
`,
    idee: {
      kort: {
        simpel:
          'Je oog is te traag voor de ESP32. Draait hij het kraantje 1000 keer per seconde open en dicht, dan zie je geen geknipper, maar een LED die zachter brandt. Staat het kraantje maar heel even open, dan lijkt de LED zwak; staat het bijna steeds open, dan lijkt hij fel. De code schuift dat verschil langzaam op en weer terug, en zo ademt de LED.',
        verdieping:
          'PWM met een frequentie van 1000 Hz: elke periode duurt 1 ms. led.duty(n) bepaalt hoe lang de pin per periode hoog is, van 0 (nooit) tot 1023 (altijd). De gemiddelde stroom, en dus de helderheid, schaalt mee.',
      },
      stappen: [
        { titel: 'Een PWM-pin maken', regels: [2, 6], simpel: 'Pin 26 wordt geen gewone aan/uit-pin, maar een PWM-pin die 1000 keer per seconde aan en uit gaat.' },
        { titel: 'Feller worden', regels: [10, 11, 12], simpel: 'Tel van 0 tot 1023. Bij elk getal staat de pin iets langer aan, en na elke stap wacht je even.' },
        { titel: 'Zachter worden', regels: [15, 16, 17], simpel: 'Hetzelfde, maar dan terug: van 1023 tot 0. Daarna begint de lus opnieuw.' },
      ],
      vragen: [
        {
          vraag: 'Hoe lang duurt één keer feller worden?',
          simpel: '1024 stapjes van 0,01 seconde: ruim 10 seconden. Schuif je het wachten korter, dan ademt hij sneller.',
          verdieping: '1024 × 0,01 s = 10,24 s, plus een beetje tijd voor de code zelf. Op en neer samen ruim 20 seconden.',
        },
        {
          vraag: 'Waarom zie je de LED niet knipperen?',
          simpel: 'Hij knippert wel, maar 1000 keer per seconde. Je oog ziet dan alleen het gemiddelde.',
          verdieping: 'Boven ongeveer 60–100 Hz versmelt geknipper voor het oog tot een constante helderheid (flikkerfusie).',
        },
      ],
    },
    annotaties: [
      { regels: [2, 3], simpel: 'Uit machine pakken we Pin en PWM, en time voor het wachten.' },
      {
        regels: [6],
        simpel: 'Pin 26 wordt een PWM-pin: 1000 keer per seconde aan en uit.',
        verdieping: 'PWM(Pin(26), freq=1000) zet een PWM-kanaal op GPIO26 met een periode van 1 ms.',
        koppeling: ['esp32:IO26'],
      },
      { regels: [8], simpel: 'Alles hieronder blijft zich eindeloos herhalen.' },
      { regels: [10], simpel: 'Tel van 0 tot en met 1023, steeds één erbij.', verdieping: 'range(0, 1024, 1) stopt vóór 1024, dus de laatste waarde is 1023.' },
      {
        regels: [11],
        simpel: 'Zet de helderheid: hoe hoger het getal, hoe langer de pin per keer aan staat.',
        verdieping: 'duty(n): n/1023 deel van elke periode is de pin hoog. 512 is ongeveer de helft.',
        koppeling: ['stroompad'],
      },
      { regels: [12], simpel: 'Wacht 0,01 seconde, dan de volgende stap.' },
      { regels: [15], simpel: 'Nu terugtellen: van 1023 naar 0.', verdieping: 'range(1023, -1, -1) telt omlaag en stopt vóór -1, dus de laatste waarde is 0.' },
      { regels: [16, 17], simpel: 'Steeds iets zachter, met hetzelfde wachten ertussen.' },
    ],
    speelknoppen: [
      { regel: 12, waarde: 0.01, label: 'Wachten bij feller worden (s)', bereik: [0.001, 0.03], stap: 0.001, gedrag: 'op' },
      { regel: 17, waarde: 0.01, label: 'Wachten bij zachter worden (s)', bereik: [0.001, 0.03], stap: 0.001, gedrag: 'af' },
    ],
  },

  gedrag: { soort: 'adem', pin: 'IO26', stappen: 1024, op: 0.01, af: 0.01 },

  verwachting: {
    simpel: 'De LED wordt in ongeveer 10 seconden langzaam fel en daarna even langzaam weer donker. Dat blijft hij doen.',
    verdieping: 'De duty cycle loopt van 0 naar 1023 en terug, met 10 ms per stap: een volle ademhaling duurt ruim 20 seconden.',
  },

  probleemoplossing: [
    {
      symptoom: 'De LED blijft uit',
      controleer: [
        'Werkt les 2.1 nog met deze schakeling? Zo niet: kijk de LED (lange poot in f26) en de draden na.',
        'De blauwe draad zit niet in IO26.',
      ],
    },
    {
      symptoom: 'De LED knippert of springt in plaats van te ademen',
      controleer: ['Kijk of beide wachttijden (regel 12 en 17) een klein getal zijn, zoals 0.01.', 'Staat er time.sleep(1) in plaats van time.sleep(0.01)? Dan duurt elke stap een seconde.'],
    },
    {
      symptoom: 'Thonny ziet de ESP32 niet',
      controleer: ['Rechtsonder "MicroPython (ESP32)" gekozen?', 'Een USB-kabel die ook data doet (niet alleen opladen)?'],
    },
  ],

  uitdagingen: [
    { titel: 'Hartslag', opdracht: 'Laat de LED twee keer snel opflitsen en dan even rusten, als een hartslag.' },
    { titel: 'Halve kracht', opdracht: 'Laat de LED ademen tussen een kwart en driekwart helderheid, nooit helemaal uit of helemaal aan.' },
    { titel: 'Grotere stappen', opdracht: 'Gebruik range(0, 1024, 8): wat verandert er aan het ademen, en waarom?' },
  ],
}
