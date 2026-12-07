/**
 * Onderdelenkaart: de uitleg van één onderdeel. Inhoud is data; de speeltuin en de tekening
 * met herkenpunten zijn per onderdeel een eigen component (zie src/kaarten/demos).
 */
import type { OnderdeelType, Uitleg } from './types'

export type Soort = 'lichtbron' | 'remmer' | 'verbinder' | 'sensor' | 'chip' | 'beweger' | 'geluid' | 'bord'

export interface Herkenpunt {
  /** Moet overeenkomen met een punt in de tekening van het onderdeel. */
  id: string
  label: string
  uitleg: string
}

export interface Vraag {
  vraag: string
  opties: string[]
  /** Index van het juiste antwoord. */
  juist: number
  /** Waarom dit het juiste antwoord is; getoond na het antwoorden. */
  waarom: string
}

export interface Verdieping {
  tekst: string[]
  formule?: { uitdrukking: string; betekenis: string }
  tabel?: { kop: string[]; rijen: string[][]; bron?: string }
}

export interface OnderdeelKaart {
  /** Sleutel van het kit-onderdeel (zie KIT in src/kaarten). */
  sleutel: string
  /** Type in het bouwbestand, als het onderdeel daar al ondersteund wordt. */
  type?: OnderdeelType
  /** MicroPython-lessen in de handleiding waarin het onderdeel voorkomt. */
  inHandleiding: string[]
  naam: string
  /** De beeldspraak in één regel. */
  beeldspraak: string
  soort: Soort
  richting: { heeft: boolean; uitleg: string }
  inHetKort: Uitleg
  speeltuin: { titel: string; opdracht: string }
  herkennen: Herkenpunt[]
  letOp: string[]
  verdieping: Verdieping
  vragen: Vraag[]
}

/** Alle onderdelen uit de kit, ook de onderdelen die nog geen kaart hebben. */
export interface KitOnderdeel {
  sleutel: string
  naam: string
  soort: Soort
  /** Type in het bouwbestand, zodra het onderdeel daar ondersteund wordt. */
  type?: OnderdeelType
}
