/**
 * Breadboard (830 gaatjes, zoals in de kit).
 *
 * Verbindingsregels:
 *  - In elke kolom zijn de gaatjes a–e met elkaar verbonden, en f–j ook (niet over het middenkanaal).
 *  - Elke rail is over de hele lengte verbonden.
 *  - Rails hebben groepjes van 5 gaatjes; op elke 6e kolom (kolom % 6 === 2) zit een tussenruimte.
 *    Afgelezen van de bedradingstekeningen in de bron.
 */
import type { Aansluitpunt, Rail, Rij } from '../model/types'
import { isEsp32Pin, type Esp32Pin } from './esp32'
import { MODULES, isModuleModel } from './modules'
import type { ModuleModel } from '../model/types'

export const KOLOMMEN = 63
export const RIJEN_BOVEN: Rij[] = ['a', 'b', 'c', 'd', 'e']
export const RIJEN_ONDER: Rij[] = ['f', 'g', 'h', 'i', 'j']
export const RAILS: Rail[] = ['boven-', 'boven+', 'onder-', 'onder+']

export function railGatBestaat(kolom: number): boolean {
  return kolom >= 1 && kolom <= KOLOMMEN && kolom % 6 !== 2
}

export type Ontleed =
  | { soort: 'gat'; rij: Rij; kolom: number }
  | { soort: 'rail'; rail: Rail; kolom: number }
  | { soort: 'bord'; pin: Esp32Pin }
  | { soort: 'module'; model: ModuleModel; pin: string }

/** Ontleed een aansluitpunt; geeft een foutmelding terug als het niet bestaat. */
export function ontleed(punt: string): Ontleed | { fout: string } {
  const bord = /^esp32:(.+)$/.exec(punt)
  if (bord) {
    return isEsp32Pin(bord[1])
      ? { soort: 'bord', pin: bord[1] }
      : { fout: `"${bord[1]}" is geen pin op het uitbreidingsbord` }
  }
  const mod = /^mod:([^:]+):(.+)$/.exec(punt)
  if (mod) {
    if (!isModuleModel(mod[1])) return { fout: `"${mod[1]}" is geen bekende module` }
    if (!MODULES[mod[1]].pinnen.some((p) => p.naam === mod[2])) return { fout: `module ${mod[1]} heeft geen pin "${mod[2]}"` }
    return { soort: 'module', model: mod[1], pin: mod[2] }
  }
  const rail = /^(boven|onder)([+-]):(\d+)$/.exec(punt)
  if (rail) {
    const kolom = Number(rail[3])
    if (!railGatBestaat(kolom)) return { fout: `rail ${rail[1]}${rail[2]} heeft geen gaatje bij kolom ${kolom}` }
    return { soort: 'rail', rail: `${rail[1]}${rail[2]}` as Rail, kolom }
  }
  const gat = /^([a-j])(\d+)$/.exec(punt)
  if (gat) {
    const kolom = Number(gat[2])
    if (kolom < 1 || kolom > KOLOMMEN) return { fout: `kolom ${kolom} bestaat niet (1–${KOLOMMEN})` }
    return { soort: 'gat', rij: gat[1] as Rij, kolom }
  }
  return { fout: `"${punt}" is geen geldig aansluitpunt` }
}

/**
 * De "strip" waar een aansluitpunt intern mee verbonden is.
 * Twee punten met dezelfde strip zijn via het breadboard zelf verbonden.
 */
export function stripVan(punt: Aansluitpunt): string {
  const o = ontleed(punt)
  if ('fout' in o) return `ongeldig:${punt}`
  switch (o.soort) {
    case 'bord':
      return `bord:${o.pin}`
    case 'module':
      return `mod:${o.model}:${o.pin}`
    case 'rail':
      return `rail:${o.rail}`
    case 'gat':
      return `kolom:${o.kolom}:${RIJEN_BOVEN.includes(o.rij) ? 'boven' : 'onder'}`
  }
}
