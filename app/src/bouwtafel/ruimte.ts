/**
 * De 3D-ruimte van de bouwtafel. Zelfde maten als de 2D-weergave (geometrie.ts):
 * 1 eenheid = afstand tussen twee gaatjes (2,54 mm). De bovenkant van het breadboard is y = 0.
 */
import { CubicBezierCurve3, Vector3 } from 'three'
import { KOLOMMEN, RAILS, RIJEN_BOVEN, RIJEN_ONDER, railGatBestaat } from '../hardware/breadboard'
import { HEADER_J3, HEADER_J6 } from '../hardware/esp32'
import type { Aansluitpunt, Gat } from '../model/types'
import { BORD_HOOGTE, BORD_Y, BREADBOARD_HOOGTE, HEADER_START_KOLOM, positie } from '../weergave/geometrie'

export const MIDDEN_X = (KOLOMMEN + 1) / 2
export const MIDDEN_Z = (BORD_Y + BORD_HOOGTE) / 2
export const BB_DIKTE = 3.3
/** Bovenkant van de vrouwelijke headers op het uitbreidingsbord. */
export const HEADER_TOP = 0.9
export const PCB_TOP = -2.2

export function wereldX(kolom: number) { return kolom - MIDDEN_X }
export function wereldZ(y: number) { return y - MIDDEN_Z }

export const BB_BREEDTE = KOLOMMEN + 2
export const BB_DIEPTE = BREADBOARD_HOOGTE
export const BB_MIDDEN = new Vector3(wereldX(MIDDEN_X), 0, wereldZ(BREADBOARD_HOOGTE / 2))

/** Waar een aansluitpunt in de wereld zit: het gaatje aan het oppervlak of de bovenkant van de header. */
export function punt3d(p: Aansluitpunt, bordKolom = HEADER_START_KOLOM): Vector3 {
  const pos = positie(p, bordKolom)
  if (!pos) return new Vector3()
  const hoogte = p.startsWith('esp32:') ? HEADER_TOP : 0
  return new Vector3(wereldX(pos.kolom), hoogte, wereldZ(pos.y))
}

/** Alle aanklikbare punten: elk gaatje van het breadboard en elke headerpin. */
export function allePunten(): Aansluitpunt[] {
  const punten: Aansluitpunt[] = []
  for (let k = 1; k <= KOLOMMEN; k++) {
    for (const r of [...RIJEN_BOVEN, ...RIJEN_ONDER]) punten.push(`${r}${k}` as Gat)
    for (const rail of RAILS) if (railGatBestaat(k)) punten.push(`${rail}:${k}` as Gat)
  }
  for (const pin of new Set([...HEADER_J3, ...HEADER_J6])) punten.push(`esp32:${pin}`)
  return punten
}

/**
 * Het dichtstbijzijnde aansluitpunt bij een plek op de tafel (alleen x en z tellen).
 * Headerpinnen komen twee keer voor (GND): de eerste die dichtbij genoeg is wint.
 */
export function zoekPunt(x: number, z: number, bordKolom: number, filter: (p: Aansluitpunt) => boolean = () => true, maxAfstand = 0.55): Aansluitpunt | null {
  let beste: Aansluitpunt | null = null
  let besteD = maxAfstand
  for (const [p, v] of puntenCache(bordKolom)) {
    if (!filter(p)) continue
    const d = Math.hypot(v.x - x, v.z - z)
    if (d < besteD) { besteD = d; beste = p }
  }
  return beste
}

/** Alle header-posities, inclusief de dubbele GND-pin (die zit op beide headers). */
export function headerPosities(bordKolom: number): { pin: string; pos: Vector3; header: 'J3' | 'J6' }[] {
  const uit: { pin: string; pos: Vector3; header: 'J3' | 'J6' }[] = []
  HEADER_J3.forEach((pin, i) => uit.push({ pin, header: 'J3', pos: new Vector3(wereldX(bordKolom + i), HEADER_TOP, wereldZ(BORD_Y + 2.2)) }))
  HEADER_J6.forEach((pin, i) => uit.push({ pin, header: 'J6', pos: new Vector3(wereldX(bordKolom + i), HEADER_TOP, wereldZ(BORD_Y + BORD_HOOGTE - 1.6)) }))
  return uit
}

const cache = new Map<number, [Aansluitpunt, Vector3][]>()
function puntenCache(bordKolom: number) {
  let c = cache.get(bordKolom)
  if (!c) {
    c = allePunten().filter((p) => !p.startsWith('esp32:')).map((p) => [p, punt3d(p, bordKolom)] as [Aansluitpunt, Vector3])
    for (const h of headerPosities(bordKolom)) c.push([`esp32:${h.pin}` as Aansluitpunt, h.pos])
    cache.set(bordKolom, c)
  }
  return c
}

// ── Draden ────────────────────────────────────────────────────────────────────

/** Hoogte van het plastic huisje van een jumperdraad-stekker. */
export const STEKKER = 1.6

/** De boog van een jumperdraad, van bovenkant stekker tot bovenkant stekker. */
export function draadBoog(van: Vector3, naar: Vector3): CubicBezierCurve3 {
  const a = van.clone().setY(van.y + STEKKER)
  const b = naar.clone().setY(naar.y + STEKKER)
  const afstand = a.distanceTo(b)
  const til = 0.8 + Math.min(4.5, afstand * 0.3)
  return new CubicBezierCurve3(a, a.clone().setY(a.y + til), b.clone().setY(b.y + til), b)
}

/** Polyline van een draad (stekker in, boog, stekker uit), voor de stroomdeeltjes. */
export function draadLijn(van: Vector3, naar: Vector3, stukken = 24): Vector3[] {
  return [van.clone(), ...draadBoog(van, naar).getPoints(stukken), naar.clone()]
}
