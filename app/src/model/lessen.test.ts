import { describe, expect, it } from 'vitest'
import { chipGaatjes } from '../hardware/chips'
import { schuifregister } from '../taal/nl/lessen/2.4-schuifregister'
import { drukknop } from '../taal/nl/lessen/5.1-drukknop'
import { analyseer, type Toestand } from './netten'
import { maakSchema } from './schema'
import { leesIngang, toestandVoor } from './simulatie'
import type { Chip, Les } from './types'

const toestand = (t: Partial<Toestand>): Toestand => ({ hoog: new Set(), ingedrukt: new Set(), chips: new Map(), ...t })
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
