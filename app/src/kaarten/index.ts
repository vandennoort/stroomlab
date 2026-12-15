import type { OnderdeelKaart } from '../model/kaart'
import type { Les, OnderdeelType } from '../model/types'
import { taalpakket } from '../taal'

/** Kaarten per kit-sleutel. */
export const KAARTEN: Record<string, OnderdeelKaart> = taalpakket.kaarten

export const KIT = taalpakket.kit

/** In welke lessen komt een onderdeeltype voor? Afgeleid uit de bouwbestanden. */
export function gebruiktIn(type: OnderdeelType | undefined, lessen: Les[]): Les[] {
  if (!type) return []
  return lessen.filter((l) => l.onderdelen.some((o) => o.type === type))
}
