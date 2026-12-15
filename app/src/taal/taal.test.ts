/**
 * Elke taal heeft dezelfde lessen en kaarten met dezelfde opbouw als de Nederlandse. Alleen de
 * tekst mag verschillen: zo kan een vertaling nooit een bouwstap, pin of coderegel kwijtraken.
 */
import { describe, expect, it } from 'vitest'
import { TALEN } from '.'

/** Teksten die per taal verschillen; alle andere velden moeten gelijk zijn. */
const TEKSTVELDEN = new Set([
  'titel', 'simpel', 'verdieping', 'valkuil', 'vraag', 'opties', 'waarom', 'leerdoelen', 'opdracht', 'symptoom',
  'controleer', 'label', 'uitleg', 'naam', 'beeldspraak', 'letOp', 'tekst', 'betekenis', 'kop', 'rijen', 'bron', 'kort', 'wat',
])

function opbouw(x: unknown, sleutel = ''): unknown {
  if (TEKSTVELDEN.has(sleutel)) return typeof x === 'string' ? '…' : Array.isArray(x) ? x.length : typeof x
  if (Array.isArray(x)) return x.map((v) => opbouw(v))
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, opbouw(v, k)]))
  return x
}

const nl = TALEN.nl
describe.each(Object.entries(TALEN))('taal %s', (_code, pakket) => {
  it('heeft dezelfde lessen met dezelfde opbouw', () => {
    expect(pakket.lessen.map((l) => opbouw(l))).toEqual(nl.lessen.map((l) => opbouw(l)))
  })
  it('heeft dezelfde onderdeelkaarten', () => {
    expect(Object.keys(pakket.kaarten).sort()).toEqual(Object.keys(nl.kaarten).sort())
    for (const k of Object.keys(nl.kaarten)) expect(opbouw(pakket.kaarten[k])).toEqual(opbouw(nl.kaarten[k]))
  })
  it('heeft dezelfde kit en lessenlijst', () => {
    expect(pakket.kit.map((k) => k.sleutel)).toEqual(nl.kit.map((k) => k.sleutel))
    expect(pakket.lessenlijst.map((l) => l.nummer)).toEqual(nl.lessenlijst.map((l) => l.nummer))
  })
})
