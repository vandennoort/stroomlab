/**
 * Bouwinstructies los van 3D en React: waar moet elk pootje in het echt in, en hoe heet een gaatje.
 */
import { allePunten } from './ruimte'
import { ontleed, stripVan } from '../hardware/breadboard'
import { CHIP_NAAM } from '../hardware/chips'
import { MODULES } from '../hardware/modules'
import { formatOhm } from '../hardware/onderdelen'
import type { Aansluitpunt, Onderdeel } from '../model/types'
import { t } from '../taal'

export interface Steek {
  punt: Aansluitpunt
  /** Welk pootje of eind het is. */
  soort: 'anode' | 'kathode' | 'pootje' | 'eind' | 'pin1' | 'module'
  /** Wat je erin steekt: "lange poot (+)". */
  wat: string
}

/** Waar elk pootje of draadeind van een onderdeel in het echt in moet. */
export function steekplan(o: Onderdeel): Steek[] {
  switch (o.type) {
    case 'led': return [{ punt: o.pootjes.anode, soort: 'anode', wat: t.steek.anode }, { punt: o.pootjes.kathode, soort: 'kathode', wat: t.steek.kathode }]
    case 'weerstand': return [{ punt: o.pootjes.a, soort: 'pootje', wat: t.steek.pootje }, { punt: o.pootjes.b, soort: 'pootje', wat: t.steek.pootje }]
    case 'draad': return [{ punt: o.van, soort: 'eind', wat: t.steek.eind }, { punt: o.naar, soort: 'eind', wat: t.steek.eind }]
    case 'knop': return (['a1', 'a2', 'b1', 'b2'] as const).map((n) => ({ punt: o.pootjes[n], soort: 'pootje' as const, wat: t.steek.pootje }))
    case 'chip': return [{ punt: o.pin1, soort: 'pin1', wat: t.steek.pin1 }]
    case 'rgb-led': return [
      { punt: o.pootjes.rood, soort: 'anode', wat: t.steek.rood },
      { punt: o.pootjes.kathode, soort: 'kathode', wat: t.steek.langste },
      { punt: o.pootjes.groen, soort: 'anode', wat: t.steek.groen },
      { punt: o.pootjes.blauw, soort: 'anode', wat: t.steek.blauw },
    ]
    case 'cijfer': return [{ punt: o.pin1, soort: 'pin1', wat: t.steek.pin1Cijfer }]
    // Een module zit niet in het breadboard: hij ligt ernaast, de draden komen in de volgende stap.
    case 'module': return []
    case 'transistor': return [
      { punt: o.pootjes.e, soort: 'pootje', wat: t.steek.emitter },
      { punt: o.pootjes.b, soort: 'pootje', wat: t.steek.basis },
      { punt: o.pootjes.c, soort: 'pootje', wat: t.steek.collector },
    ]
    case 'zoemer': return [{ punt: o.pootjes.plus, soort: 'anode', wat: t.steek.plus }, { punt: o.pootjes.min, soort: 'kathode', wat: t.steek.min }]
    case 'sensor': return Object.entries(o.pootjes).map(([naam, punt]) => ({ punt, soort: 'pootje' as const, wat: t.steek.sensorPin(naam) }))
  }
}

export function omschrijf(o: Onderdeel): string {
  switch (o.type) {
    case 'led': return t.steek.led(t.kleur[o.kleur])
    case 'weerstand': return t.steek.weerstand(formatOhm(o.ohm))
    case 'draad': return t.steek.draad(t.kleur[o.kleur])
    case 'knop': return t.steek.knop
    case 'chip': return t.steek.chip(CHIP_NAAM[o.model])
    case 'rgb-led': return t.steek.rgbLed
    case 'cijfer': return t.steek.cijfer
    case 'module': return t.steek.module(t.onderdelen.module[o.model] ?? MODULES[o.model].naam)
    case 'transistor': return t.steek.transistor
    case 'zoemer': return t.steek.zoemer(o.soort)
    case 'sensor': return t.steek.sensor(t.onderdelen.sensor[o.model] ?? o.model)
  }
}

/** Leesbare naam van een aansluitpunt. */
export function puntNaam(p: Aansluitpunt): string {
  const o = ontleed(p)
  if ('fout' in o) return p
  switch (o.soort) {
    case 'gat': return `${o.rij}${o.kolom}`
    case 'rail': return t.steek.railKolom(t.steek.rail[o.rail], o.kolom)
    case 'bord': return t.steek.bordPin(o.pin)
    case 'module': return t.steek.modulePin(o.pin)
  }
}

/** Korte naam voor in een label. */
export function puntKort(p: Aansluitpunt): string {
  const o = ontleed(p)
  if ('fout' in o) return p
  if (o.soort === 'rail') return `${o.rail.startsWith('boven') ? t.steek.boven : t.steek.onder} ${o.rail.endsWith('+') ? '+' : '−'} · ${o.kolom}`
  if (o.soort === 'bord') return o.pin
  if (o.soort === 'module') return `${MODULES[o.model].naam} · ${o.pin}`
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
