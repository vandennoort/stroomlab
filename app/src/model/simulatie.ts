/**
 * "Zoals de code": de toestand (welke pinnen hoog, welke chipwaarde) op elk moment, volgens het
 * gedrag uit het bouwbestand. Geen echte Python, maar genoeg om het schema mee te laten leven.
 */
import type { Esp32Pin } from '../hardware/esp32'
import { rekenPad } from './elektriciteit'
import { analyseer, type Analyse, type Toestand } from './netten'
import type { Les } from './types'

export type StroomModus = 'uit' | 'aan' | 'code'

/** Leest een ESP32-ingang 1? Ja als zijn net op meer dan de helft van 3,3 V staat. */
export function leesIngang(analyse: Analyse, pin: Esp32Pin): boolean {
  const net = analyse.netten.find((n) => n.bordPinnen.includes(pin))
  if (!net) return false
  return analyse.stroompaden.some((pad) => (rekenPad(pad).spanning.get(net.id) ?? 0) > 1.65)
}

/**
 * De toestand in een modus. `stap` telt de tikken van de klok (knipperen, patroon);
 * `ingedrukt` zijn de knoppen die je nu vasthoudt.
 */
export function toestandVoor(les: Les, modus: StroomModus, stap: number, ingedrukt: Set<string>): Toestand {
  const uitgangen = les.signalen.filter((s) => s.richting === 'uit').map((s) => s.pin)
  const chips = les.onderdelen.filter((o) => o.type === 'chip').map((o) => o.id)
  const basis: Toestand = { hoog: new Set(), ingedrukt, chips: new Map(chips.map((id) => [id, 0])) }
  if (modus === 'uit') return basis
  if (modus === 'aan') return { ...basis, hoog: new Set(uitgangen), chips: new Map(chips.map((id) => [id, 0xff])) }

  const g = les.gedrag
  switch (g.soort) {
    case 'knipper':
      return { ...basis, hoog: new Set(stap % 2 === 0 ? [g.pin] : []) }
    case 'patroon':
      return { ...basis, chips: new Map([[g.chip, g.waarden[stap % g.waarden.length]]]) }
    case 'volg': {
      const leest = leesIngang(analyseer(les, basis), g.ingang)
      return { ...basis, hoog: new Set(leest ? [g.uitgang] : []) }
    }
  }
}

/** Hoe lang tik `stap` duurt, in milliseconden; `null` als er geen klok nodig is. */
export function tikDuur(les: Les, stap: number): number | null {
  const g = les.gedrag
  switch (g.soort) {
    case 'knipper': return (stap % 2 === 0 ? g.aan : g.uit) * 1000
    case 'patroon': return g.stapMs
    case 'volg': return null
  }
}
