/**
 * Chips: welke pin welke functie heeft, en in welke gaatjes de pinnen zitten.
 * Een DIP-chip staat over het middenkanaal; pin 1 zit naast de inkeping en je telt tegen de klok in.
 */
import type { Aansluitpunt, Chip, ChipModel } from '../model/types'
import { ontleed } from './breadboard'

export interface ChipPinDef {
  nr: number
  naam: string
  soort: 'uitgang' | 'ingang' | 'voeding' | 'gnd' | 'stuur'
}

const P595: ChipPinDef[] = [
  { nr: 1, naam: 'Q1', soort: 'uitgang' }, { nr: 2, naam: 'Q2', soort: 'uitgang' }, { nr: 3, naam: 'Q3', soort: 'uitgang' },
  { nr: 4, naam: 'Q4', soort: 'uitgang' }, { nr: 5, naam: 'Q5', soort: 'uitgang' }, { nr: 6, naam: 'Q6', soort: 'uitgang' },
  { nr: 7, naam: 'Q7', soort: 'uitgang' }, { nr: 8, naam: 'GND', soort: 'gnd' }, { nr: 9, naam: "Q7'", soort: 'stuur' },
  { nr: 10, naam: 'MR', soort: 'stuur' }, { nr: 11, naam: 'SHcp', soort: 'ingang' }, { nr: 12, naam: 'STcp', soort: 'ingang' },
  { nr: 13, naam: 'OE', soort: 'stuur' }, { nr: 14, naam: 'DS', soort: 'ingang' }, { nr: 15, naam: 'Q0', soort: 'uitgang' },
  { nr: 16, naam: 'VCC', soort: 'voeding' },
]

export const CHIP_PINNEN: Record<ChipModel, ChipPinDef[]> = { '74hc595': P595 }
export const CHIP_NAAM: Record<ChipModel, string> = { '74hc595': '74HC595' }

/** De acht uitgangen in volgorde Q0…Q7 (bit 0 … bit 7). */
export const UITGANGEN_595 = ['Q0', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7']

/** In welk gaatje zit elke pin? `null` als pin 1 niet naast het middenkanaal staat. */
export function chipGaatjes(chip: Chip): Map<number, Aansluitpunt> | null {
  const o = ontleed(chip.pin1)
  if ('fout' in o || o.soort !== 'gat' || (o.rij !== 'e' && o.rij !== 'f')) return null
  const n = CHIP_PINNEN[chip.model].length
  const half = n / 2
  const k = o.kolom
  const gaten = new Map<number, Aansluitpunt>()
  for (let nr = 1; nr <= n; nr++) {
    // Inkeping links: 1…8 over rij f naar rechts, 9…16 over rij e terug. Inkeping rechts: gespiegeld.
    const onder = nr <= half
    const stap = onder ? nr - 1 : n - nr
    const kolom = o.rij === 'f' ? k + stap : k - stap
    const rij = o.rij === 'f' ? (onder ? 'f' : 'e') : (onder ? 'e' : 'f')
    gaten.set(nr, `${rij}${kolom}` as Aansluitpunt)
  }
  return gaten
}
