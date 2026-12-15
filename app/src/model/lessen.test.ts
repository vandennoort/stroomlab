import { describe, expect, it } from 'vitest'
import { chipGaatjes } from '../hardware/chips'
import { schuifregister } from '../taal/nl/lessen/2.4-schuifregister'
import { drukknop } from '../taal/nl/lessen/5.1-drukknop'
import { piep } from '../taal/nl/lessen/3.1-piep'
import { melodie } from '../taal/nl/lessen/3.2-melodie'
import { rekenPad } from './elektriciteit'
import { analyseer, legeToestand, type Toestand } from './netten'
import { maakSchema } from './schema'
import { leesIngang, toestandVoor } from './simulatie'
import type { Chip, Les } from './types'

const toestand = (t: Partial<Toestand>): Toestand => legeToestand(t)
const zonder = (les: Les, id: string): Les => ({ ...les, onderdelen: les.onderdelen.filter((o) => o.id !== id) })

describe('les 5.1 — Knop lezen', () => {
  it('heeft geen fouten of waarschuwingen', () => {
    expect(analyseer(drukknop).controles.filter((c) => c.niveau !== 'ok')).toEqual([])
  })

  it('heeft met alles aan twee kringen: de LED en de knop', () => {
    const a = analyseer(drukknop)
    expect(a.stroompaden.map((p) => p.sleutel)).toEqual(['IO26', '3V3'])
    const knop = a.stroompaden[1].stappen.map((s) => (s.soort === 'net' ? s.net.naam : s.onderdeel.id))
    expect(knop).toEqual(['3V3', 'knop1', 'IO14', 'r1', 'GND'])
  })

  it('leest IO14 alleen als 1 als de knop is ingedrukt', () => {
    expect(leesIngang(analyseer(drukknop, toestand({ ingedrukt: new Set(['knop1']) })), 'IO14')).toBe(true)
    expect(leesIngang(analyseer(drukknop, toestand({})), 'IO14')).toBe(false)
  })

  it('zet de LED aan zoals de code: knop ingedrukt → IO26 hoog', () => {
    expect([...toestandVoor(drukknop, 'code', 0, new Set(['knop1'])).hoog]).toEqual(['IO26'])
    expect([...toestandVoor(drukknop, 'code', 0, new Set()).hoog]).toEqual([])
  })

  it('waarschuwt dat IO14 zweeft zonder pull-down', () => {
    const berichten = analyseer(zonder(drukknop, 'd1')).controles.map((c) => c.bericht)
    expect(berichten.some((b) => b.startsWith('IO14 zweeft'))).toBe(true)
  })

  it('tekent IO14 als aftakking op de knopbaan', () => {
    const schema = maakSchema(analyseer(drukknop))
    expect(schema.banen[1].draden.map((d) => d.aftap)).toEqual([[], ['IO14'], []])
  })
})

describe('les 2.4 — 74HC595', () => {
  it('heeft geen fouten of waarschuwingen', () => {
    expect(analyseer(schuifregister).controles.filter((c) => c.niveau !== 'ok')).toEqual([])
  })

  it('zet de chip met inkeping links in de juiste gaatjes', () => {
    const gaten = chipGaatjes(schuifregister.onderdelen.find((o): o is Chip => o.type === 'chip')!)!
    expect([gaten.get(1), gaten.get(8), gaten.get(9), gaten.get(16)]).toEqual(['f24', 'f31', 'e31', 'e24'])
  })

  it('maakt een stroompad per uitgang die aan staat', () => {
    const a = analyseer(schuifregister, toestand({ chips: new Map([['ic1', 0b101]]) }))
    expect(a.stroompaden.map((p) => p.sleutel)).toEqual(['ic1.Q0', 'ic1.Q2'])
    expect(analyseer(schuifregister).stroompaden).toHaveLength(8)
  })

  it('werkt niet zonder voeding, en zegt waarom', () => {
    const a = analyseer(zonder(schuifregister, 's1'))
    expect(a.stroompaden).toEqual([])
    expect(a.controles.some((c) => c.niveau === 'fout' && c.bericht.includes('VCC'))).toBe(true)
  })

  it('tekent de chip als blok met acht banen en zijn stuurpinnen', () => {
    const schema = maakSchema(analyseer(schuifregister))
    expect(schema.chips).toHaveLength(1)
    expect(schema.chips[0].banen).toHaveLength(8)
    const pinnen = Object.fromEntries(schema.chips[0].ingangen.map((i) => [i.naam, i.pin]))
    expect(pinnen).toEqual({ DS: 'IO25', SHcp: 'IO26', STcp: 'IO27', OE: 'GND', MR: '3V3' })
  })
})

describe('les 3.1 — Piep! (transistor als schakelaar)', () => {
  const zoemt = (les: Les, t: Toestand) => analyseer(les, t).stroompaden.some((p) => p.stappen.some((s) => s.soort === 'onderdeel' && s.onderdeel.id === 'z1'))

  it('zoemt niet zolang IO14 laag is: de transistor blijft dicht', () => {
    expect(zoemt(piep, toestand({}))).toBe(false)
  })

  it('zoemt als IO14 hoog is: basisstroom zet collector → emitter open', () => {
    const a = analyseer(piep, toestand({ hoog: new Set(['IO14']) }))
    const basis = a.stroompaden.find((p) => p.sleutel === 'IO14')!
    const zoemer = a.stroompaden.find((p) => p.sleutel === '3V3')!
    expect(basis.stappen.flatMap((s) => (s.soort === 'onderdeel' ? [s.brug.sleutel] : []))).toEqual(['r1', 't1.be'])
    expect(zoemer.stappen.flatMap((s) => (s.soort === 'onderdeel' ? [s.brug.sleutel] : []))).toEqual(['z1', 't1.ce'])
    // ± 2,6 mA in de basis, ± 31 mA door de zoemer.
    expect(rekenPad(basis).mA).toBeCloseTo(2.6, 1)
    expect(rekenPad(zoemer).mA).toBeCloseTo(31, 0)
  })

  it('blijft stil zonder de weerstand naar de basis', () => {
    expect(zoemt(zonder(piep, 'r1'), toestand({ hoog: new Set(['IO14']) }))).toBe(false)
  })

  it('geeft in 3.2 de toonhoogte uit de code door aan de simulatie', () => {
    const tonen = [0, 2, 4, 6, 8, 10, 12].map((stap) => toestandVoor(melodie, 'code', stap, new Set()).toon)
    expect(tonen).toEqual([262, 294, 330, 349, 392, 440, 494])
    expect(toestandVoor(melodie, 'code', 1, new Set()).toon).toBeNull()
  })
})
