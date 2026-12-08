import type { RingKleur } from '../hardware/onderdelen'
import type { Draad } from '../model/types'

/** Kleuren van de ringen op een weerstand. */
export const RING_HEX: Record<RingKleur, string> = {
  zwart: '#1c1c1f', bruin: '#7a4a24', rood: '#d92d2d', oranje: '#f07b1a', geel: '#f2cf1d',
  groen: '#2f9e5b', blauw: '#2f6fd9', paars: '#7d4ac2', grijs: '#8b8d98', wit: '#f5f5f5',
  goud: '#c9a227', zilver: '#b8bcc4',
}

/** Kleuren van de jumperdraden. */
export const DRAAD_KLEUR: Record<Draad['kleur'], string> = {
  rood: '#e5484d', zwart: '#2b2b30', blauw: '#3e82f7', geel: '#f5c518', groen: '#30a46c',
  oranje: '#f76b15', paars: '#8e4ec6', wit: '#e8e8ec', bruin: '#8a5a33', cyaan: '#1fc7d4', goud: '#b38a1e',
}
