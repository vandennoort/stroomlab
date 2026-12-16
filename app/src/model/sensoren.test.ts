/**
 * Sensoren (hoofdstuk 5): leest de code wat de sensor in de app aangeeft, en reageert de LED?
 */
import { describe, expect, it } from 'vitest'
import { thermistorOhm } from '../hardware/sensoren'
import { kantel } from '../taal/nl/lessen/5.2-kantel'
import { obstakel } from '../taal/nl/lessen/5.3-obstakel'
import { lijn } from '../taal/nl/lessen/5.4-lijn'
import { beweging } from '../taal/nl/lessen/5.5-beweging'
import { transistors } from '../taal/nl/lessen/5.6-transistor'
import { licht } from '../taal/nl/lessen/5.7-licht'
import { draaiknop } from '../taal/nl/lessen/5.8-draaiknop'
import { grond } from '../taal/nl/lessen/5.9-grond'
import { thermometer } from '../taal/nl/lessen/5.10-thermometer'
import { joystick } from '../taal/nl/lessen/5.11-joystick'
import { afstand } from '../taal/nl/lessen/5.12-afstand'
import { dht11 } from '../taal/nl/lessen/5.13-dht11'
import { afstandsbediening } from '../taal/nl/lessen/5.14-afstandsbediening'
import { helderheden } from './elektriciteit'
import { analyseer } from './netten'
import { toestandVoor, uitvoerVan, type StroomModus } from './simulatie'
import type { Les } from './types'

/** De les "zoals de code", met deze sensorstanden. */
function draai(les: Les, sensoren: Record<string, number> = {}, modus: StroomModus = 'code', ingedrukt: string[] = []) {
  const t = toestandVoor(les, modus, 0, new Set(ingedrukt), new Map(Object.entries(sensoren)))
  const a = analyseer(les, t)
  return { t, a, uitvoer: uitvoerVan(les, a, modus), licht: helderheden(a.stroompaden) }
}

const zonder = (les: Les, id: string): Les => ({ ...les, onderdelen: les.onderdelen.filter((o) => o.id !== id) })

describe('hoofdstuk 5 — controles', () => {
  it.each([kantel, obstakel, lijn, beweging, transistors, licht, draaiknop, grond, thermometer, joystick, afstand, dht11, afstandsbediening])(
    'les $nummer heeft geen fouten of waarschuwingen',
    (les) => expect(analyseer(les).controles.filter((c) => c.niveau !== 'ok')).toEqual([]),
  )

  it('een ingang zonder sensor of weerstand zweeft', () => {
    expect(analyseer(zonder(licht, 'r1')).controles.some((c) => c.bericht.includes('IO35 zweeft'))).toBe(false)
    expect(analyseer(zonder(zonder(licht, 'r1'), 'ldr1')).controles.some((c) => c.bericht.includes('IO35 zweeft'))).toBe(true)
  })

  it('een sensormodule zonder voeding geeft een fout', () => {
    expect(analyseer(zonder(obstakel, 'd3')).controles.some((c) => c.niveau === 'fout' && c.bericht.includes('VCC'))).toBe(true)
  })
})

describe('5.2 — kantelschakelaar', () => {
  it('rechtop brandt de LED, gekanteld niet', () => {
    expect(draai(kantel).t.hoog.has('IO26')).toBe(true)
    expect(draai(kantel, { 'kantel1.rechtop': 0 }).t.hoog.has('IO26')).toBe(false)
  })
})

describe('5.3 en 5.4 — digitale sensormodules', () => {
  it('obstakel: 0 als er iets voor staat, anders 1', () => {
    expect(draai(obstakel, { 'obst1.obstakel': 1 }).uitvoer).toEqual(['0'])
    expect(draai(obstakel, { 'obst1.obstakel': 0 }).uitvoer).toEqual(['1'])
  })
  it('lijn: black boven zwart, white boven wit', () => {
    expect(draai(lijn, { 'lijn1.zwart': 1 }).uitvoer).toEqual(['black'])
    expect(draai(lijn, { 'lijn1.zwart': 0 }).uitvoer).toEqual(['white'])
  })
  it('zonder stroom print de code niets', () => {
    expect(draai(lijn, {}, 'uit').uitvoer).toEqual([])
  })
})

describe('5.5 — PIR', () => {
  it('beweging zet de LED aan en print een melding', () => {
    const r = draai(beweging, { 'pir1.beweging': 1 })
    expect(r.t.hoog.has('IO26')).toBe(true)
    expect(r.uitvoer).toEqual(['Motion detected!'])
    expect(draai(beweging).t.hoog.has('IO26')).toBe(false)
  })
})

describe('5.6 — transistor', () => {
  it('ingedrukt: IO26 hoog, de transistor open en de LED aan', () => {
    const r = draai(transistors, {}, 'code', ['knop1'])
    expect(r.t.hoog.has('IO26')).toBe(true)
    expect(r.licht.get('led1') ?? 0).toBeGreaterThan(0)
    expect(draai(transistors).licht.get('led1') ?? 0).toBe(0)
  })
})

describe('5.7 — LDR', () => {
  it('meer licht geeft een kleiner getal', () => {
    const donker = Number(draai(licht, { 'ldr1.licht': 0 }).uitvoer[0])
    const fel = Number(draai(licht, { 'ldr1.licht': 100 }).uitvoer[0])
    expect(donker).toBeGreaterThan(3500)
    expect(fel).toBeLessThan(1000)
  })
})

describe('5.8 — potmeter', () => {
  it('de LED is zo fel als de knop open staat', () => {
    expect(draai(draaiknop, { 'pot1.stand': 0 }).t.hoog.has('IO26')).toBe(false)
    const half = draai(draaiknop, { 'pot1.stand': 50 })
    expect(half.t.pwm.get('IO26')).toBeCloseTo(0.5, 1)
    expect(half.uitvoer[0]).toMatch(/^value: 20\d\d, Voltage: 1\.6\d*V$/)
    expect(draai(draaiknop, { 'pot1.stand': 100 }).t.pwm.get('IO26')).toBeGreaterThan(0.99)
  })
})

describe('5.9 — bodemvocht', () => {
  it('natter geeft een kleiner getal', () => {
    expect(Number(draai(grond, { 'grond1.vocht': 100 }).uitvoer[0])).toBeLessThan(Number(draai(grond, { 'grond1.vocht': 0 }).uitvoer[0]))
  })
})

describe('5.10 — thermistor', () => {
  it('10 kΩ bij 25 °C, minder als het warmer is', () => {
    expect(thermistorOhm(25)).toBeCloseTo(10_000)
    expect(thermistorOhm(40)).toBeLessThan(10_000)
  })
  it.each([0, 25, 40])('de code rekent %i °C terug', (graden) => {
    const [regel] = draai(thermometer, { 'ntc1.temp': graden }).uitvoer
    expect(regel).toMatch(/^Celsius: -?\d+\.\d\d C {2}Fahrenheit: -?\d+\.\d\d F$/)
    expect(Number(regel.split(' ')[1])).toBeCloseTo(graden, 0)
  })
})

describe('5.11 — joystick', () => {
  it('X en Y volgen de hendel, de knop is 0 als hij ingedrukt is', () => {
    expect(draai(joystick, { 'joy1.x': 0, 'joy1.y': 100 }).uitvoer).toEqual(['X:0, Y:4095, Button:1'])
    expect(draai(joystick, { 'joy1.x': 50, 'joy1.y': 50, 'joy1.knop': 1 }).uitvoer[0]).toMatch(/^X:20\d\d, Y:20\d\d, Button:0$/)
  })
})

describe('5.12 – 5.14 — sensoren die zelf meten', () => {
  it('afstand: print de afstand, of niets zonder voeding', () => {
    expect(draai(afstand, { 'us1.afstand': 42 }).uitvoer).toEqual(['Distance: 42.00'])
    expect(draai(zonder(afstand, 'd1')).uitvoer).toEqual([])
  })
  it('DHT11: temperatuur en vocht, of een fout als DATA los zit', () => {
    expect(draai(dht11, { 'dht1.temp': 23, 'dht1.vocht': 61 }).uitvoer).toEqual(['Temperature: 23, Humidity: 61'])
    expect(draai(zonder(dht11, 'd2')).uitvoer[0]).toMatch(/^Error:/)
  })
  it('IR: de naam van de toets', () => {
    expect(draai(afstandsbediening).uitvoer).toEqual([])
    expect(draai(afstandsbediening, { 'ir1.toets': 15 }).uitvoer).toEqual(['PLAY/PAUSE'])
  })
})
