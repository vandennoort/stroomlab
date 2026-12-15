/**
 * Alle 34 MicroPython-lessen uit de handleiding, ook de lessen die nog geen bouwbestand hebben.
 * Het lessenoverzicht toont ze allemaal; alleen lessen met een bouwbestand zijn te openen.
 */
import type { Les } from '../model/types'
import { LESSEN } from './index'
import { taalpakket } from '../taal'

export type Hoofdstuk = Les['hoofdstuk']

export const HOOFDSTUKKEN = taalpakket.hoofdstukken

export interface LesKort {
  nummer: string
  titel: string
  hoofdstuk: Hoofdstuk
  /** In één regel: wat je maakt. */
  wat: string
  /** Het bouwbestand, als die er al is. */
  les?: Les
}

const ALLE = taalpakket.lessenlijst

export const OVERZICHT: LesKort[] = ALLE.map((l) => {
  const les = LESSEN.find((x) => x.nummer === l.nummer)
  return { ...l, titel: les?.titel ?? l.titel, les }
})

/** Volgorde van de lessen die je kunt doen, voor "Verder waar je was" en "volgende les". */
export function volgendeLes(id: string): Les | undefined {
  const beschikbaar = OVERZICHT.flatMap((l) => (l.les ? [l.les] : []))
  const i = beschikbaar.findIndex((l) => l.id === id)
  return i >= 0 ? beschikbaar[i + 1] : undefined
}
