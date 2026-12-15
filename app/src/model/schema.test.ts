import { describe, expect, it } from 'vitest'
import { halloLed } from '../taal/nl/lessen/2.1-hallo-led'
import { analyseer } from './netten'
import { maakSchema, verbonden } from './schema'
import type { Les } from './types'

const totStap = (les: Les, stap: number): Les => {
  const ids = new Set(les.bouwstappen.slice(0, stap + 1).flatMap((s) => s.plaats))
  return { ...les, onderdelen: les.onderdelen.filter((o) => ids.has(o.id)), bouwstappen: les.bouwstappen.slice(0, stap + 1) }
}

describe('levend schema', () => {
  const analyse = analyseer(halloLed)
  const schema = maakSchema(analyse)
  const [baan] = schema.banen

  it('maakt voor 2.1 één baan: IO26 → weerstand → LED → GND', () => {
    expect(schema.banen).toHaveLength(1)
    expect(baan.sleutel).toBe('IO26')
    expect(baan.onderdelen.map((o) => o.onderdeel.id)).toEqual(['r1', 'led1'])
    expect(baan.draden.map((d) => d.net.naam)).toEqual(['IO26', 'Net 1', 'GND'])
  })

  it('draait onderdelen zo dat de stroom van links naar rechts loopt', () => {
    const led = baan.onderdelen.find((o) => o.onderdeel.id === 'led1')!
    expect(led.in).toBe('led1.anode')
    const r = baan.onderdelen.find((o) => o.onderdeel.id === 'r1')!
    expect(r.in).toBe('r1.a')
  })

  it('rekent stroom en spanning per net met het eenvoudige model', () => {
    expect(baan.mA).toBeCloseTo(((3.3 - 2.0) / 220) * 1000, 3)
    const [pin, tussen, gnd] = baan.draden.map((d) => baan.spanning.get(d.net.id)!)
    expect(pin).toBeCloseTo(3.3)
    expect(tussen).toBeCloseTo(2.0)
    expect(gnd).toBe(0)
  })

  it('ziet tijdens het bouwen welke verbindingen nog open zijn', () => {
    const stap1 = analyseer(totStap(halloLed, 0))
    expect(baan.draden.map((d) => verbonden(stap1, d))).toEqual([false, false, false])
    const klaar = analyseer(halloLed)
    expect(baan.draden.map((d) => verbonden(klaar, d))).toEqual([true, true, true])
  })
})
