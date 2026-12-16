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

/**
 * L293D: vier halve H-bruggen. Ingang xA hoog → uitgang xY op de motorspanning (VCC2); laag → xY aan
 * GND. Alleen als de bijbehorende EN hoog is. VCC1 voedt de logica. De vier GND-pinnen zitten binnenin
 * aan elkaar (ze koelen ook de chip).
 */
const PL293D: ChipPinDef[] = [
  { nr: 1, naam: 'EN12', soort: 'stuur' }, { nr: 2, naam: '1A', soort: 'ingang' }, { nr: 3, naam: '1Y', soort: 'uitgang' },
  { nr: 4, naam: 'GND4', soort: 'gnd' }, { nr: 5, naam: 'GND5', soort: 'gnd' }, { nr: 6, naam: '2Y', soort: 'uitgang' },
  { nr: 7, naam: '2A', soort: 'ingang' }, { nr: 8, naam: 'VCC2', soort: 'voeding' }, { nr: 9, naam: 'EN34', soort: 'stuur' },
  { nr: 10, naam: '3A', soort: 'ingang' }, { nr: 11, naam: '3Y', soort: 'uitgang' }, { nr: 12, naam: 'GND12', soort: 'gnd' },
  { nr: 13, naam: 'GND13', soort: 'gnd' }, { nr: 14, naam: '4Y', soort: 'uitgang' }, { nr: 15, naam: '4A', soort: 'ingang' },
  { nr: 16, naam: 'VCC1', soort: 'voeding' },
]

export const CHIP_PINNEN: Record<ChipModel, ChipPinDef[]> = { '74hc595': P595, l293d: PL293D }
export const CHIP_NAAM: Record<ChipModel, string> = { '74hc595': '74HC595', l293d: 'L293D' }

/** De vier kanalen van de L293D: ingang, uitgang en de EN die ze aanzet. */
export const KANALEN_L293D = [
  { a: '1A', y: '1Y', en: 'EN12' }, { a: '2A', y: '2Y', en: 'EN12' },
  { a: '3A', y: '3Y', en: 'EN34' }, { a: '4A', y: '4Y', en: 'EN34' },
] as const

/** De vier GND-pinnen van de L293D: binnenin met elkaar verbonden. */
export const GND_L293D = ['GND4', 'GND5', 'GND12', 'GND13']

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
