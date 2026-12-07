/**
 * Het eenvoudige rekenmodel achter de speeltuinen: genoeg om het gedrag te laten zien,
 * geen precieze simulatie.
 */
import type { Bron, Stroompad } from './netten'
import type { LedKleur } from './types'

/** Typische drempel (voorwaartse spanning) per kleur, uit de tabel in de handleiding. */
export const DREMPEL: Record<LedKleur, number> = { rood: 2.0, geel: 2.05, groen: 2.1, blauw: 3.1, wit: 3.1 }

export const LED_KLEUR_HEX: Record<LedKleur, string> = {
  rood: '#ff3b3b', geel: '#ffd60a', groen: '#2fd27a', blauw: '#3d8bff', wit: '#f4f4f8',
}

/** Stroom in mA door een LED met serieweerstand. Verkeerd om of onder de drempel: 0. */
export function ledStroom(spanning: number, kleur: LedKleur, ohm: number, omgekeerd = false): number {
  if (omgekeerd) return 0
  const over = spanning - DREMPEL[kleur]
  return over > 0 ? (over / ohm) * 1000 : 0
}

/** Hoe fel de LED oogt (0–1). LEDs zijn al bij 1 mA goed zichtbaar; boven ± 15 mA wordt het nauwelijks feller. */
export function helderheid(mA: number): number {
  if (mA <= 0) return 0
  return Math.min(1, 0.28 + 0.72 * Math.sqrt(Math.min(mA, 15) / 15))
}

/** Duur van één "stroomgolf" in seconden: meer stroom is sneller. */
export function stroomDuur(mA: number): number {
  return Math.max(0.18, Math.min(3, 1.6 / Math.sqrt(Math.max(mA, 0.05))))
}

export const MAX_LED_MA = 20
export const STANDAARD_WAARDEN = [10, 22, 47, 100, 150, 220, 330, 470, 1000, 2200, 4700, 10000]

/** Spanning van een bron in volt. */
export function bronSpanning(bron: Bron): number {
  return bron.soort === 'pin' && bron.pin === '5V' ? 5 : 3.3
}

/**
 * Eén stroompad als serieschakeling: I = (V − som van de drempels) / som van de weerstanden.
 * Geeft de stroom in mA en de spanning per net-id. Een knop telt als gewone draad.
 */
export function rekenPad(pad: Stroompad): { mA: number; spanning: Map<number, number> } {
  const V = bronSpanning(pad.bron)
  const onderdelen = pad.stappen.flatMap((s) => (s.soort === 'onderdeel' ? [s.onderdeel] : []))
  const netten = pad.stappen.flatMap((s) => (s.soort === 'net' ? [s.net] : []))
  const drempels = onderdelen.reduce((t, o) => t + (o.type === 'led' ? DREMPEL[o.kleur] : 0), 0)
  const ohm = onderdelen.reduce((t, o) => t + (o.type === 'weerstand' ? o.ohm : 0), 0)
  const over = V - drempels
  const mA = over <= 0 ? 0 : ohm === 0 ? Infinity : (over / ohm) * 1000

  const spanning = new Map<number, number>()
  let v = V
  netten.forEach((net, i) => {
    spanning.set(net.id, Math.max(0, i === netten.length - 1 ? 0 : v))
    const o = onderdelen[i]
    if (!o) return
    if (o.type === 'weerstand') v -= mA === Infinity ? v : (mA / 1000) * o.ohm
    if (o.type === 'led') v = mA > 0 ? v - DREMPEL[o.kleur] : 0
  })
  return { mA, spanning }
}
