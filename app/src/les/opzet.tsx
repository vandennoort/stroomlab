/** Wat elke opzet van de lespagina (Werkbank, Route) meekrijgt. */
import { lazy, type ReactNode } from 'react'
import type { Les } from '../model/types'
import { DELEN, type DeelId } from './delen'
import type { LesStaat } from './staat'

/** three.js laadt pas als de tafel nodig is. */
export const Bouwtafel = lazy(() => import('../bouwtafel/Bouwtafel'))

export interface OpzetProps {
  staat: LesStaat
  deel: DeelId
  naarDeel(d: DeelId): void
  /** Delen die je in deze les al bekeken hebt. */
  bezocht: Set<DeelId>
  verdieping: boolean
  zetVerdieping(aan: boolean): void
  begrepen: string[]
  gebouwd: boolean
  onGebouwd(): void
  onKaart(sleutel: string): void
  onOverzicht(): void
  volgende?: Les
  onVolgende(): void
  /** Wissel tussen Werkbank en Route (alleen om te vergelijken). */
  wissel: ReactNode
}

/** Het volgende deel in de vaste volgorde. */
export function volgendDeel(d: DeelId): DeelId | undefined {
  const i = DELEN.findIndex((x) => x.id === d)
  return DELEN[i + 1]?.id
}
