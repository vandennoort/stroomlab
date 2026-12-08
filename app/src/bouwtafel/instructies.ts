/**
 * Bouwinstructies los van 3D en React: waar moet elk pootje in het echt in, en hoe heet een gaatje.
 */
import { allePunten } from './ruimte'
import { ontleed, stripVan } from '../hardware/breadboard'
import { CHIP_NAAM } from '../hardware/chips'
import { formatOhm } from '../hardware/onderdelen'
import type { Aansluitpunt, Onderdeel } from '../model/types'

export interface Steek {
  punt: Aansluitpunt
  /** Wat je erin steekt: "lange poot (+)". */
  wat: string
}

/** Waar elk pootje of draadeind van een onderdeel in het echt in moet. */
export function steekplan(o: Onderdeel): Steek[] {
  switch (o.type) {
    case 'led': return [{ punt: o.pootjes.anode, wat: 'lange poot (+)' }, { punt: o.pootjes.kathode, wat: 'korte poot (−)' }]
    case 'weerstand': return [{ punt: o.pootjes.a, wat: 'pootje' }, { punt: o.pootjes.b, wat: 'pootje' }]
    case 'draad': return [{ punt: o.van, wat: 'eind' }, { punt: o.naar, wat: 'eind' }]
    case 'knop': return (['a1', 'a2', 'b1', 'b2'] as const).map((n) => ({ punt: o.pootjes[n], wat: 'pootje' }))
    case 'chip': return [{ punt: o.pin1, wat: 'pin 1, naast de inkeping' }]
  }
}

export function omschrijf(o: Onderdeel): string {
  switch (o.type) {
    case 'led': return `LED, ${o.kleur}`
    case 'weerstand': return `Weerstand, ${formatOhm(o.ohm)}`
    case 'draad': return `Draad, ${o.kleur}`
    case 'knop': return 'Drukknop'
    case 'chip': return `Chip ${CHIP_NAAM[o.model]}`
  }
}

const RAIL_NAAM: Record<string, string> = {
  'boven-': 'min-rail boven', 'boven+': 'plus-rail boven', 'onder-': 'min-rail onder', 'onder+': 'plus-rail onder',
}

/** Leesbare naam van een aansluitpunt. */
export function puntNaam(p: Aansluitpunt): string {
  const o = ontleed(p)
  if ('fout' in o) return p
  switch (o.soort) {
    case 'gat': return `${o.rij}${o.kolom}`
    case 'rail': return `${RAIL_NAAM[o.rail]}, kolom ${o.kolom}`
    case 'bord': return `pin ${o.pin} op het bord`
  }
}

/** Korte naam voor in een label. */
export function puntKort(p: Aansluitpunt): string {
  const o = ontleed(p)
  if ('fout' in o) return p
  if (o.soort === 'rail') return `${o.rail.startsWith('boven') ? 'boven' : 'onder'} ${o.rail.endsWith('+') ? '+' : '−'} · ${o.kolom}`
  if (o.soort === 'bord') return o.pin
  return `${o.rij}${o.kolom}`
}

let stripCache: Map<string, Aansluitpunt[]> | null = null
/** Alle gaatjes die binnenin het breadboard met dit punt verbonden zijn (zelfde strip). */
export function gatenInStrip(strip: string): Aansluitpunt[] {
  if (!stripCache) {
    stripCache = new Map()
    for (const p of allePunten()) {
      const s = stripVan(p)
      stripCache.set(s, [...(stripCache.get(s) ?? []), p])
    }
  }
  return stripCache.get(strip) ?? []
}
