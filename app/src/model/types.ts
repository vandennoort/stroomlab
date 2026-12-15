/**
 * Het bouwbestand: de ene bron van waarheid per les.
 *
 * Je beschrijft alleen wat je fysiek doet (welk pootje of draadeinde in welk gaatje zit).
 * Verbindingen, stroompad en controles worden daaruit berekend (zie netten.ts).
 */
import type { Esp32Pin } from '../hardware/esp32'

// ── Aansluitpunten ────────────────────────────────────────────────────────────

/** Rij van het breadboard: a–e is de ene helft, f–j de andere. */
export type Rij = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j'

/** Stroomrail: boven/onder, min/plus. */
export type Rail = 'boven-' | 'boven+' | 'onder-' | 'onder+'

/** Een gaatje in het breadboard (`f26`) of in een rail (`onder-:25`). */
export type Gat = `${Rij}${number}` | `${Rail}:${number}`

/** Een pin op de header van het ESP32-uitbreidingsbord (`esp32:IO26`). */
export type BordPin = `esp32:${Esp32Pin}`

export type Aansluitpunt = Gat | BordPin

// ── Uitleg in twee dieptes ────────────────────────────────────────────────────

export interface Uitleg {
  /** Beeldspraak, kort, zonder vakjargon. */
  simpel: string
  /** Wat er technisch gebeurt, met de echte termen. */
  verdieping?: string
}

// ── Onderdelen (discriminated union: per type kloppen de pootjesnamen) ──────────

interface OnderdeelBasis {
  /** Uniek binnen de les, bv. `led1`, `r1`, `d2`. */
  id: string
}

export type LedKleur = 'rood' | 'geel' | 'groen' | 'blauw' | 'wit'
export type DraadKleur = 'rood' | 'zwart' | 'blauw' | 'geel' | 'groen' | 'oranje' | 'paars' | 'wit' | 'bruin' | 'cyaan' | 'goud'

export interface Led extends OnderdeelBasis {
  type: 'led'
  kleur: LedKleur
  pootjes: { anode: Aansluitpunt; kathode: Aansluitpunt }
}

export interface Weerstand extends OnderdeelBasis {
  type: 'weerstand'
  ohm: number
  /** `a` is de kant van de eerste kleurring (alleen voor de tekening; elektrisch maakt het niet uit). */
  pootjes: { a: Aansluitpunt; b: Aansluitpunt }
}

export interface Draad extends OnderdeelBasis {
  type: 'draad'
  kleur: DraadKleur
  van: Aansluitpunt
  naar: Aansluitpunt
}

export interface Knop extends OnderdeelBasis {
  type: 'knop'
  /**
   * Een drukknop met vier pootjes in een H-vorm. a1–a2 zitten binnenin altijd aan elkaar, net als
   * b1–b2. Indrukken verbindt de a-kant met de b-kant.
   */
  pootjes: { a1: Aansluitpunt; a2: Aansluitpunt; b1: Aansluitpunt; b2: Aansluitpunt }
}

export type ChipModel = '74hc595'

export interface Chip extends OnderdeelBasis {
  type: 'chip'
  model: ChipModel
  /**
   * Gaatje van pin 1. Een chip staat altijd over het middenkanaal. Pin 1 in rij f betekent inkeping
   * links (pinnen 1–8 lopen naar rechts over rij f); pin 1 in rij e betekent inkeping rechts.
   */
  pin1: Gat
}

export type Onderdeel = Led | Weerstand | Draad | Knop | Chip
export type OnderdeelType = Onderdeel['type']

// ── Bouwstappen ───────────────────────────────────────────────────────────────

export interface Bouwstap extends Uitleg {
  titel: string
  /** Welke onderdelen je in deze stap plaatst. Elk onderdeel zit in precies één stap. */
  plaats: string[]
  valkuil?: string
}

// ── Code ──────────────────────────────────────────────────────────────────────

export interface CodeAnnotatie extends Uitleg {
  /** Regelnummers (1-based) waar deze uitleg bij hoort. */
  regels: number[]
  /** Wat er in schema/3D oplicht als je deze regel bekijkt. */
  koppeling?: (BordPin | 'stroompad')[]
}

export interface Speelknop {
  /** Regel waarin de waarde staat. */
  regel: number
  /** De waarde zoals die in de code staat; wordt vervangen. */
  waarde: number
  label: string
  bereik: [number, number]
  stap?: number
  /** Welk getal uit `gedrag` deze knop bijstuurt, zodat de simulatie meeverandert. */
  gedrag?: 'aan' | 'uit' | 'stapMs'
}

/** Eén stap van het idee achter de code, met de regels waar het gebeurt. */
export interface IdeeStap extends Uitleg {
  titel: string
  regels: number[]
}

/** Het idee achter de code in gewone taal: eerst snappen wat het doet, dan pas regel voor regel. */
export interface CodeIdee {
  kort: Uitleg
  stappen: IdeeStap[]
  /** Vragen die je je stelt als je de code voor het eerst ziet. */
  vragen?: (Uitleg & { vraag: string })[]
}

export interface Code {
  bestand: string
  bron: string
  /** Het idee achter de code, uitgelegd vóór de regels. */
  idee?: CodeIdee
  annotaties: CodeAnnotatie[]
  speelknoppen?: Speelknop[]
}

// ── Les ───────────────────────────────────────────────────────────────────────

export interface Probleem {
  symptoom: string
  controleer: string[]
}

/** Een idee om zelf iets te veranderen. Geen eigen stap in de les: bedoeld als suggestie bij de AI-assistent in Code. */
export interface Uitdaging {
  titel: string
  opdracht: string
}

/** Een pin die de code aanstuurt. Bepaalt waar het stroompad begint. */
export interface Signaal {
  pin: Esp32Pin
  richting: 'uit' | 'in'
}

/**
 * Wat de code doet, zo eenvoudig dat de weergave het kan naspelen ("Zoals de code").
 * Geen echte Python-uitvoering: per les beschreven.
 */
export type Gedrag =
  /** Een uitgang knippert: `aan` en `uit` in seconden. */
  | { soort: 'knipper'; pin: Esp32Pin; aan: number; uit: number }
  /** Een uitgang volgt een ingang: knop ingedrukt → LED aan. */
  | { soort: 'volg'; ingang: Esp32Pin; uitgang: Esp32Pin }
  /** Een chip krijgt steeds de volgende waarde (bit 0 = Q0). */
  | { soort: 'patroon'; chip: string; waarden: number[]; stapMs: number }

/**
 * Eén les. De app maakt er altijd dezelfde vier stappen van:
 *  1. Missie      missie, leerdoelen, verwachting
 *  2. Onderdelen  volgt uit `onderdelen`
 *  3. Bouwen      bouwstappen; de 3D-tafel en de technische tekening volgen uit `onderdelen`
 *  4. Code        code (idee, uitleg per regel, speelknoppen) en probleemoplossing
 * Een nieuwe les voegt geen stap toe. Zie ontwerp/05-lespagina.md.
 */
export interface Les {
  id: string
  nummer: string
  titel: string
  hoofdstuk: 'licht' | 'geluid' | 'beweging' | 'sensoren' | 'projecten'
  duurMinuten: number
  leerdoelen: string[]
  missie: Uitleg
  /** Bestandsnaam van de originele bedradingstekening in de bron (`_images/`). */
  bronAfbeelding: string
  /** Onder welke breadboardkolom de header J3/J6 begint (zoals in de brontekening). Standaard 22. */
  bordKolom?: number
  onderdelen: Onderdeel[]
  signalen: Signaal[]
  bouwstappen: Bouwstap[]
  code: Code
  gedrag: Gedrag
  verwachting: Uitleg
  probleemoplossing: Probleem[]
  uitdagingen: Uitdaging[]
}
