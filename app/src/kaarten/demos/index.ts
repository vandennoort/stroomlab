import type { ComponentType } from 'react'
import type { Herkenpunt } from '../../model/kaart'
import { LedSpeeltuin } from './LedSpeeltuin'
import { SchuifregisterSpeeltuin } from './SchuifregisterSpeeltuin'
import { ChipTekening, LedTekening, WeerstandTekening } from './Tekeningen'
import { WeerstandSpeeltuin } from './WeerstandSpeeltuin'

type TekeningProps = { punten: Herkenpunt[]; actief: string | null; onKies: (id: string) => void }

/** Per kit-sleutel. */
export const SPEELTUINEN: Record<string, ComponentType> = {
  led: LedSpeeltuin,
  weerstand: WeerstandSpeeltuin,
  '74hc595': SchuifregisterSpeeltuin,
}

export const TEKENINGEN: Record<string, ComponentType<TekeningProps>> = {
  led: LedTekening,
  weerstand: WeerstandTekening,
  '74hc595': ChipTekening,
}
