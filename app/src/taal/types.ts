import type { KitOnderdeel, OnderdeelKaart } from '../model/kaart'
import type { Les } from '../model/types'
import type { Teksten } from './nl/ui'

export type { Teksten }

export interface HoofdstukTekst { id: Les['hoofdstuk']; nummer: number; titel: string; kort: string }
export interface LesKortTekst { nummer: string; titel: string; hoofdstuk: Les['hoofdstuk']; wat: string }

/**
 * Alles wat per taal verschilt. Een nieuwe taal is een nieuwe map naast nl/ met hetzelfde pakket:
 * de compiler meldt elke ontbrekende tekst, en de test in taal.test.ts controleert dat de lessen
 * dezelfde opbouw hebben als de Nederlandse.
 */
export interface Taalpakket {
  /** Teksten van de interface: knoppen, kopjes, meldingen. */
  ui: Teksten
  /** Lessen met een bouwbestand: opbouw én tekst. */
  lessen: Les[]
  /** Onderdeelkaarten per kit-sleutel. */
  kaarten: Record<string, OnderdeelKaart>
  /** Alle onderdelen uit de kit. */
  kit: KitOnderdeel[]
  hoofdstukken: HoofdstukTekst[]
  /** Alle 34 lessen uit de handleiding, ook die nog geen bouwbestand hebben. */
  lessenlijst: LesKortTekst[]
}
