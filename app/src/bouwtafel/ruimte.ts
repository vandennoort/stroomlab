/**
 * De 3D-ruimte van de bouwtafel. Zelfde maten als de 2D-weergave (geometrie.ts):
 * 1 eenheid = afstand tussen twee gaatjes (2,54 mm). De bovenkant van het breadboard is y = 0.
 */
import { CubicBezierCurve3, Curve, Vector3 } from 'three'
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
/** Bovenkant van de pinnen van een losse module (LCD, ledstrip): die ligt naast het bord op tafel. */
export const MODULE_PIN_TOP = PCB_TOP + 1.1

export function wereldX(kolom: number) { return kolom - MIDDEN_X }
export function wereldZ(y: number) { return y - MIDDEN_Z }

export const BB_BREEDTE = KOLOMMEN + 2
export const BB_DIEPTE = BREADBOARD_HOOGTE
export const BB_MIDDEN = new Vector3(wereldX(MIDDEN_X), 0, wereldZ(BREADBOARD_HOOGTE / 2))

/** Waar een aansluitpunt in de wereld zit: het gaatje aan het oppervlak of de bovenkant van de header. */
export function punt3d(p: Aansluitpunt, bordKolom = HEADER_START_KOLOM): Vector3 {
  const pos = positie(p, bordKolom)
  if (!pos) return new Vector3()
  const hoogte = p.startsWith('esp32:') ? HEADER_TOP : p.startsWith('mod:') ? MODULE_PIN_TOP : 0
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

/**
 * Een draad die naast andere draden in dezelfde lijn ligt, krijgt een eigen baan: een stukje opzij
 * (`zij`) en een stukje hoger (`til`), zodat bundels draden naast elkaar liggen in plaats van door
 * elkaar heen.
 */
export interface DraadBaan { zij: Vector3; til: number }

const GEEN_BAAN: DraadBaan = { zij: new Vector3(), til: 0 }

/** 0 bij de stekkers, 1 over het hele middenstuk: de draad gaat eerst omhoog en dan opzij. */
function plateau(t: number) {
  const s = (x: number) => { const k = Math.min(1, Math.max(0, x / 0.16)); return k * k * (3 - 2 * k) }
  return s(t) * s(1 - t)
}

class DraadKromme extends Curve<Vector3> {
  readonly boog: CubicBezierCurve3
  readonly baan: DraadBaan
  constructor(boog: CubicBezierCurve3, baan: DraadBaan) {
    super()
    this.boog = boog
    this.baan = baan
  }
  override getPoint(t: number, doel = new Vector3()) {
    return this.boog.getPoint(t, doel).addScaledVector(this.baan.zij, plateau(t))
  }
}

/** De boog van een jumperdraad, van bovenkant stekker tot bovenkant stekker. */
export function draadBoog(van: Vector3, naar: Vector3, baan: DraadBaan = GEEN_BAAN): Curve<Vector3> {
  const a = van.clone().setY(van.y + STEKKER)
  const b = naar.clone().setY(naar.y + STEKKER)
  const afstand = a.distanceTo(b)
  const til = 0.8 + Math.min(4.5, afstand * 0.3) + baan.til
  return new DraadKromme(new CubicBezierCurve3(a, a.clone().setY(a.y + til), b.clone().setY(b.y + til), b), baan)
}

/** Polyline van een draad (stekker in, boog, stekker uit), voor de stroomdeeltjes. */
export function draadLijn(van: Vector3, naar: Vector3, baan?: DraadBaan, stukken = 32): Vector3[] {
  return [van.clone(), ...draadBoog(van, naar, baan).getPoints(stukken), naar.clone()]
}

/** Kleinste afstand tussen twee draadbogen (in stappen langs beide bogen). */
function speling(p: Vector3[], q: Vector3[]) {
  let min = Infinity
  for (const a of p) for (const b of q) min = Math.min(min, a.distanceToSquared(b))
  return Math.sqrt(min)
}

const BAAN_BREED = 0.75
const BAAN_HOOG = 0.45

/**
 * Verdeel draden die (bijna) in dezelfde lijn liggen over banen naast elkaar. Twee draden horen bij
 * elkaar als ze ongeveer evenwijdig lopen, dicht bij elkaar liggen en elkaar (van boven gezien)
 * overlappen. Per groep wordt de volgorde gekozen waarbij de draden het verst uit elkaar blijven.
 */
export function draadBanen(draden: { id: string; van: Aansluitpunt; naar: Aansluitpunt }[], bordKolom = HEADER_START_KOLOM): Map<string, DraadBaan> {
  const info = draden.map((d) => {
    const a = punt3d(d.van, bordKolom)
    const b = punt3d(d.naar, bordKolom)
    const r = new Vector3(b.x - a.x, 0, b.z - a.z)
    const lengte = r.length()
    return { d, a, b, r: lengte > 1e-6 ? r.divideScalar(lengte) : new Vector3(1, 0, 0), lengte }
  })
  const ouder = info.map((_, i) => i)
  const wortel = (i: number): number => (ouder[i] === i ? i : (ouder[i] = wortel(ouder[i])))
  const banen = new Map<string, DraadBaan>()
  const boog = (i: number) => draadBoog(info[i].a, info[i].b, banen.get(info[i].d.id)).getPoints(40)
  const bogen = info.map((_, i) => boog(i))
  for (let i = 0; i < info.length; i++) {
    for (let j = i + 1; j < info.length; j++) {
      const p = info[i], q = info[j]
      if (p.lengte < 1 || q.lengte < 1) continue
      // Raken de gewone bogen elkaar, of liggen ze in dezelfde lijn? Dan samen verdelen.
      if (speling(bogen[i], bogen[j]) < 0.45) { ouder[wortel(j)] = wortel(i); continue }
      if (Math.abs(p.r.x * q.r.z - p.r.z * q.r.x) > 0.3) continue
      const dwars = (v: Vector3) => Math.abs((v.x - p.a.x) * p.r.z - (v.z - p.a.z) * p.r.x)
      if (Math.max(dwars(q.a), dwars(q.b)) > 1.2) continue
      const langs = (v: Vector3) => (v.x - p.a.x) * p.r.x + (v.z - p.a.z) * p.r.z
      const [q1, q2] = [langs(q.a), langs(q.b)].sort((x, y) => x - y)
      if (Math.min(p.lengte, q2) - Math.max(0, q1) < 0.5) continue
      ouder[wortel(j)] = wortel(i)
    }
  }
  verdeel()

  // Raakt een draad daarna nog een draad uit een andere groep? Til de losse (of kortste) draad wat op.
  const grootte = (i: number) => info.filter((_, k) => wortel(k) === wortel(i)).length
  for (let ronde = 0; ronde < 8; ronde++) {
    const nu = info.map((_, i) => boog(i))
    let geraakt = false
    for (let i = 0; i < info.length; i++) {
      for (let j = i + 1; j < info.length; j++) {
        if (speling(nu[i], nu[j]) >= 0.5) continue
        const k = grootte(i) !== grootte(j) ? (grootte(i) < grootte(j) ? i : j) : info[i].lengte < info[j].lengte ? i : j
        const oud = banen.get(info[k].d.id) ?? GEEN_BAAN
        banen.set(info[k].d.id, { zij: oud.zij.clone(), til: oud.til + BAAN_HOOG })
        geraakt = true
      }
    }
    if (!geraakt) break
  }
  return banen

  function verdeel() {
  const groepen = new Map<number, number[]>()
  info.forEach((_, i) => groepen.set(wortel(i), [...(groepen.get(wortel(i)) ?? []), i]))
  for (const leden of groepen.values()) {
    if (leden.length < 2) continue
    const eerste = info[leden[0]]
    // Opzij = loodrecht op de draden, naar de middengleuf toe: dan waaieren ze als een nette regenboog
    // over het breadboard in plaats van laag over de rand te hangen.
    const zij = new Vector3(-eerste.r.z, 0, eerste.r.x)
    const midden = leden.reduce((m, i) => m.add(info[i].a).add(info[i].b), new Vector3()).divideScalar(leden.length * 2)
    midden.z -= (punt3d('e1').z + punt3d('f1').z) / 2
    if (zij.dot(midden) > 0) zij.negate()
    const langs = (v: Vector3) => v.x * eerste.r.x + v.z * eerste.r.z
    const begin = (i: number) => Math.min(langs(info[i].a), langs(info[i].b))
    const eind = (i: number) => Math.max(langs(info[i].a), langs(info[i].b))
    const volgordes = [
      [...leden].sort((i, j) => begin(i) - begin(j)),
      [...leden].sort((i, j) => begin(j) - begin(i)),
      [...leden].sort((i, j) => eind(i) - eind(j)),
      [...leden].sort((i, j) => eind(j) - eind(i)),
      [...leden].sort((i, j) => info[i].lengte - info[j].lengte),
      [...leden].sort((i, j) => info[j].lengte - info[i].lengte),
    ]
    let beste: { score: number; banen: Map<string, DraadBaan> } | null = null
    for (const volgorde of volgordes) {
      for (const hoog of [1, 0, -1]) {
        const kandidaat = new Map<string, DraadBaan>()
        volgorde.forEach((i, k) => kandidaat.set(info[i].d.id, {
          zij: zij.clone().multiplyScalar(k * BAAN_BREED),
          til: hoog >= 0 ? hoog * k * BAAN_HOOG : (volgorde.length - 1 - k) * BAAN_HOOG,
        }))
        const lijnen = volgorde.map((i) => draadBoog(info[i].a, info[i].b, kandidaat.get(info[i].d.id)).getPoints(40))
        let score = Infinity
        for (let x = 0; x < lijnen.length; x++) for (let y = x + 1; y < lijnen.length; y++) score = Math.min(score, speling(lijnen[x], lijnen[y]))
        if (!beste || score > beste.score + 1e-3) beste = { score, banen: kandidaat }
      }
    }
    for (const [id, b] of beste!.banen) banen.set(id, b)
  }
  }
}
