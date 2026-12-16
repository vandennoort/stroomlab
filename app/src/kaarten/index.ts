import type { OnderdeelKaart } from '../model/kaart'
import { gebruiktBreadboard, kitSleutel } from '../hardware/onderdelen'
import type { Les } from '../model/types'
import { taalpakket } from '../taal'

/** Kaarten per kit-sleutel. */
export const KAARTEN: Record<string, OnderdeelKaart> = taalpakket.kaarten

export const KIT = taalpakket.kit

/** In welke lessen komt een onderdeel uit de kit voor? Afgeleid uit de bouwbestanden. */
export function gebruiktIn(sleutel: string, lessen: Les[]): Les[] {
  // De ESP32 en het breadboard staan niet als onderdeel in een bouwbestand: die zijn er vanzelf bij.
  if (sleutel === 'esp32') return lessen
  if (sleutel === 'breadboard') return lessen.filter(gebruiktBreadboard)
  return lessen.filter((l) => l.onderdelen.some((o) => kitSleutel(o) === sleutel))
}
