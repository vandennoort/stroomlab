/**
 * Waar loopt de stroom in 3D? Een stroompad (net → onderdeel → net …) wordt een lijn door de
 * echte draden, de strips in het breadboard en de pootjes van de onderdelen.
 */
import { Vector3 } from 'three'
import { stripVan } from '../hardware/breadboard'
import { aansluitingenVan, brugVan } from '../hardware/onderdelen'
import { rekenPad } from '../model/elektriciteit'
import type { Analyse, Net, Stroompad } from '../model/netten'
import type { Aansluitpunt, Draad, Onderdeel } from '../model/types'
import { draadLijn, punt3d } from './ruimte'

/** Hoogte waarop stroom "door een strip" loopt: net boven het oppervlak, zodat je het ziet. */
const STRIP_Y = 0.12

export interface StroomLijn {
  sleutel: string
  punten: Vector3[]
  mA: number
}

type Doorgang = (o: Onderdeel, van: string, naar: string) => Vector3[]

/** Kortste route binnen één net van strip `van` naar strip `naar`, via draden. */
function routeInNet(net: Net, van: { punt: Aansluitpunt; pos: Vector3 }, naar: { punt: Aansluitpunt; pos: Vector3 }, bordKolom: number): Vector3[] {
  const draden = [...new Set(net.aansluitingen.filter((a) => a.onderdeel.type === 'draad').map((a) => a.onderdeel as Draad))]
  const start = stripVan(van.punt)
  const doel = stripVan(naar.punt)
  // Breedte-eerst over strips; elke draad is een brug tussen twee strips.
  const vorige = new Map<string, { strip: string; draad: Draad; omgekeerd: boolean } | null>([[start, null]])
  const rij = [start]
  while (rij.length && !vorige.has(doel)) {
    const s = rij.shift()!
    for (const d of draden) {
      const [a, b] = [stripVan(d.van), stripVan(d.naar)]
      for (const [x, y, omgekeerd] of [[a, b, false], [b, a, true]] as const) {
        if (x === s && !vorige.has(y)) { vorige.set(y, { strip: s, draad: d, omgekeerd }); rij.push(y) }
      }
    }
  }
  if (!vorige.has(doel)) return [van.pos.clone(), naar.pos.clone()]

  const sprongen: { draad: Draad; omgekeerd: boolean }[] = []
  for (let s = doel; vorige.get(s); s = vorige.get(s)!.strip) sprongen.unshift(vorige.get(s)!)

  const lijn: Vector3[] = []
  let hier = van.pos.clone()
  const langsStrip = (p: Vector3, q: Vector3) => {
    if (p.distanceTo(q) < 0.01) return
    const verhoog = (v: Vector3) => (v.y > 0.5 ? v.clone() : v.clone().setY(STRIP_Y))
    lijn.push(verhoog(p), verhoog(q))
  }
  for (const { draad, omgekeerd } of sprongen) {
    const [inP, uitP] = omgekeerd ? [draad.naar, draad.van] : [draad.van, draad.naar]
    const a = punt3d(inP, bordKolom)
    const b = punt3d(uitP, bordKolom)
    langsStrip(hier, a)
    // Net boven op de draad, zodat de kraaltjes eroverheen rollen in plaats van erin te verdwijnen.
    lijn.push(...draadLijn(a, b).map((p, i, alle) => (i === 0 || i === alle.length - 1 ? p : p.clone().setY(p.y + 0.24))))
    hier = b
  }
  langsStrip(hier, naar.pos)
  return lijn
}

export function stroomLijnen(analyse: Analyse, doorgang: Doorgang, bordKolom: number): StroomLijn[] {
  return analyse.stroompaden.map((pad) => ({ sleutel: pad.sleutel, punten: lijnVoorPad(pad, analyse, doorgang, bordKolom), mA: rekenPad(pad).mA }))
}

function lijnVoorPad(pad: Stroompad, analyse: Analyse, doorgang: Doorgang, bordKolom: number): Vector3[] {
  const bronPunt: Aansluitpunt =
    pad.bron.soort === 'pin'
      ? `esp32:${pad.bron.pin}`
      : aansluitingenVan(pad.bron.chip).find((a) => a.sleutel === (pad.bron as { aansluiting: string }).aansluiting)!.punt
  let hier = { punt: bronPunt, pos: punt3d(bronPunt, bordKolom) }
  const lijn: Vector3[] = []

  for (let i = 1; i < pad.stappen.length; i += 2) {
    const stap = pad.stappen[i]
    const inNet = pad.stappen[i - 1]
    if (stap.soort !== 'onderdeel' || inNet.soort !== 'net') continue
    const o = stap.onderdeel
    const brug = brugVan(o, true)!
    const vooruit = analyse.netVan.get(brug.van) === inNet.net
    const [inSleutel, uitSleutel] = vooruit ? [brug.van, brug.naar] : [brug.naar, brug.van]
    const aansl = aansluitingenVan(o)
    const inA = aansl.find((a) => a.sleutel === inSleutel)!
    const uitA = aansl.find((a) => a.sleutel === uitSleutel)!
    const inPos = punt3d(inA.punt, bordKolom)
    lijn.push(...routeInNet(inNet.net, hier, { punt: inA.punt, pos: inPos }, bordKolom))
    lijn.push(...doorgang(o, inA.naam, uitA.naam))
    hier = { punt: uitA.punt, pos: punt3d(uitA.punt, bordKolom) }
  }

  // Laatste net: naar de GND-pin van het bord.
  const laatste = pad.stappen[pad.stappen.length - 1]
  if (laatste?.soort === 'net' && laatste.net.bordPinnen.includes('GND')) {
    const gnd: Aansluitpunt = 'esp32:GND'
    lijn.push(...routeInNet(laatste.net, hier, { punt: gnd, pos: punt3d(gnd, bordKolom) }, bordKolom))
  }
  return ontdubbel(lijn)
}

function ontdubbel(lijn: Vector3[]) {
  return lijn.filter((p, i) => i === 0 || p.distanceTo(lijn[i - 1]) > 1e-3)
}

/** Een lijn als afstandstabel, om er met constante snelheid langs te kunnen bewegen. */
export class Spoor {
  readonly lengte: number
  private cum: number[]
  readonly punten: Vector3[]
  constructor(punten: Vector3[]) {
    this.punten = punten
    this.cum = [0]
    for (let i = 1; i < punten.length; i++) this.cum.push(this.cum[i - 1] + punten[i].distanceTo(punten[i - 1]))
    this.lengte = this.cum[this.cum.length - 1] ?? 0
  }
  punt(afstand: number, uit: Vector3) {
    if (this.punten.length < 2) return uit.copy(this.punten[0] ?? new Vector3())
    const d = ((afstand % this.lengte) + this.lengte) % this.lengte
    let lo = 0
    let hi = this.cum.length - 1
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1
      if (this.cum[m] <= d) lo = m
      else hi = m
    }
    const t = (d - this.cum[lo]) / Math.max(1e-6, this.cum[hi] - this.cum[lo])
    return uit.lerpVectors(this.punten[lo], this.punten[hi], t)
  }
}
