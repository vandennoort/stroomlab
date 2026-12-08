/**
 * De spelregels van de bouwtafel, los van 3D en React: wat moet je zoeken, hoe heet een gaatje,
 * en welke hint geef je als je ernaast klikt.
 */
import { allePunten } from './ruimte'
import { ontleed, stripVan } from '../hardware/breadboard'
import { CHIP_NAAM } from '../hardware/chips'
import { formatOhm } from '../hardware/onderdelen'
import type { Aansluitpunt, Les, Onderdeel } from '../model/types'

export interface Doel {
  punt: Aansluitpunt
  /** Wat je erin steekt: "de lange poot (+)". */
  wat: string
}

/** Welke gaatjes je zelf moet vinden voor een onderdeel. */
export function doelenVan(o: Onderdeel): Doel[] {
  switch (o.type) {
    case 'led': return [{ punt: o.pootjes.anode, wat: 'de lange poot (+)' }, { punt: o.pootjes.kathode, wat: 'de korte poot (−)' }]
    case 'weerstand': return [{ punt: o.pootjes.a, wat: 'het ene pootje' }, { punt: o.pootjes.b, wat: 'het andere pootje' }]
    case 'draad': return [{ punt: o.van, wat: 'het ene eind' }, { punt: o.naar, wat: 'het andere eind' }]
    case 'knop': return [{ punt: o.pootjes.a1, wat: 'het pootje linksboven' }]
    case 'chip': return [{ punt: o.pin1, wat: 'pin 1 (naast de inkeping)' }]
  }
}

/** In een stap zoek je de gaatjes van het eerste onderdeel; de rest volgt vanzelf. */
export function zoekOnderdeel(les: Les, stap: number): Onderdeel | undefined {
  const id = les.bouwstappen[stap]?.plaats[0]
  return les.onderdelen.find((o) => o.id === id)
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

const RIJEN = 'abcdefghij'

/** Een vriendelijke aanwijzing als je naast het doel klikt. */
export function aanwijzing(geklikt: Aansluitpunt, doel: Aansluitpunt): string {
  const g = ontleed(geklikt)
  const d = ontleed(doel)
  if ('fout' in g || 'fout' in d) return `Zoek ${puntNaam(doel)}.`
  if (d.soort === 'bord') {
    return g.soort === 'bord'
      ? `Dit is ${g.pin}. Je zoekt ${d.pin}: kijk naar de kleine lettertjes naast de pinnen.`
      : `Dit eind hoort niet in het breadboard, maar op het bord: pin ${d.pin}.`
  }
  if (g.soort === 'bord') return `Dit eind gaat in het breadboard: ${puntNaam(doel)}.`
  const delen: string[] = []
  const dk = d.kolom - g.kolom
  if (dk) delen.push(`${Math.abs(dk)} ${Math.abs(dk) === 1 ? 'gaatje' : 'gaatjes'} naar ${dk > 0 ? 'rechts' : 'links'}`)
  if (d.soort === 'rail' && g.soort !== 'rail') delen.push(`in de ${RAIL_NAAM[d.rail]} (de lange rij met de ${d.rail.endsWith('+') ? 'rode' : 'blauwe'} lijn)`)
  else if (d.soort === 'rail' && g.soort === 'rail' && g.rail !== d.rail) delen.push(`in de ${RAIL_NAAM[d.rail]}`)
  else if (d.soort === 'gat' && g.soort === 'gat' && g.rij !== d.rij) {
    const dr = RIJEN.indexOf(d.rij) - RIJEN.indexOf(g.rij)
    delen.push(`rij ${d.rij}, ${Math.abs(dr)} ${dr > 0 ? 'lager' : 'hoger'}`)
  } else if (d.soort === 'gat' && g.soort === 'rail') delen.push(`in rij ${d.rij}, niet in de rail`)
  const naam = g.soort === 'gat' ? `${g.rij}${g.kolom}` : puntKort(geklikt)
  return delen.length ? `Dit is ${naam}. Nog ${delen.join(' en ')}.` : `Bijna! Zoek ${puntNaam(doel)}.`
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
