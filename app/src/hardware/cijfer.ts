/**
 * Het 7-segmentdisplay uit de kit (gemeenschappelijke kathode). Tien pinnen in twee rijen van vijf,
 * 0,6 inch uit elkaar: over het middenkanaal van rij d naar rij h.
 *
 *     g  f com a  b        (rij d, boven)
 *     ┌───────────┐
 *     │    a      │
 *     │  f   b    │
 *     │    g      │
 *     │  e   c    │
 *     │    d   dp │
 *     └───────────┘
 *     e  d com c  dp       (rij h, onder; pin 1 = e)
 */
import type { Aansluitpunt, Cijferdisplay } from '../model/types'
import { ontleed } from './breadboard'

/** De acht segmenten in de volgorde van de bits: bit 0 = a … bit 7 = dp. */
export const SEGMENTEN = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'] as const
export type Segment = (typeof SEGMENTEN)[number]

const ONDER = ['e', 'd', 'com1', 'c', 'dp']
const BOVEN = ['g', 'f', 'com2', 'a', 'b']

/** In welk gaatje zit elke pin? `null` als pin 1 niet in rij h staat. */
export function cijferGaatjes(c: Cijferdisplay): Map<string, Aansluitpunt> | null {
  const o = ontleed(c.pin1)
  if ('fout' in o || o.soort !== 'gat' || o.rij !== 'h') return null
  const gaten = new Map<string, Aansluitpunt>()
  ONDER.forEach((naam, i) => gaten.set(naam, `h${o.kolom + i}` as Aansluitpunt))
  BOVEN.forEach((naam, i) => gaten.set(naam, `d${o.kolom + i}` as Aansluitpunt))
  return gaten
}

/** Alle pinnamen, in vaste volgorde. */
export const CIJFER_PINNEN = [...ONDER, ...BOVEN]
