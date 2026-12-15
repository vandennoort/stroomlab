/**
 * Het eenvoudige rekenmodel achter de speeltuinen: genoeg om het gedrag te laten zien,
 * geen precieze simulatie.
 */
import type { Brug } from '../hardware/onderdelen'
import type { Bron, Stroompad } from './netten'
import type { LedKleur } from './types'

/** Typische drempel (voorwaartse spanning) per kleur, uit de tabel in de handleiding. */
export const DREMPEL: Record<LedKleur, number> = { rood: 2.0, geel: 2.05, groen: 2.1, blauw: 3.1, wit: 3.1 }

export const LED_KLEUR_HEX: Record<LedKleur, string> = {
  rood: '#ff3b3b', geel: '#ffd60a', groen: '#2fd27a', blauw: '#3d8bff', wit: '#f4f4f8',
}

/** De spanning die over een brug wegvalt als er stroom loopt: een LED naar kleur, een transistor ± 0,7 V. */
export function drempelVan(b: Brug): number {
  return b.drempel ?? (b.licht ? DREMPEL[b.licht] : 0)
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
  if (bron.soort === 'chip') return bron.spanning ?? 3.3
  return bron.pin === '5V' ? 5 : 3.3
}

/**
 * Eén stroompad als serieschakeling: I = (V − som van de drempels) / som van de weerstanden.
 * Geeft de stroom in mA en de spanning per net-id. Een knop telt als gewone draad. Bij PWM is de
 * stroom het gemiddelde: de stroom als hij aan is, maal het deel van de tijd dat hij aan is.
 */
export function rekenPad(pad: Stroompad): { mA: number; piek: number; spanning: Map<number, number> } {
  const V = bronSpanning(pad.bron)
  const bruggen = pad.stappen.flatMap((s) => (s.soort === 'onderdeel' ? [s.brug] : []))
  const netten = pad.stappen.flatMap((s) => (s.soort === 'net' ? [s.net] : []))
  const drempels = bruggen.reduce((t, b) => t + drempelVan(b), 0)
  const ohm = bruggen.reduce((t, b) => t + (b.ohm ?? 0), 0)
  const over = V - drempels
  const vol = over <= 0 ? 0 : ohm === 0 ? Infinity : (over / ohm) * 1000

  const spanning = new Map<number, number>()
  let v = V
  netten.forEach((net, i) => {
    spanning.set(net.id, Math.max(0, i === netten.length - 1 ? 0 : v))
    const b = bruggen[i]
    if (!b) return
    if (b.ohm) v -= vol === Infinity ? v : (vol / 1000) * b.ohm
    if (drempelVan(b)) v = vol > 0 ? v - drempelVan(b) : 0
  })
  const duty = pad.duty ?? 1
  return { mA: vol === Infinity || vol === 0 ? vol : vol * duty, piek: vol, spanning }
}

/** Achtervoegsel in `helderheden` voor een motor die linksom draait: `m1:linksom`. */
export const LINKSOM = ':linksom'

/** Draait een motor (sleutel = onderdeel-id), en welke kant op? 1 rechtsom, −1 linksom, 0 stil. Hoe snel: × duty. */
export function draairichting(helder: Map<string, number>, id: string): number {
  const h = helder.get(id) ?? 0
  return helder.has(`${id}${LINKSOM}`) ? -h : h
}

/** Helderheid per lichtgevende brug (`led1`, `rgb1.rood`, `seg1.a`) voor alle stroompaden. */
export function helderheden(paden: Stroompad[]): Map<string, number> {
  const uit = new Map<string, number>()
  for (const pad of paden) {
    // Bij PWM ziet je oog het gemiddelde licht: de volle helderheid, minder naarmate hij korter aan is.
    const h = (pad.duty ?? 1) > 0 ? helderheid(rekenPad(pad).piek) * Math.sqrt(pad.duty ?? 1) : 0
    for (const s of pad.stappen) {
      if (s.soort === 'onderdeel' && s.brug.licht) uit.set(s.brug.sleutel, Math.max(uit.get(s.brug.sleutel) ?? 0, h))
      // Een module die stroom krijgt, staat aan (scherm verlicht, ledstrip klaar voor kleuren); een zoemer zoemt.
      if (s.soort === 'onderdeel' && (s.brug.onderdeel.type === 'module' || s.brug.geluid)) uit.set(s.brug.sleutel, pad.duty ?? 1)
    }
    // Een motor: welke kant draait hij op? Stroom van `naar` naar `van` is linksom (zie draairichting).
    pad.stappen.forEach((s, i) => {
      if (s.soort !== 'onderdeel' || !s.brug.draait) return
      const voor = pad.stappen[i - 1]
      const vooruit = voor?.soort === 'net' && voor.net.aansluitingen.some((a) => a.sleutel === s.brug.van)
      if (!vooruit) uit.set(`${s.brug.sleutel}${LINKSOM}`, 1)
    })
  }
  return uit
}
