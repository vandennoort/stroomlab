/**
 * Waar alles op het scherm staat. Eén plek, zodat de 2D-weergave (en later 3D) dezelfde
 * maten gebruikt. Eenheid: 1 = afstand tussen twee gaatjes (2,54 mm in het echt).
 */
import { ontleed } from '../hardware/breadboard'
import { HEADER_J3, HEADER_J6, type Esp32Pin } from '../hardware/esp32'
import { MODULES } from '../hardware/modules'
import type { Aansluitpunt, ModuleModel, Rail, Rij } from '../model/types'

export const P = 18 // pixels per gaatje

/** Verticale ligging van de rijen, in gaatjes vanaf de bovenkant van het breadboard. */
const RIJ_Y: Record<Rij, number> = {
  a: 3.5, b: 4.5, c: 5.5, d: 6.5, e: 7.5,
  f: 9.5, g: 10.5, h: 11.5, i: 12.5, j: 13.5,
}
const RAIL_Y: Record<Rail, number> = {
  'boven-': 0.6, 'boven+': 1.6,
  'onder-': 15.4, 'onder+': 16.4,
}
export const BREADBOARD_HOOGTE = 17.2
export const KANAAL_Y = 8.5

/** Het uitbreidingsbord ligt onder het breadboard; header J3 begint onder kolom 22 (zoals in de bron). */
export const BORD_Y = BREADBOARD_HOOGTE + 1.4
export const BORD_HOOGTE = 9
export const HEADER_START_KOLOM = 22
export const J3_Y = BORD_Y + 2.2
export const J6_Y = BORD_Y + BORD_HOOGTE - 1.6

export function rijY(rij: Rij) { return RIJ_Y[rij] }
export function railY(rail: Rail) { return RAIL_Y[rail] }

export function headerPositie(pin: Esp32Pin, bordKolom = HEADER_START_KOLOM): { kolom: number; y: number } {
  const i3 = (HEADER_J3 as readonly string[]).indexOf(pin)
  if (i3 >= 0) return { kolom: bordKolom + i3, y: J3_Y }
  const i6 = (HEADER_J6 as readonly string[]).indexOf(pin)
  return { kolom: bordKolom + i6, y: J6_Y }
}

/** Linkerbovenhoek van een module: rechts naast het uitbreidingsbord. */
export function moduleHoek(model: ModuleModel, bordKolom = HEADER_START_KOLOM): { kolom: number; y: number } {
  return { kolom: bordKolom + HEADER_J3.length + 4.2, y: model === 'ws2812' ? BORD_Y + 1 : BORD_Y - 0.4 }
}

/** Waar de pin van een module zit: op de linkerrand, van boven naar onder. */
export function modulePinPositie(model: ModuleModel, pin: string, bordKolom = HEADER_START_KOLOM): { kolom: number; y: number } {
  const def = MODULES[model]
  const hoek = moduleHoek(model, bordKolom)
  const i = Math.max(0, def.pinnen.findIndex((p) => p.naam === pin))
  return { kolom: hoek.kolom - 0.6, y: hoek.y + def.pinY + i }
}

/** Positie in "gaatjes": kolom (x) en y. */
export function positie(punt: Aansluitpunt, bordKolom = HEADER_START_KOLOM): { kolom: number; y: number } | null {
  const o = ontleed(punt)
  if ('fout' in o) return null
  switch (o.soort) {
    case 'gat': return { kolom: o.kolom, y: RIJ_Y[o.rij] }
    case 'rail': return { kolom: o.kolom, y: RAIL_Y[o.rail] }
    case 'bord': return headerPositie(o.pin, bordKolom)
    case 'module': return modulePinPositie(o.model, o.pin, bordKolom)
  }
}
