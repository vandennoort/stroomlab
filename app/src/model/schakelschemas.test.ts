/**
 * Klopt de bedrading met het schakelschema uit de handleiding?
 *
 * Per les staat hier de netlijst zoals die uit `_images/circuit_<les>.png` is afgelezen: welke
 * pootjes en bordpinnen met elkaar verbonden zijn. Die moet precies gelijk zijn aan de netten die de
 * analyse uit de breadboardplaatsing berekent. Zo controleert het schema de breadboardtekening:
 * twee onafhankelijke bronnen. Draden tellen niet mee; netten met maar één pootje (een vrije pin) ook niet.
 */
import { describe, expect, it } from 'vitest'
import { LESSEN } from '../lessen'
import { analyseer } from './netten'
import type { Les } from './types'

/** IO14 → 1 kΩ → basis; 3,3 V → zoemer → collector; emitter → GND. */
const ZOEMER_KRING = [['IO14', 'r1.a'], ['r1.b', 't1.b'], ['3V3', 'z1.plus'], ['z1.min', 't1.c'], ['GND', 't1.e']]

/** L293D: 5 V naar VCC1, VCC2 en EN12; GND (vier pinnen, binnenin verbonden); IO13 → 1A, IO14 → 2A; de motor tussen 1Y en 2Y. */
const motorKring = (m: string, a: string, b: string) => [
  ['5V', 'ic1.VCC1', 'ic1.VCC2', 'ic1.EN12'], ['GND', 'ic1.GND4', 'ic1.GND5', 'ic1.GND12', 'ic1.GND13'],
  ['IO13', 'ic1.1A'], ['IO14', 'ic1.2A'], ['ic1.1Y', `${m}.${a}`], ['ic1.2Y', `${m}.${b}`],
]

const LED_KRING = [['IO26', 'r1.a'], ['r1.b', 'led1.anode'], ['GND', 'led1.kathode']]

interface Schakelschema {
  bron: string
  netten: string[][]
  /** Weerstandswaarden zoals in het schema. */
  ohm?: Record<string, number>
}

const R220 = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, 220]))

const SCHAKELSCHEMAS: Record<string, Schakelschema> = {
  '2.1': { bron: 'circuit_2.1_led.png', netten: LED_KRING, ohm: R220('r1') },
  '2.2': { bron: 'circuit_2.1_led.png', netten: LED_KRING, ohm: R220('r1') },
  '2.3': {
    bron: 'circuit_2.3_rgb.png',
    netten: [
      ['IO27', 'r1.b'], ['r1.a', 'rgb1.rood'],
      ['IO26', 'r2.b'], ['r2.a', 'rgb1.groen'],
      ['IO25', 'r3.b'], ['r3.a', 'rgb1.blauw'],
      ['GND', 'rgb1.kathode'],
    ],
    ohm: R220('r1', 'r2', 'r3'),
  },
  '2.4': {
    bron: 'circuit_2.4_74hc595_led.png',
    netten: [
      ['3V3', 'ic1.VCC', 'ic1.MR'],
      ['GND', 'ic1.GND', 'ic1.OE', ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `led${i}.kathode`)],
      ['IO25', 'ic1.DS'], ['IO27', 'ic1.STcp'], ['IO26', 'ic1.SHcp'],
      ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((q) => [[`ic1.Q${q}`, `r${q + 1}.b`], [`r${q + 1}.a`, `led${q + 1}.anode`]]),
    ],
    ohm: R220('r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8'),
  },
  '2.5': {
    bron: 'circuit_2.5_74hc595_7_segment.png',
    netten: [
      ['3V3', 'ic1.VCC', 'ic1.MR'],
      ['GND', 'ic1.GND', 'ic1.OE', 'r1.a'],
      ['r1.b', 'seg1.com1', 'seg1.com2'],
      ['IO25', 'ic1.DS'], ['IO27', 'ic1.STcp'], ['IO26', 'ic1.SHcp'],
      ['ic1.Q0', 'seg1.a'], ['ic1.Q1', 'seg1.b'], ['ic1.Q2', 'seg1.c'], ['ic1.Q3', 'seg1.d'],
      ['ic1.Q4', 'seg1.e'], ['ic1.Q5', 'seg1.f'], ['ic1.Q6', 'seg1.g'], ['ic1.Q7', 'seg1.dp'],
    ],
    ohm: R220('r1'),
  },
  '2.6': {
    bron: 'circuit_2.6_lcd.png',
    netten: [['GND', 'lcd1.GND'], ['5V', 'lcd1.VCC'], ['IO21', 'lcd1.SDA'], ['IO22', 'lcd1.SCL']],
  },
  '2.7': {
    bron: 'circuit_2.7_ws2812.png',
    netten: [['GND', 'strip1.GND'], ['IO14', 'strip1.DIN'], ['5V', 'strip1.5V']],
  },
  '3.1': { bron: 'circuit_3.1_buzzer.png', netten: ZOEMER_KRING, ohm: { r1: 1000 } },
  '3.2': { bron: 'circuit_3.1_buzzer.png', netten: ZOEMER_KRING, ohm: { r1: 1000 } },
  '4.1': { bron: 'circuit_4.1_motor_l293d.png', netten: motorKring('m1', 'A', 'B') },
  '4.2': { bron: 'circuit_4.1_motor_l293d.png', netten: motorKring('p1', 'zwart', 'rood') },
  '4.3': {
    bron: 'circuit_4.3_servo.png',
    netten: [['IO25', 's1.SIG'], ['5V', 's1.VCC'], ['GND', 's1.GND']],
  },
  '5.1': {
    bron: 'circuit_5.1_button.png',
    netten: [
      ['IO26', 'r2.b'], ['r2.a', 'led1.anode'], ['GND', 'led1.kathode', 'r1.a'],
      ['3V3', 'knop1.b1', 'knop1.b2'], ['IO14', 'knop1.a1', 'knop1.a2', 'r1.b'],
    ],
    ohm: { r1: 10_000, r2: 220 },
  },
  '5.2': {
    bron: 'circuit_5.2_tilt.png',
    netten: [
      ['IO26', 'r2.b'], ['r2.a', 'led1.anode'], ['GND', 'led1.kathode', 'r1.b'],
      ['3V3', 'kantel1.b'], ['IO14', 'kantel1.a', 'r1.a'],
    ],
    ohm: { r1: 10_000, r2: 220 },
  },
  // De bedradingstekening zet VCC op 5V, het schema op 3,3 V; we volgen het schema (zie de les).
  '5.3': { bron: 'circuit_5.3_avoid.png', netten: [['IO14', 'obst1.OUT'], ['GND', 'obst1.GND'], ['3V3', 'obst1.VCC']] },
  '5.4': { bron: 'circuit_5.4_line.png', netten: [['GND', 'lijn1.G'], ['3V3', 'lijn1.V+'], ['IO14', 'lijn1.S']] },
  '5.5': {
    bron: 'circuit_5.5_pir.png',
    netten: [
      ['IO26', 'r1.b'], ['r1.a', 'led1.anode'], ['GND', 'led1.kathode', 'pir1.GND'],
      ['3V3', 'pir1.VCC'], ['IO14', 'pir1.OUT'],
    ],
    ohm: R220('r1'),
  },
  '5.6': {
    bron: 'circuit_5.6_S8050.png',
    netten: [
      ['IO14', 'knop1.a1', 'knop1.a2', 'r1.a'], ['3V3', 'knop1.b1', 'knop1.b2', 'r3.b'], ['GND', 'r1.b', 'q1.e'],
      ['IO26', 'r2.b'], ['r2.a', 'q1.b'], ['r3.a', 'led1.anode'], ['led1.kathode', 'q1.c'],
    ],
    ohm: { r1: 10_000, r2: 1000, r3: 220 },
  },
  '5.7': {
    bron: 'circuit_5.7_photoresistor.png',
    netten: [['GND', 'ldr1.a'], ['IO35', 'ldr1.b', 'r1.a'], ['3V3', 'r1.b']],
    ohm: { r1: 10_000 },
  },
  '5.8': {
    bron: 'circuit_5.8_potentiometer.png',
    netten: [
      ['GND', 'pot1.a', 'led1.kathode'], ['3V3', 'pot1.b'], ['IO35', 'pot1.w'],
      ['IO26', 'r1.b'], ['r1.a', 'led1.anode'],
    ],
    ohm: R220('r1'),
  },
  '5.9': { bron: 'circuit_5.9_soil_moisture.png', netten: [['GND', 'grond1.GND'], ['3V3', 'grond1.VCC'], ['IO35', 'grond1.AOUT']] },
  '5.10': {
    bron: 'circuit_5.10_thermistor.png',
    netten: [['GND', 'ntc1.a'], ['IO35', 'ntc1.b', 'r1.a'], ['3V3', 'r1.b']],
    ohm: { r1: 10_000 },
  },
  '5.11': {
    bron: 'circuit_5.11_joystick.png',
    netten: [['GND', 'joy1.GND'], ['3V3', 'joy1.VCC'], ['IO34', 'joy1.VRX'], ['IO35', 'joy1.VRY'], ['IO33', 'joy1.SW']],
  },
  '5.12': {
    bron: 'circuit_5.12_ultrasonic.png',
    netten: [['5V', 'us1.Vcc'], ['IO26', 'us1.Trig'], ['IO25', 'us1.Echo'], ['GND', 'us1.Gnd']],
  },
  '5.13': { bron: 'circuit_5.13_dht11.png', netten: [['3V3', 'dht1.VCC'], ['IO14', 'dht1.DATA'], ['GND', 'dht1.GND']] },
  '5.14': { bron: 'circuit_5.14_receiver.png', netten: [['IO14', 'ir1.OUT'], ['GND', 'ir1.GND'], ['3V3', 'ir1.VCC']] },
  // De zoemerkring van 3.1, maar gestuurd vanuit IO25; elk stuk fruit aan een aanraakpin.
  '6.1': {
    bron: 'circuit_6.1_fruit_piano.png',
    netten: [
      ['IO25', 'r1.a'], ['r1.b', 't1.b'], ['3V3', 'z1.plus'], ['z1.min', 't1.c'], ['GND', 't1.e'],
      ['IO4', 'fruit1.C4'], ['IO15', 'fruit1.D4'], ['IO13', 'fruit1.E4'], ['IO12', 'fruit1.F4'],
      ['IO14', 'fruit1.G4'], ['IO27', 'fruit1.A4'], ['IO33', 'fruit1.B4'], ['IO32', 'fruit1.C5'],
    ],
    ohm: { r1: 1000 },
  },
  '6.2': {
    bron: 'circuit_6.2_flowing_led.png',
    netten: [
      ['GND', 'strip1.GND', 'obst1.GND'], ['IO14', 'strip1.DIN'], ['5V', 'strip1.5V'],
      ['IO25', 'obst1.OUT'], ['3V3', 'obst1.VCC'],
    ],
  },
  '6.3': {
    bron: 'circuit_6.3_light_theremin.png',
    netten: [
      ['GND', 'ldr1.a', 't1.e', 'led1.kathode'], ['IO35', 'ldr1.b', 'r3.a'], ['3V3', 'r3.b', 'z1.plus'],
      ['z1.min', 't1.c'], ['IO13', 'r1.a'], ['r1.b', 't1.b'], ['IO26', 'r2.a'], ['r2.b', 'led1.anode'],
    ],
    ohm: { r1: 1000, r2: 220, r3: 10_000 },
  },
  '6.4': {
    bron: 'circuit_6.4_reversing_aid.png',
    netten: [
      ['GND', 'lcd1.GND', 'us1.Gnd', 't1.e'], ['5V', 'lcd1.VCC', 'us1.Vcc', 'z1.plus'],
      ['IO21', 'lcd1.SDA'], ['IO22', 'lcd1.SCL'], ['IO26', 'us1.Trig'], ['IO25', 'us1.Echo'],
      ['IO14', 'r1.a'], ['r1.b', 't1.b'], ['z1.min', 't1.c'],
    ],
    ohm: { r1: 1000 },
  },
  '6.5': {
    bron: 'circuit_6.5_color_gradient.png',
    netten: [
      ['3V3', 'pot1.b'], ['IO14', 'pot1.w'], ['GND', 'pot1.a', 'strip1.GND'],
      ['IO26', 'strip1.DIN'], ['5V', 'strip1.5V'],
    ],
  },
  // Het schema zet de knop tussen 3,3 V en IO13. De tekening, de tekst ("interne pull-up") en de code
  // (IRQ_FALLING) zetten hem tussen GND en IO13; we volgen die drie (zie de les).
  '6.6': {
    bron: 'circuit_6.6_electronic_dice.png',
    netten: [
      ['3V3', 'ic1.VCC', 'ic1.MR'],
      ['GND', 'ic1.GND', 'ic1.OE', 'r1.a', 'knop1.a1', 'knop1.a2'],
      ['r1.b', 'seg1.com1', 'seg1.com2'],
      ['IO25', 'ic1.DS'], ['IO27', 'ic1.STcp'], ['IO26', 'ic1.SHcp'],
      ['ic1.Q0', 'seg1.a'], ['ic1.Q1', 'seg1.b'], ['ic1.Q2', 'seg1.c'], ['ic1.Q3', 'seg1.d'],
      ['ic1.Q4', 'seg1.e'], ['ic1.Q5', 'seg1.f'], ['ic1.Q6', 'seg1.g'], ['ic1.Q7', 'seg1.dp'],
      ['IO13', 'knop1.b1', 'knop1.b2'],
    ],
    ohm: R220('r1'),
  },
  '6.7': {
    bron: 'circuit_6.7_guess_number.png',
    netten: [
      ['IO14', 'ir1.OUT'], ['GND', 'ir1.GND', 'lcd1.GND'], ['3V3', 'ir1.VCC'],
      ['5V', 'lcd1.VCC'], ['IO21', 'lcd1.SDA'], ['IO22', 'lcd1.SCL'],
    ],
  },
  '6.8': {
    bron: 'circuit_6.8_plant_monitor_l293d.png',
    netten: [
      ['5V', 'lcd1.VCC', 'ic1.EN12', 'ic1.VCC1', 'ic1.VCC2'],
      ['GND', 'lcd1.GND', 'dht1.GND', 'r1.b', 'vocht1.GND', 'ic1.GND4', 'ic1.GND5', 'ic1.GND12', 'ic1.GND13'],
      ['IO21', 'lcd1.SDA'], ['IO22', 'lcd1.SCL'],
      ['3V3', 'dht1.VCC', 'ldr1.b', 'knop1.b1', 'knop1.b2', 'vocht1.VCC'], ['IO13', 'dht1.DATA'],
      ['IO35', 'ldr1.a', 'r1.a'], ['IO32', 'knop1.a1', 'knop1.a2'], ['IO14', 'vocht1.AOUT'],
      ['IO27', 'ic1.1A'], ['IO26', 'ic1.2A'], ['ic1.1Y', 'p1.zwart'], ['ic1.2Y', 'p1.rood'],
    ],
    ohm: { r1: 10_000 },
  },
}

/** Elk net als gesorteerde lijst; de lijst van netten ook gesorteerd, zodat de volgorde niet uitmaakt. */
function netlijst(netten: string[][]) {
  return netten.filter((n) => n.length > 1).map((n) => [...n].sort().join(' · ')).sort()
}

function berekend(les: Les) {
  return netlijst(
    analyseer(les).netten.map((n) => [
      ...n.bordPinnen,
      ...n.aansluitingen.filter((a) => a.onderdeel.type !== 'draad').map((a) => a.sleutel),
    ]),
  )
}

describe.each(Object.entries(SCHAKELSCHEMAS))('les %s volgt het schakelschema', (nummer, schema) => {
  it(`verbindt precies wat ${schema.bron} verbindt`, () => {
    const les = LESSEN.find((l) => l.nummer === nummer)
    expect(les, `les ${nummer} bestaat niet`).toBeDefined()
    expect(berekend(les!)).toEqual(netlijst(schema.netten))
    const ohm = Object.fromEntries(les!.onderdelen.flatMap((o) => (o.type === 'weerstand' ? [[o.id, o.ohm]] : [])))
    expect(ohm).toEqual(schema.ohm ?? {})
  })
})

it('elke les heeft een afgelezen schakelschema', () => {
  const zonder = LESSEN.map((l) => l.nummer).filter((n) => !(n in SCHAKELSCHEMAS))
  expect(zonder).toEqual([])
})
