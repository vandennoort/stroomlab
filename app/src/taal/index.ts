/**
 * Taal. Alle tekst staat in taal/<code>/: de interface in ui.ts, de lessen en kaarten als eigen
 * bestanden. De taal wordt bij het starten gekozen; wisselen herlaadt de pagina. Zo kan elke
 * module gewoon `t` en `taalpakket` importeren, zonder hooks of context.
 *
 * Een taal toevoegen: kopieer taal/nl naar taal/<code>, vertaal, en zet hem in TALEN hieronder.
 */
import { nl } from './nl'
import type { Taalpakket } from './types'

export const TALEN = { nl } satisfies Record<string, Taalpakket>
export type Taal = keyof typeof TALEN

const SLEUTEL = 'stroomlab.taal'

function kies(): Taal {
  try {
    const bewaard = localStorage.getItem(SLEUTEL)
    if (bewaard && bewaard in TALEN) return bewaard as Taal
  } catch { /* geen opslag: standaardtaal */ }
  const browser = typeof navigator !== 'undefined' ? navigator.language.slice(0, 2) : ''
  return browser in TALEN ? (browser as Taal) : 'nl'
}

export const taal: Taal = kies()
export const taalpakket: Taalpakket = TALEN[taal]
/** De teksten van de interface in de gekozen taal. */
export const t = taalpakket.ui

if (typeof document !== 'undefined') document.documentElement.lang = taal

export function zetTaal(nieuw: Taal) {
  try { localStorage.setItem(SLEUTEL, nieuw) } catch { /* dan alleen voor nu */ }
  location.reload()
}

export type { Taalpakket, Teksten } from './types'
