/**
 * 3D-modellen van de bouwtafel. Alles wordt uit code opgebouwd (geen modelbestanden), zodat elk
 * onderdeel precies in de gaatjes uit het bouwbestand staat.
 */
import {
  BoxGeometry, CanvasTexture, Color, CurvePath, CylinderGeometry, Group, InstancedMesh, LatheGeometry,
  LineCurve3, Mesh, MeshBasicMaterial, MeshStandardMaterial, MultiplyBlending, Object3D, PlaneGeometry, SphereGeometry, SRGBColorSpace,
  TorusGeometry, TubeGeometry, Vector2, Vector3, type Material,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { KOLOMMEN, RAILS, RIJEN_BOVEN, RIJEN_ONDER, railGatBestaat } from '../hardware/breadboard'
import { CHIP_NAAM, chipGaatjes } from '../hardware/chips'
import { kleurcode } from '../hardware/onderdelen'
import { LED_KLEUR_HEX } from '../model/elektriciteit'
import { SEGMENTEN, cijferGaatjes } from '../hardware/cijfer'
import { MODULES, STRIP_PIXELS } from '../hardware/modules'
import { draairichting } from '../model/elektriciteit'
import type { Aansluitpunt, Chip, Cijferdisplay, Draad, Knop, Led, Module, ModuleBeeld, Onderdeel, RgbLed, Sensor, Transistor, Weerstand, Zoemer } from '../model/types'
import { SENSOREN } from '../hardware/sensoren'
import { BORD_HOOGTE, BORD_Y, BREADBOARD_HOOGTE, KANAAL_Y, moduleHoek, railY, rijY , type Plek } from '../weergave/geometrie'
import { DRAAD_KLEUR, RING_HEX } from '../weergave/kleuren'
import { BB_DIKTE, HEADER_TOP, MODULE_PIN_TOP, PCB_TOP, STEKKER, draadBoog, draadLijn, type DraadBaan, headerPosities, punt3d, wereldX, wereldZ } from './ruimte'

// ── Materialen ────────────────────────────────────────────────────────────────

export const metaal = new MeshStandardMaterial({ color: '#c9ccd2', metalness: 0.92, roughness: 0.28 })
const zwartPlastic = new MeshStandardMaterial({ color: '#17181b', roughness: 0.55 })
const stekkerPlastic = new MeshStandardMaterial({ color: '#202125', roughness: 0.4 })

function canvas(b: number, h: number) {
  const c = document.createElement('canvas')
  c.width = b
  c.height = h
  return [c, c.getContext('2d')!] as const
}

function textuur(c: HTMLCanvasElement) {
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Een dun pootje of draadje langs een reeks punten (met scherpe knikken). */
function poot(punten: Vector3[], straal = 0.07, mat: Material = metaal) {
  const pad = new CurvePath<Vector3>()
  for (let i = 0; i < punten.length - 1; i++) pad.add(new LineCurve3(punten[i], punten[i + 1]))
  return new Mesh(new TubeGeometry(pad, 12 * (punten.length - 1), straal, 6, false), mat)
}

// ── Breadboard ────────────────────────────────────────────────────────────────

const PX = 40 // canvaspixels per gaatje

export interface BreadboardModel {
  groep: Group
  /** Materialen die doorzichtig worden in röntgenmodus. */
  huid: MeshStandardMaterial[]
  /** Tot welke x (wereld) het breadboard doorzichtig is; schuift van `van` naar `tot` bij röntgen. */
  scan: { x: { value: number }; van: number; tot: number }
  /** De metalen stripjes binnenin. */
  strips: Group
}

/**
 * Röntgen loopt als een scanlijn over het breadboard: links van de lijn is het materiaal doorzichtig
 * (`rest` is wat er overblijft), rechts nog dicht. Op de lijn zelf gloeit het.
 */
function metScan(mat: MeshStandardMaterial, rest: number, x: { value: number }) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uScan = x
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vScanX;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvScanX = (modelMatrix * vec4(transformed, 1.0)).x;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uScan;\nvarying float vScanX;')
      .replace('#include <opaque_fragment>', `
        float scanAf = vScanX - uScan;
        float lijn = exp(-abs(scanAf) * 2.2);
        diffuseColor.a *= max(mix(${rest.toFixed(2)}, 1.0, smoothstep(-0.3, 0.3, scanAf)), lijn);
        outgoingLight = mix(outgoingLight, vec3(0.05, 1.5, 1.2), lijn * 0.9);
        #include <opaque_fragment>`)
  }
}

export function maakBreadboard(): BreadboardModel {
  const groep = new Group()
  const breedte = KOLOMMEN + 2
  const diepte = BREADBOARD_HOOGTE

  const lichaamMat = new MeshStandardMaterial({ color: '#e2e0d9', roughness: 0.62 })
  const lichaam = new Mesh(new RoundedBoxGeometry(breedte, BB_DIKTE, diepte, 4, 0.35), lichaamMat)
  lichaam.position.set(wereldX(breedte / 2 - 0.5), -BB_DIKTE / 2 - 0.001, wereldZ(diepte / 2))
  lichaam.castShadow = true
  lichaam.receiveShadow = true
  groep.add(lichaam)

  // Bovenkant: gaatjes, rails, cijfers en letters, getekend op een canvas.
  const [c, g] = canvas(breedte * PX, Math.round(diepte * PX))
  g.fillStyle = '#ebe9e3'
  g.fillRect(0, 0, c.width, c.height)
  const px = (kolom: number) => (kolom + 0.5) * PX
  // Middenkanaal
  const kanaal = g.createLinearGradient(0, (KANAAL_Y - 0.45) * PX, 0, (KANAAL_Y + 0.45) * PX)
  kanaal.addColorStop(0, '#c9c6bd'); kanaal.addColorStop(0.5, '#dcd9d1'); kanaal.addColorStop(1, '#e6e3dc')
  g.fillStyle = kanaal
  g.fillRect(PX * 0.6, (KANAAL_Y - 0.45) * PX, c.width - PX * 1.2, 0.9 * PX)
  // Raillijnen
  const lijn = (y: number, kleur: string) => {
    g.strokeStyle = kleur; g.lineWidth = PX * 0.08
    g.beginPath(); g.moveTo(px(1) - PX * 0.4, y * PX); g.lineTo(px(KOLOMMEN) + PX * 0.4, y * PX); g.stroke()
  }
  lijn(0.12, '#2f6fd9'); lijn(2.12, '#d92d2d'); lijn(14.92, '#2f6fd9'); lijn(16.95, '#d92d2d')
  g.font = `600 ${PX * 0.62}px Inter, system-ui, sans-serif`
  g.textAlign = 'center'; g.textBaseline = 'middle'
  for (const [y, t, k] of [[0.6, '−', '#2f6fd9'], [1.6, '+', '#d92d2d'], [15.4, '−', '#2f6fd9'], [16.4, '+', '#d92d2d']] as const) {
    g.fillStyle = k
    g.fillText(t, px(0) - PX * 0.05, y * PX)
    g.fillText(t, px(KOLOMMEN + 1) - PX * 0.25, y * PX)
  }
  // Gaatjes
  const gat = (x: number, y: number) => {
    const s = PX * 0.44
    g.fillStyle = '#2d2d33'
    g.beginPath(); g.roundRect(x - s / 2, y - s / 2, s, s, PX * 0.08); g.fill()
    g.fillStyle = '#56565e'
    g.fillRect(x - s / 2, y - s / 2, s, PX * 0.07)
  }
  for (let k = 1; k <= KOLOMMEN; k++) {
    for (const r of [...RIJEN_BOVEN, ...RIJEN_ONDER]) gat(px(k), rijY(r) * PX)
    if (railGatBestaat(k)) for (const rail of RAILS) gat(px(k), railY(rail) * PX)
  }
  // Nummers en letters
  g.fillStyle = '#8a887f'
  g.font = `500 ${PX * 0.42}px Inter, system-ui, sans-serif`
  for (let k = 1; k <= KOLOMMEN; k++) {
    if (k !== 1 && k % 5 !== 0) continue
    g.fillText(String(k), px(k), 2.62 * PX)
    g.fillText(String(k), px(k), 14.4 * PX)
  }
  for (const r of [...RIJEN_BOVEN, ...RIJEN_ONDER]) {
    g.fillText(r, px(0) + PX * 0.1, rijY(r) * PX)
    g.fillText(r, px(KOLOMMEN + 1) - PX * 0.1, rijY(r) * PX)
  }
  const bovenMat = new MeshStandardMaterial({ map: textuur(c), roughness: 0.7 })
  const boven = new Mesh(new BoxGeometry(breedte - 0.3, 0.02, diepte - 0.3), bovenMat)
  boven.position.set(wereldX(breedte / 2 - 0.5), -0.008, wereldZ(diepte / 2))
  boven.receiveShadow = true
  // In röntgenmodus is het breadboard doorzichtig: dan eerst het breadboard tekenen en daarna de
  // doorzichtige LED's, anders valt het er vanuit sommige hoeken overheen.
  lichaam.renderOrder = boven.renderOrder = -1
  groep.add(boven)

  // Metalen stripjes binnenin (zichtbaar in röntgenmodus).
  const strips = new Group()
  const stripMat = new MeshStandardMaterial({ color: '#e8c375', metalness: 0.7, roughness: 0.3, emissive: '#8a6418', emissiveIntensity: 0.9 })
  const kort = new InstancedMesh(new BoxGeometry(0.42, 0.5, 4.5), stripMat, KOLOMMEN * 2)
  const m = new Object3D()
  let i = 0
  for (let k = 1; k <= KOLOMMEN; k++) {
    for (const yMid of [(rijY('a') + rijY('e')) / 2, (rijY('f') + rijY('j')) / 2]) {
      m.position.set(wereldX(k), -0.6, wereldZ(yMid))
      m.updateMatrix()
      kort.setMatrixAt(i++, m.matrix)
    }
  }
  strips.add(kort)
  for (const rail of RAILS) {
    const lang = new Mesh(new BoxGeometry(KOLOMMEN - 0.4, 0.5, 0.42), stripMat)
    lang.position.set(wereldX((KOLOMMEN + 1) / 2), -0.6, wereldZ(railY(rail)))
    strips.add(lang)
  }
  strips.visible = false
  groep.add(strips)

  const van = wereldX(-0.5) - 4
  const tot = wereldX(breedte - 0.5) + 4
  const x = { value: van }
  metScan(lichaamMat, 0.08, x)
  metScan(bovenMat, 0.22, x)

  return { groep, huid: [lichaamMat, bovenMat], scan: { x, van, tot }, strips }
}

// ── Uitbreidingsbord met ESP32 ────────────────────────────────────────────────

export interface BordModel {
  groep: Group
  aanLampje: MeshStandardMaterial
}

export function maakBord(bordKolom: number): BordModel {
  const groep = new Group()
  const links = bordKolom - 3.2
  const breedte = 13 + 6.4
  const pcb = new Mesh(
    new RoundedBoxGeometry(breedte, 0.5, BORD_HOOGTE, 3, 0.3),
    new MeshStandardMaterial({ color: '#15171c', roughness: 0.5, metalness: 0.1 }),
  )
  pcb.position.set(wereldX(links + breedte / 2), PCB_TOP - 0.25, wereldZ(BORD_Y + BORD_HOOGTE / 2))
  pcb.castShadow = pcb.receiveShadow = true
  groep.add(pcb)

  // Opdruk: pinnamen naast de headers.
  const [c, g] = canvas(Math.round(breedte * PX), BORD_HOOGTE * PX)
  g.fillStyle = '#15171c'
  g.fillRect(0, 0, c.width, c.height)
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.font = `600 ${PX * 0.34}px "JetBrains Mono", ui-monospace, monospace`
  for (const h of headerPosities(bordKolom)) {
    const x = (h.pos.x - wereldX(links)) * PX
    const y = h.header === 'J3' ? 1.05 * PX : (BORD_HOOGTE - 0.45) * PX
    g.fillStyle = h.pin === 'GND' ? '#9aa0aa' : h.pin === '3V3' || h.pin === '5V' ? '#ff8d8d' : '#e6e6ea'
    g.save(); g.translate(x, y); g.fillText(h.pin.replace('IO', ''), 0, 0); g.restore()
  }
  g.fillStyle = '#7d828c'
  g.font = `600 ${PX * 0.36}px Inter, system-ui, sans-serif`
  g.textAlign = 'left'
  g.fillText('J3', PX * 0.35, 2.2 * PX)
  g.fillText('J6', PX * 0.35, (BORD_HOOGTE - 1.6) * PX)
  const opdruk = new Mesh(new BoxGeometry(breedte - 0.4, 0.01, BORD_HOOGTE - 0.4), new MeshStandardMaterial({ map: textuur(c), roughness: 0.6 }))
  opdruk.material.map!.repeat.set((breedte - 0.4) / breedte, (BORD_HOOGTE - 0.4) / BORD_HOOGTE)
  opdruk.material.map!.offset.set(0.2 / breedte, 0.2 / BORD_HOOGTE)
  opdruk.position.set(pcb.position.x, PCB_TOP + 0.005, pcb.position.z)
  opdruk.receiveShadow = true
  groep.add(opdruk)

  // Twee vrouwelijke headers (14 pinnen).
  const headerHoogte = HEADER_TOP - PCB_TOP
  for (const zY of [BORD_Y + 2.2, BORD_Y + BORD_HOOGTE - 1.6]) {
    const blok = new Mesh(new BoxGeometry(14, headerHoogte, 1), zwartPlastic)
    blok.position.set(wereldX(bordKolom + 6.5), PCB_TOP + headerHoogte / 2, wereldZ(zY))
    blok.castShadow = true
    groep.add(blok)
    for (let i = 0; i < 14; i++) {
      const gat = new Mesh(new BoxGeometry(0.4, 0.02, 0.4), new MeshStandardMaterial({ color: '#050506' }))
      gat.position.set(wereldX(bordKolom + i), HEADER_TOP + 0.005, wereldZ(zY))
      groep.add(gat)
    }
  }

  // De ESP32-module tussen de headers.
  const module = new Mesh(new RoundedBoxGeometry(9, 0.3, 3.2, 2, 0.1), new MeshStandardMaterial({ color: '#1f3a5f', roughness: 0.5 }))
  module.position.set(wereldX(bordKolom + 5.2), PCB_TOP + 0.4, wereldZ(BORD_Y + 4.65))
  module.castShadow = true
  groep.add(module)
  const kap = new Mesh(new RoundedBoxGeometry(6.2, 0.45, 2.6, 2, 0.06), new MeshStandardMaterial({ color: '#cfd3d9', metalness: 0.9, roughness: 0.35 }))
  kap.position.set(module.position.x - 1.1, PCB_TOP + 0.75, module.position.z)
  kap.castShadow = true
  groep.add(kap)
  const [kc, kg] = canvas(256, 108)
  kg.fillStyle = '#cfd3d9'; kg.fillRect(0, 0, 256, 108)
  kg.fillStyle = '#5b5f68'; kg.font = '700 30px Inter, system-ui, sans-serif'; kg.textAlign = 'center'
  kg.fillText('ESP32', 128, 50)
  kg.font = '500 16px Inter, system-ui, sans-serif'; kg.fillText('WROOM-32E', 128, 78)
  const kapLabel = new Mesh(new BoxGeometry(5.6, 0.01, 2.2), new MeshStandardMaterial({ map: textuur(kc), metalness: 0.6, roughness: 0.4 }))
  kapLabel.position.set(kap.position.x, PCB_TOP + 0.98, kap.position.z)
  groep.add(kapLabel)
  // Antenne-zigzag
  const antenne = new Mesh(new BoxGeometry(1.6, 0.04, 2.4), new MeshStandardMaterial({ color: '#c9a227', metalness: 0.8, roughness: 0.3 }))
  antenne.position.set(module.position.x + 3.4, PCB_TOP + 0.57, module.position.z)
  groep.add(antenne)
  // USB-aansluiting aan de linkerkant
  const usb = new Mesh(new RoundedBoxGeometry(1.6, 0.9, 2.2, 2, 0.15), new MeshStandardMaterial({ color: '#b9bec6', metalness: 0.95, roughness: 0.25 }))
  usb.position.set(wereldX(links + 0.4), PCB_TOP + 0.45, module.position.z)
  usb.castShadow = true
  groep.add(usb)
  // Aan-lampje
  const aanLampje = new MeshStandardMaterial({ color: '#3a0d0d', emissive: '#ff2a2a', emissiveIntensity: 0 })
  const lampje = new Mesh(new BoxGeometry(0.5, 0.25, 0.3), aanLampje)
  lampje.position.set(wereldX(links + 1.6), PCB_TOP + 0.12, wereldZ(BORD_Y + 7))
  groep.add(lampje)

  return { groep, aanLampje }
}

// ── Onderdelen ────────────────────────────────────────────────────────────────

export interface OnderdeelModel {
  onderdeel: Onderdeel
  groep: Group
  /** Polyline waarlangs stroom door het onderdeel loopt, van aansluiting `van` naar `naar`. */
  doorgang(van: string, naar: string): Vector3[]
  /** De gaatjes waar dit onderdeel in zit (voor de landingsrimpel). */
  gaatjes: Vector3[]
  /** Het middelpunt (voor de camera). */
  midden: Vector3
  /** `h`: de helderheid van dit onderdeel; `alle`: per lichtgevend deel (`rgb1.rood`, `seg1.a`). */
  helderheid?(h: number, alle: Map<string, number>): void
  /** Wat een module laat zien (tekst, pixels). */
  beeld?(b: ModuleBeeld | undefined): void
  indrukken?(ja: boolean): void
  /** Per frame bijwerken (veren, animaties). */
  tik?(dt: number): void
}

function markeer(groep: Group, id: string) {
  groep.traverse((o) => {
    o.userData.onderdeel = id
    if ((o as Mesh).isMesh && !o.userData.geenSchaduw) { o.castShadow = true; o.receiveShadow = true }
  })
  return groep
}

function midden(punten: Vector3[]) {
  const m = new Vector3()
  punten.forEach((p) => m.add(p))
  return m.divideScalar(Math.max(1, punten.length))
}

/** Standaard doorgang: omhoog langs het eerste pootje, door het midden, omlaag langs het tweede. */
function doorgangVia(a: Vector3, b: Vector3, hoogte: number, mid?: Vector3): Vector3[] {
  const m = mid ?? midden([a, b]).setY(hoogte)
  return [a.clone(), a.clone().setY(hoogte), m, b.clone().setY(hoogte), b.clone()]
}

let vlekTextuur: CanvasTexture | null = null

/**
 * De lichtvlek van een LED op het breadboard. Bewust geen echte lamp (PointLight): verandert het
 * aantal lampen, dan moet three.js alle shaders opnieuw compileren, en dat kostte ruim een seconde
 * per LED die erbij kwam.
 */
function maakLichtvlek(x: number, z: number, kleur: Color) {
  if (!vlekTextuur) {
    const [c, g] = canvas(128, 128)
    const verloop = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    verloop.addColorStop(0, 'rgba(255,255,255,1)')
    verloop.addColorStop(0.35, 'rgba(255,255,255,0.42)')
    verloop.addColorStop(0.7, 'rgba(255,255,255,0.1)')
    verloop.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = verloop
    g.fillRect(0, 0, 128, 128)
    vlekTextuur = textuur(c)
  }
  const straal = 5
  // Afgekapt op de rand van het breadboard, zodat de vlek er niet naast zweeft.
  const rand = 0.15
  const x1 = Math.max(x - straal, wereldX(-0.5) + rand), x2 = Math.min(x + straal, wereldX(KOLOMMEN + 1.5) - rand)
  const z1 = Math.max(z - straal, wereldZ(0) + rand), z2 = Math.min(z + straal, wereldZ(BREADBOARD_HOOGTE) - rand)
  const vorm = new PlaneGeometry(x2 - x1, z2 - z1).rotateX(-Math.PI / 2).translate((x1 + x2) / 2, 0.02, (z1 + z2) / 2)
  const plek = vorm.getAttribute('position')
  const uv = vorm.getAttribute('uv')
  for (let i = 0; i < plek.count; i++) uv.setXY(i, (plek.getX(i) - x) / (2 * straal) + 0.5, (plek.getZ(i) - z) / (2 * straal) + 0.5)
  // Vermenigvuldigen: het witte breadboard krijgt de kleur van de LED, de donkere gaatjes blijven donker.
  const mat = new MeshBasicMaterial({
    map: vlekTextuur, color: kleur, transparent: true, opacity: 0, depthWrite: false, toneMapped: false,
    blending: MultiplyBlending, premultipliedAlpha: true,
  })
  const vlek = new Mesh(vorm, mat)
  vlek.visible = false
  vlek.renderOrder = -0.5 // op het breadboard, onder de LED's
  vlek.raycast = () => {} // niet aanwijsbaar: de gaatjes eronder wel
  vlek.userData.geenSchaduw = true
  vlek.userData.gloed = true
  return { vlek, mat }
}

export function maakLed(led: Led, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const a = punt3d(led.pootjes.anode, bordKolom)
  const k = punt3d(led.pootjes.kathode, bordKolom)
  const m = midden([a, k])
  const voet = 1.25
  const kleur = new Color(LED_KLEUR_HEX[led.kleur])
  const richting = k.clone().sub(a).setY(0).normalize()
  const naarA = richting.clone().multiplyScalar(-0.32)
  const naarK = richting.clone().multiplyScalar(0.32)
  groep.add(poot([a.clone().setY(-0.5), a.clone().setY(0.55), m.clone().add(naarA).setY(voet)]))
  groep.add(poot([k.clone().setY(-0.5), k.clone().setY(0.55), m.clone().add(naarK).setY(voet)]))

  const huls = new MeshStandardMaterial({
    color: kleur.clone().lerp(new Color('#ffffff'), 0.15), roughness: 0.12, metalness: 0,
    transparent: true, opacity: 0.82, emissive: kleur, emissiveIntensity: 0, depthWrite: false,
  })
  const kraag = new Mesh(new CylinderGeometry(1.08, 1.08, 0.22, 32), huls)
  kraag.position.set(m.x, voet + 0.11, m.z)
  const lijf = new Mesh(new CylinderGeometry(0.96, 0.96, 1.5, 32), huls)
  lijf.position.set(m.x, voet + 0.22 + 0.75, m.z)
  const kop = new Mesh(new SphereGeometry(0.96, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), huls)
  kop.position.set(m.x, voet + 0.22 + 1.5, m.z)
  const kern = new MeshStandardMaterial({ color: '#bbbbbb', emissive: kleur, emissiveIntensity: 0, roughness: 0.4 })
  const chipje = new Mesh(new BoxGeometry(0.3, 0.12, 0.3), kern)
  chipje.position.set(m.x, voet + 0.9, m.z)
  // Gloeikern: HDR-kleur, zodat de bloom hem oppikt. Geschaald naar helderheid van de kleur,
  // zodat rood en blauw even fel ogen als geel.
  const lum = 0.2126 * kleur.r + 0.7152 * kleur.g + 0.0722 * kleur.b
  const gloeiMat = new MeshBasicMaterial({ color: kleur.clone(), transparent: true, opacity: 0, toneMapped: false, depthWrite: false })
  const gloei = new Mesh(new SphereGeometry(0.55, 20, 12), gloeiMat)
  gloei.position.set(m.x, voet + 1.35, m.z)
  gloei.userData.geenSchaduw = true
  gloei.userData.gloed = true
  gloei.renderOrder = 5 // na de huls tekenen, anders dekt die de gloed af
  groep.add(kraag, lijf, kop, chipje, gloei)
  const { vlek, mat: vlekMat } = maakLichtvlek(m.x, m.z, kleur)
  groep.add(vlek)

  return {
    onderdeel: led, groep: markeer(groep, led.id), gaatjes: [a, k], midden: m.clone().setY(1.5),
    doorgang: (van) => {
      const [p, q] = van === 'anode' ? [a, k] : [k, a]
      return doorgangVia(p, q, voet, m.clone().setY(voet + 1.2))
    },
    helderheid(h) {
      huls.emissiveIntensity = h * 1.6
      huls.opacity = 0.82 + h * 0.15
      kern.emissiveIntensity = h * 4
      vlek.visible = h > 0
      vlekMat.opacity = Math.min(1, h) * 0.6
      gloeiMat.opacity = h > 0 ? 1 : 0
      gloeiMat.color.copy(kleur).multiplyScalar((h * 1.25) / Math.max(0.05, lum))
    },
  }
}

export function maakWeerstand(r: Weerstand, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const a = punt3d(r.pootjes.a, bordKolom)
  const b = punt3d(r.pootjes.b, bordKolom)
  const hoogte = 1.05
  const afstand = a.distanceTo(b)
  const lengte = Math.min(2.6, Math.max(1.2, afstand - 0.9))
  const m = midden([a, b]).setY(hoogte)
  const richting = b.clone().sub(a).normalize()
  const eindA = m.clone().addScaledVector(richting, -lengte / 2)
  const eindB = m.clone().addScaledVector(richting, lengte / 2)
  groep.add(poot([a.clone().setY(-0.5), a.clone().setY(hoogte - 0.25), a.clone().setY(hoogte), eindA]))
  groep.add(poot([b.clone().setY(-0.5), b.clone().setY(hoogte - 0.25), b.clone().setY(hoogte), eindB]))

  // "Hondenbotje": dikker aan de uiteinden.
  const h = lengte / 2
  const profiel = [
    [0.0, -h], [0.34, -h + 0.02], [0.44, -h + 0.18], [0.44, -h + 0.5], [0.37, -h + 0.68],
    [0.37, h - 0.68], [0.44, h - 0.5], [0.44, h - 0.18], [0.34, h - 0.02], [0.0, h],
  ].map(([x, y]) => new Vector2(x, y))
  const lichaam = new Mesh(new LatheGeometry(profiel, 32), new MeshStandardMaterial({ color: '#7fa6d6', roughness: 0.45 }))
  const asGroep = new Group()
  asGroep.add(lichaam)
  // Kleurringen: kant `a` heeft de eerste ring.
  const ringen = kleurcode(r.ohm)
  const posities = [-0.77, -0.38, -0.16, 0.06, 0.66].map((f) => f * h)
  ringen.forEach((kleur, i) => {
    const y = posities[i]
    const straal = Math.abs(y) > h - 0.55 ? 0.455 : 0.385
    const ring = new Mesh(new CylinderGeometry(straal, straal, 0.15, 32), new MeshStandardMaterial({ color: RING_HEX[kleur], roughness: 0.5 }))
    ring.position.y = y
    asGroep.add(ring)
  })
  asGroep.position.copy(m)
  asGroep.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), richting)
  groep.add(asGroep)

  return {
    onderdeel: r, groep: markeer(groep, r.id), gaatjes: [a, b], midden: m,
    doorgang: (van) => {
      const [p, q] = van === 'a' ? [a, b] : [b, a]
      const over = hoogte + 0.55
      return [p.clone(), p.clone().setY(over), q.clone().setY(over), q.clone()]
    },
  }
}

export function maakDraad(d: Draad, bordKolom: Plek, baan?: DraadBaan): OnderdeelModel {
  const groep = new Group()
  const van = punt3d(d.van, bordKolom)
  const naar = punt3d(d.naar, bordKolom)
  const kleur = DRAAD_KLEUR[d.kleur]
  const mat = new MeshStandardMaterial({ color: kleur, roughness: 0.42 })
  const boog = draadBoog(van, naar, baan)
  groep.add(new Mesh(new TubeGeometry(boog, 96, 0.17, 10, false), mat))
  for (const p of [van, naar]) {
    const huisje = new Mesh(new RoundedBoxGeometry(0.86, STEKKER, 0.86, 2, 0.1), stekkerPlastic)
    huisje.position.set(p.x, p.y + STEKKER / 2 + 0.02, p.z)
    groep.add(huisje)
    const kraag = new Mesh(new CylinderGeometry(0.22, 0.26, 0.3, 12), mat)
    kraag.position.set(p.x, p.y + STEKKER + 0.1, p.z)
    groep.add(kraag)
    const pin = new Mesh(new BoxGeometry(0.22, 0.6, 0.22), metaal)
    pin.position.set(p.x, p.y - 0.28, p.z)
    groep.add(pin)
  }
  return {
    onderdeel: d, groep: markeer(groep, d.id), gaatjes: [van, naar], midden: boog.getPoint(0.5),
    // Net boven op de draad, zodat de kraaltjes eroverheen rollen in plaats van erin te verdwijnen.
    doorgang: (v) => {
      const lijn = draadLijn(van, naar, baan).map((p, i, alle) => (i === 0 || i === alle.length - 1 ? p : p.clone().setY(p.y + 0.24)))
      return v === 'van' ? lijn : lijn.reverse()
    },
  }
}

export function maakKnop(k: Knop, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const p = (['a1', 'a2', 'b1', 'b2'] as const).map((n) => punt3d(k.pootjes[n], bordKolom))
  const m = midden(p)
  const basisH = 1.4
  const breedte = Math.max(2.4, Math.abs(p[2].x - p[0].x) + 0.6)
  const diepte = Math.max(2.4, Math.abs(p[1].z - p[0].z) + 0.4)
  for (const q of p) {
    const naarBinnen = m.clone().sub(q).setY(0).multiplyScalar(0.25)
    groep.add(poot([q.clone().setY(-0.5), q.clone().setY(0.25), q.clone().add(naarBinnen).setY(0.45)], 0.09))
  }
  const basis = new Mesh(new RoundedBoxGeometry(breedte, basisH, diepte, 2, 0.12), zwartPlastic)
  basis.position.set(m.x, 0.25 + basisH / 2, m.z)
  const plaat = new Mesh(new BoxGeometry(breedte * 0.96, 0.08, diepte * 0.96), metaal)
  plaat.position.set(m.x, 0.25 + basisH + 0.04, m.z)
  const dop = new Group()
  const dopMat = new MeshStandardMaterial({ color: '#25262b', roughness: 0.35 })
  const dopLijf = new Mesh(new CylinderGeometry(0.75, 0.82, 0.7, 32), dopMat)
  dopLijf.position.y = 0.35
  const dopTop = new Mesh(new CylinderGeometry(0.62, 0.75, 0.12, 32), dopMat)
  dopTop.position.y = 0.76
  dop.add(dopLijf, dopTop)
  const dopY = 0.25 + basisH + 0.08
  dop.position.set(m.x, dopY, m.z)
  groep.add(basis, plaat, dop)

  let doel = 0
  let nu = 0

  return {
    onderdeel: k, groep: markeer(groep, k.id), gaatjes: p, midden: m.clone().setY(1.6),
    doorgang: (van, naar) => {
      const a = punt3d(k.pootjes[van as 'a1'], bordKolom)
      const b = punt3d(k.pootjes[naar as 'b1'], bordKolom)
      return doorgangVia(a, b, 0.5, m.clone().setY(dopY + 0.3))
    },
    indrukken(ja) { doel = ja ? 1 : 0 },
    tik(dt) {
      nu += (doel - nu) * Math.min(1, dt * 22)
      dop.position.y = dopY - nu * 0.32
    },
  }
}

export function maakChip(c: Chip, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const gaten = chipGaatjes(c)
  const punten = gaten ? [...gaten.values()].map((g) => punt3d(g as Aansluitpunt, bordKolom)) : [punt3d(c.pin1, bordKolom)]
  const m = midden(punten)
  const xs = punten.map((p) => p.x)
  const lengte = Math.max(...xs) - Math.min(...xs) + 1
  const breedte = 1.35
  const hoogte = 0.75
  const onder = 0.42
  for (const p of punten) {
    const naarBinnen = Math.sign(m.z - p.z)
    const zijkant = m.z - naarBinnen * (breedte / 2)
    const been = new Mesh(new BoxGeometry(0.32, 0.06, Math.abs(zijkant - p.z) + 0.05), metaal)
    been.position.set(p.x, onder + 0.2, (zijkant + p.z) / 2)
    const recht = new Mesh(new BoxGeometry(0.2, onder + 0.7, 0.06), metaal)
    recht.position.set(p.x, (onder + 0.2) / 2 - 0.25, p.z)
    groep.add(been, recht)
  }
  const [tc, tg] = canvas(512, 96)
  tg.fillStyle = '#1b1c20'; tg.fillRect(0, 0, 512, 96)
  tg.fillStyle = '#b9bcc4'; tg.font = '600 40px "JetBrains Mono", ui-monospace, monospace'
  tg.textAlign = 'center'; tg.textBaseline = 'middle'
  tg.fillText(CHIP_NAAM[c.model], 256, 50)
  const lichaam = new Mesh(new RoundedBoxGeometry(lengte, hoogte, breedte, 2, 0.08), new MeshStandardMaterial({ color: '#1b1c20', roughness: 0.6 }))
  lichaam.position.set(m.x, onder + hoogte / 2, m.z)
  const tekst = new Mesh(new BoxGeometry(lengte * 0.7, 0.01, breedte * 0.45), new MeshStandardMaterial({ map: textuur(tc), roughness: 0.6 }))
  tekst.position.set(m.x, onder + hoogte + 0.006, m.z)
  // Pin 1 in rij f = inkeping links (kleinere x).
  const pin1 = punt3d(c.pin1, bordKolom)
  const inkepingX = pin1.x < m.x ? m.x - lengte / 2 : m.x + lengte / 2
  const inkeping = new Mesh(new CylinderGeometry(0.28, 0.28, 0.05, 24, 1, false, 0, Math.PI * 2), new MeshStandardMaterial({ color: '#0b0b0d' }))
  inkeping.position.set(inkepingX, onder + hoogte + 0.01, m.z)
  const stip = new Mesh(new CylinderGeometry(0.11, 0.11, 0.03, 16), new MeshStandardMaterial({ color: '#3b3c42' }))
  stip.position.set(pin1.x, onder + hoogte + 0.01, pin1.z + Math.sign(m.z - pin1.z) * 0.38)
  groep.add(lichaam, tekst, inkeping, stip)

  return {
    onderdeel: c, groep: markeer(groep, c.id), gaatjes: punten, midden: m.clone().setY(1),
    doorgang: () => [],
  }
}

export function maakOnderdeel(o: Onderdeel, bordKolom: Plek, baan?: DraadBaan): OnderdeelModel {
  switch (o.type) {
    case 'led': return maakLed(o, bordKolom)
    case 'weerstand': return maakWeerstand(o, bordKolom)
    case 'draad': return maakDraad(o, bordKolom, baan)
    case 'knop': return maakKnop(o, bordKolom)
    case 'chip': return maakChip(o, bordKolom)
    case 'rgb-led': return maakRgbLed(o, bordKolom)
    case 'cijfer': return maakCijfer(o, bordKolom)
    case 'module':
      switch (o.model) {
        case 'lcd1602': return maakLcd(o, bordKolom)
        case 'ws2812': return maakStrip(o, bordKolom)
        case 'motor': return maakMotor(o, bordKolom)
        case 'pomp': return maakPomp(o, bordKolom)
        case 'servo': return maakServo(o, bordKolom)
        default: return maakSensorModule(o, bordKolom)
      }
    case 'transistor': return maakTransistor(o, bordKolom)
    case 'zoemer': return maakZoemer(o, bordKolom)
    case 'sensor': return maakSensor(o, bordKolom)
  }
}

// ── Transistor ────────────────────────────────────────────────────────────────

/** Een TO-92-huisje: een halve cilinder met de platte kant naar voren (naar rij j), drie pootjes eronder. */
export function maakTransistor(tr: Transistor, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const namen = ['e', 'b', 'c'] as const
  const p = namen.map((n) => punt3d(tr.pootjes[n], bordKolom))
  const m = midden(p)
  const voet = 1.3
  // Het huisje staat boven de middelste poot; de buitenste poten buigen er schuin naartoe.
  const lijfX = p[1].x
  p.forEach((q, i) => {
    const naarVoet = new Vector3(lijfX + (i - 1) * 0.5, voet, m.z)
    groep.add(poot([q.clone().setY(-0.5), q.clone().setY(0.5), naarVoet], 0.06))
  })
  const hoogte = 1.8
  const vorm = new CylinderGeometry(0.9, 0.9, hoogte, 32, 1, false, -Math.PI / 2, Math.PI)
  const lijf = new Mesh(vorm, zwartPlastic)
  // De halve cilinder: de ronde kant naar achteren (−z), de platte kant naar voren (+z).
  lijf.rotation.y = Math.PI
  lijf.position.set(lijfX, voet + hoogte / 2, m.z)
  const [tc, g] = canvas(128, 128)
  g.fillStyle = '#1b1c20'
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = '#d9dade'
  g.font = 'bold 30px system-ui, sans-serif'
  g.textAlign = 'center'
  g.fillText('S8050', 64, 60)
  g.font = 'bold 40px system-ui, sans-serif'
  g.fillText('N', 64, 104)
  const vlak = new Mesh(new PlaneGeometry(1.75, hoogte * 0.96), new MeshStandardMaterial({ map: textuur(tc), roughness: 0.6 }))
  vlak.position.set(lijfX, voet + hoogte / 2, m.z + 0.005)
  groep.add(lijf, vlak)
  return {
    onderdeel: tr, groep: markeer(groep, tr.id), gaatjes: p, midden: m.clone().setY(1.5),
    doorgang: (van, naar) => {
      const a = p[namen.indexOf(van as (typeof namen)[number])] ?? p[1]
      const b = p[namen.indexOf(naar as (typeof namen)[number])] ?? p[0]
      return doorgangVia(a, b, voet, new Vector3(lijfX, voet + hoogte * 0.5, m.z + 0.3))
    },
  }
}

// ── Zoemer ────────────────────────────────────────────────────────────────────

/** Een ronde zoemer (12 mm) op twee pootjes, met geluidsringen die uitdijen zolang hij zoemt. */
export function maakZoemer(z: Zoemer, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const plus = punt3d(z.pootjes.plus, bordKolom)
  const min = punt3d(z.pootjes.min, bordKolom)
  const m = midden([plus, min])
  const voet = 0.3
  const hoogte = 3.6
  for (const q of [plus, min]) groep.add(poot([q.clone().setY(-0.5), q.clone().setY(voet + 0.2)], 0.07))
  const lijf = new Mesh(new CylinderGeometry(2.35, 2.35, hoogte, 48), zwartPlastic)
  lijf.position.set(m.x, voet + hoogte / 2, m.z)
  groep.add(lijf)
  if (z.soort === 'passief') {
    // Een passieve zoemer: het groene printje is aan de onderkant te zien.
    const print = new Mesh(new CylinderGeometry(2.2, 2.2, 0.16, 48), new MeshStandardMaterial({ color: '#1f6b3a', roughness: 0.7 }))
    print.position.set(m.x, voet + 0.08, m.z)
    groep.add(print)
  }
  const gat = new Mesh(new CylinderGeometry(0.45, 0.45, 0.05, 24), new MeshStandardMaterial({ color: '#050506' }))
  gat.position.set(m.x, voet + hoogte + 0.01, m.z)
  const ring = new Mesh(new TorusGeometry(1.6, 0.05, 8, 48).rotateX(Math.PI / 2), new MeshStandardMaterial({ color: '#2c2d32', roughness: 0.5 }))
  ring.position.set(m.x, voet + hoogte + 0.01, m.z)
  // Het plusje bovenop, aan de kant van de pluspoot.
  const plusTeken = new Mesh(new BoxGeometry(0.6, 0.03, 0.14), new MeshStandardMaterial({ color: '#d9dade' }))
  const plusTeken2 = new Mesh(new BoxGeometry(0.14, 0.03, 0.6), plusTeken.material)
  const plek = plus.clone().sub(m).setY(0).normalize().multiplyScalar(1.1).add(m).setY(voet + hoogte + 0.02)
  plusTeken.position.copy(plek)
  plusTeken2.position.copy(plek)
  groep.add(gat, ring, plusTeken, plusTeken2)

  // Geluidsgolven: drie ringen die om de beurt opstijgen en vervagen.
  const golfMat = new MeshBasicMaterial({ color: '#7fd6ff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })
  const golven = [0, 1, 2].map(() => {
    const g = new Mesh(new TorusGeometry(1, 0.06, 6, 48).rotateX(Math.PI / 2), golfMat.clone())
    g.userData.geenSchaduw = true
    g.userData.gloed = true
    g.visible = false
    groep.add(g)
    return g
  })
  let aan = false
  let fase = 0
  return {
    onderdeel: z, groep: markeer(groep, z.id), gaatjes: [plus, min], midden: m.clone().setY(2),
    doorgang: (van) => {
      const [a, b] = van === 'plus' ? [plus, min] : [min, plus]
      return doorgangVia(a, b, voet, m.clone().setY(voet + hoogte * 0.6))
    },
    helderheid(h) {
      aan = h > 0
      for (const g of golven) g.visible = aan
    },
    tik(dt) {
      if (!aan) return
      fase = (fase + dt * 1.1) % 1
      golven.forEach((g, i) => {
        const u = (fase + i / 3) % 1
        g.scale.setScalar(1.2 + u * 2.2)
        g.position.set(m.x, voet + hoogte + 0.3 + u * 1.6, m.z)
        ;(g.material as MeshBasicMaterial).opacity = 0.7 * (1 - u)
      })
    },
  }
}

// ── RGB-LED ───────────────────────────────────────────────────────────────────

export function maakRgbLed(led: RgbLed, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const namen = ['rood', 'kathode', 'groen', 'blauw'] as const
  const p = namen.map((n) => punt3d(led.pootjes[n], bordKolom))
  const m = midden(p)
  const voet = 1.6
  const richting = p[3].clone().sub(p[0]).setY(0).normalize()
  p.forEach((q, i) => {
    const naarVoet = m.clone().addScaledVector(richting, (i - 1.5) * 0.28).setY(voet)
    groep.add(poot([q.clone().setY(-0.5), q.clone().setY(0.6), naarVoet]))
  })
  // Melkwit huisje: de drie kleuren mengen erin tot één kleur.
  const huls = new MeshStandardMaterial({
    color: '#f2f3f7', roughness: 0.3, metalness: 0, transparent: true, opacity: 0.9,
    emissive: new Color('#000000'), emissiveIntensity: 1, depthWrite: false,
  })
  const kraag = new Mesh(new CylinderGeometry(1.08, 1.08, 0.22, 32), huls)
  kraag.position.set(m.x, voet + 0.11, m.z)
  const lijf = new Mesh(new CylinderGeometry(0.96, 0.96, 1.5, 32), huls)
  lijf.position.set(m.x, voet + 0.22 + 0.75, m.z)
  const kop = new Mesh(new SphereGeometry(0.96, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), huls)
  kop.position.set(m.x, voet + 0.22 + 1.5, m.z)
  const gloeiMat = new MeshBasicMaterial({ color: new Color(), transparent: true, opacity: 0, toneMapped: false, depthWrite: false })
  const gloei = new Mesh(new SphereGeometry(0.55, 20, 12), gloeiMat)
  gloei.position.set(m.x, voet + 1.35, m.z)
  gloei.userData.geenSchaduw = true
  gloei.userData.gloed = true
  gloei.renderOrder = 5
  groep.add(kraag, lijf, kop, gloei)
  const { vlek, mat: vlekMat } = maakLichtvlek(m.x, m.z, new Color('#ffffff'))
  groep.add(vlek)
  const kanalen = { rood: new Color('#ff2020'), groen: new Color('#20ff40'), blauw: new Color('#2050ff') }

  return {
    onderdeel: led, groep: markeer(groep, led.id), gaatjes: p, midden: m.clone().setY(1.8),
    doorgang: (van, naar) => {
      const a = punt3d(led.pootjes[van as 'rood'], bordKolom)
      const b = punt3d(led.pootjes[naar as 'kathode'], bordKolom)
      return doorgangVia(a, b, voet, m.clone().setY(voet + 1.2))
    },
    helderheid(_h, alle) {
      const mix = new Color(0, 0, 0)
      let max = 0
      for (const k of ['rood', 'groen', 'blauw'] as const) {
        const h = alle.get(`${led.id}.${k}`) ?? 0
        max = Math.max(max, h)
        mix.add(kanalen[k].clone().multiplyScalar(h))
      }
      huls.emissive.copy(mix).multiplyScalar(1.4)
      vlek.visible = max > 0
      vlekMat.color.copy(mix).lerp(new Color('#ffffff'), 0.25)
      vlekMat.opacity = max * 0.6
      gloeiMat.opacity = max > 0 ? 1 : 0
      gloeiMat.color.copy(mix).multiplyScalar(1.8)
    },
  }
}

// ── 7-segmentdisplay ──────────────────────────────────────────────────────────

/** Ligging van de segmenten op het display: midden (x, z) en maat (b, d), in gaatjes. */
const SEGMENT_VORM: Record<string, [number, number, number, number]> = {
  a: [0.15, -2.3, 1.7, 0.36], g: [0, 0, 1.7, 0.36], d: [-0.15, 2.3, 1.7, 0.36],
  f: [-1.0, -1.15, 0.36, 1.9], b: [1.3, -1.15, 0.36, 1.9],
  e: [-1.3, 1.15, 0.36, 1.9], c: [1.0, 1.15, 0.36, 1.9],
  dp: [1.85, 2.35, 0.4, 0.4],
}

export function maakCijfer(c: Cijferdisplay, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const gaten = cijferGaatjes(c)
  const punten = gaten ? [...gaten.values()].map((g) => punt3d(g, bordKolom)) : [punt3d(c.pin1, bordKolom)]
  const m = midden(punten)
  const hoogte = 1.6
  for (const q of punten) groep.add(poot([q.clone().setY(-0.5), q.clone().setY(0.4)], 0.08))
  const lijf = new Mesh(new RoundedBoxGeometry(5, hoogte, 7.4, 2, 0.08), new MeshStandardMaterial({ color: '#d8d9dc', roughness: 0.6 }))
  lijf.position.set(m.x, 0.4 + hoogte / 2, m.z)
  const voorkant = new Mesh(new BoxGeometry(4.7, 0.02, 7.1), new MeshStandardMaterial({ color: '#2a2b30', roughness: 0.5 }))
  voorkant.position.set(m.x, 0.4 + hoogte + 0.01, m.z)
  groep.add(lijf, voorkant)
  const segmenten = new Map<string, MeshStandardMaterial>()
  for (const seg of SEGMENTEN) {
    const [x, z, b, d] = SEGMENT_VORM[seg]
    const mat = new MeshStandardMaterial({ color: '#4a1a1e', emissive: new Color('#ff2a3a'), emissiveIntensity: 0, roughness: 0.4 })
    const vorm = seg === 'dp' ? new CylinderGeometry(b / 2, b / 2, 0.06, 16) : new BoxGeometry(b, 0.06, d)
    const mesh = new Mesh(vorm, mat)
    // Iets schuin, zoals op een echt display.
    if (seg !== 'dp') mesh.rotation.y = b < d ? -0.08 : 0
    mesh.position.set(m.x + x, 0.4 + hoogte + 0.04, m.z + z)
    mesh.userData.geenSchaduw = true
    groep.add(mesh)
    segmenten.set(seg, mat)
  }
  return {
    onderdeel: c, groep: markeer(groep, c.id), gaatjes: punten, midden: m.clone().setY(2),
    doorgang: (van, naar) => {
      const a = punt3d(gaten?.get(van) ?? c.pin1, bordKolom)
      const b = punt3d(gaten?.get(naar) ?? c.pin1, bordKolom)
      return doorgangVia(a, b, 0.4, m.clone().setY(0.4 + hoogte + 0.1))
    },
    helderheid(_h, alle) {
      for (const [seg, mat] of segmenten) {
        const h = alle.get(`${c.id}.${seg}`) ?? 0
        mat.emissiveIntensity = h * 3.2
        mat.color.set(h > 0 ? '#ff4050' : '#4a1a1e')
      }
    },
  }
}

// ── Modules naast het bord ────────────────────────────────────────────────────

/** De pinnen van een module: een zwart blokje met metalen pennen die omhoog steken. */
function modulePinnen(o: Module, bordKolom: Plek, groep: Group): Vector3[] {
  const punten = MODULES[o.model].pinnen.map((p) => punt3d(`mod:${o.model}:${p.naam}`, bordKolom))
  const zs = punten.map((p) => p.z)
  const blok = new Mesh(new BoxGeometry(0.9, 0.9, Math.max(...zs) - Math.min(...zs) + 1), zwartPlastic)
  blok.position.set(punten[0].x, PCB_TOP + 0.2, (Math.max(...zs) + Math.min(...zs)) / 2)
  groep.add(blok)
  for (const q of punten) {
    const pen = new Mesh(new BoxGeometry(0.2, MODULE_PIN_TOP - PCB_TOP + 0.3, 0.2), metaal)
    pen.position.set(q.x, (MODULE_PIN_TOP + PCB_TOP) / 2, q.z)
    groep.add(pen)
  }
  return punten
}

function moduleDoorgang(o: Module, bordKolom: Plek) {
  return (van: string, naar: string) => {
    const a = punt3d(`mod:${o.model}:${van}`, bordKolom)
    const b = punt3d(`mod:${o.model}:${naar}`, bordKolom)
    return [a, a.clone().setX(a.x + 1.4), b.clone().setX(b.x + 1.4), b]
  }
}

export function maakLcd(o: Module, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const def = MODULES[o.model]
  const hoek = moduleHoek(o.model, bordKolom)
  const x = wereldX(hoek.kolom + def.breedte / 2)
  const z = wereldZ(hoek.y + def.hoogte / 2)
  const pcb = new Mesh(new RoundedBoxGeometry(def.breedte, 0.4, def.hoogte, 2, 0.2), new MeshStandardMaterial({ color: '#1d7a3c', roughness: 0.55 }))
  pcb.position.set(x, PCB_TOP - 0.2, z)
  const rand = new Mesh(new RoundedBoxGeometry(def.breedte - 2.6, 1.0, def.hoogte - 4.2, 2, 0.1), zwartPlastic)
  rand.position.set(x + 0.6, PCB_TOP + 0.5, z)
  groep.add(pcb, rand)

  // Het scherm: een canvas met twee regels van 16 tekens, groen verlicht als het stroom krijgt.
  const [c, g] = canvas(1024, 256)
  const schermMat = new MeshBasicMaterial({ map: textuur(c), toneMapped: false })
  const scherm = new Mesh(new PlaneGeometry(def.breedte - 5, def.hoogte - 6.4).rotateX(-Math.PI / 2), schermMat)
  scherm.position.set(x + 0.6, PCB_TOP + 1.02, z)
  scherm.userData.geenSchaduw = true
  groep.add(scherm)
  let aan = false
  let regels: string[] = []
  const teken = () => {
    g.fillStyle = aan ? '#9fd13a' : '#4f5a2c'
    g.fillRect(0, 0, 1024, 256)
    for (let r = 0; r < 2; r++) {
      for (let k = 0; k < 16; k++) {
        const cx = 24 + k * 61.5
        const cy = 22 + r * 112
        g.fillStyle = aan ? 'rgba(0,0,0,0.06)' : 'rgba(0,0,0,0.12)'
        g.fillRect(cx, cy, 54, 98)
        const letter = (regels[r] ?? '')[k]
        if (aan && letter && letter !== ' ') {
          g.fillStyle = '#16210a'
          g.font = '600 86px "JetBrains Mono", ui-monospace, monospace'
          g.textAlign = 'center'; g.textBaseline = 'middle'
          g.fillText(letter, cx + 27, cy + 52)
        }
      }
    }
    schermMat.map!.needsUpdate = true
  }
  teken()
  const punten = modulePinnen(o, bordKolom, groep)
  return {
    onderdeel: o, groep: markeer(groep, o.id), gaatjes: punten, midden: new Vector3(x, 0, z),
    doorgang: moduleDoorgang(o, bordKolom),
    helderheid(h) {
      if ((h > 0) !== aan) { aan = h > 0; teken() }
    },
    beeld(b) {
      const nieuw = b?.regels ?? []
      if (nieuw.join('\n') !== regels.join('\n')) { regels = nieuw; teken() }
    },
  }
}

export function maakStrip(o: Module, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const def = MODULES[o.model]
  const hoek = moduleHoek(o.model, bordKolom)
  const z = wereldZ(hoek.y + def.hoogte / 2)
  const strip = new Mesh(new BoxGeometry(def.breedte, 0.15, def.hoogte), new MeshStandardMaterial({ color: '#eeeeea', roughness: 0.7 }))
  strip.position.set(wereldX(hoek.kolom + def.breedte / 2), PCB_TOP - 0.3, z)
  groep.add(strip)
  const pixels: { mat: MeshStandardMaterial; gloei: MeshBasicMaterial }[] = []
  const stap = def.breedte / STRIP_PIXELS
  for (let i = 0; i < STRIP_PIXELS; i++) {
    const px = wereldX(hoek.kolom + stap * (i + 0.5))
    const huis = new Mesh(new BoxGeometry(2, 0.6, 2), new MeshStandardMaterial({ color: '#f6f6f2', roughness: 0.5 }))
    huis.position.set(px, PCB_TOP + 0.05, z)
    const mat = new MeshStandardMaterial({ color: '#d9d4c8', emissive: new Color(), emissiveIntensity: 1, roughness: 0.3 })
    const lens = new Mesh(new CylinderGeometry(0.7, 0.7, 0.05, 24), mat)
    lens.position.set(px, PCB_TOP + 0.37, z)
    const gloei = new MeshBasicMaterial({ color: new Color(), transparent: true, opacity: 0, toneMapped: false, depthWrite: false })
    const bol = new Mesh(new SphereGeometry(0.5, 16, 8), gloei)
    bol.position.set(px, PCB_TOP + 0.5, z)
    bol.userData.geenSchaduw = true
    bol.userData.gloed = true
    groep.add(huis, lens, bol)
    pixels.push({ mat, gloei })
  }
  const punten = modulePinnen(o, bordKolom, groep)
  let aan = false
  let kleuren: string[] = []
  const zet = () => {
    pixels.forEach((p, i) => {
      const k = aan && kleuren[i] ? new Color(kleuren[i]) : new Color(0, 0, 0)
      const licht = k.r + k.g + k.b > 0.02
      p.mat.emissive.copy(k).multiplyScalar(1.6)
      p.gloei.opacity = licht ? 1 : 0
      p.gloei.color.copy(k).multiplyScalar(2)
    })
  }
  return {
    onderdeel: o, groep: markeer(groep, o.id), gaatjes: punten, midden: new Vector3(wereldX(hoek.kolom + def.breedte / 2), 0, z),
    doorgang: moduleDoorgang(o, bordKolom),
    helderheid(h) { if ((h > 0) !== aan) { aan = h > 0; zet() } },
    beeld(b) { kleuren = b?.pixels ?? []; zet() },
  }
}

/** Een punt van een module in de wereld: `k` en `r` in gaatjes vanaf de linkerbovenhoek. */
function moduleWereld(o: Module, bordKolom: Plek) {
  const hoek = moduleHoek(o.model, bordKolom)
  return (k: number, r: number) => [wereldX(hoek.kolom + k), wereldZ(hoek.y + r)] as const
}

/** De tafel onder een losse module. */
const MODULE_VOET = PCB_TOP - 0.4

/** Een liggende cilinder langs de x-as, van `x1` tot `x2`. */
function liggend(straal: number, x1: number, x2: number, mat: Material, segmenten = 32) {
  const m = new Mesh(new CylinderGeometry(straal, straal, x2 - x1, segmenten).rotateZ(Math.PI / 2), mat)
  m.position.x = (x1 + x2) / 2
  return m
}

/** Een gelijkstroommotortje op zijn kant, met een propeller op de as. Draait de kant op van de stroom. */
export function maakMotor(o: Module, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const w = moduleWereld(o, bordKolom)
  const r = 3.5
  const [, z] = w(0, 4.5)
  const y = MODULE_VOET + r
  const lijfMat = new MeshStandardMaterial({ color: '#b9bec6', metalness: 0.7, roughness: 0.35 })
  const lijf = liggend(r, w(2.2, 0)[0], w(9.8, 0)[0], lijfMat)
  const kap = liggend(r * 0.82, w(0.6, 0)[0], w(2.4, 0)[0], new MeshStandardMaterial({ color: '#f2c200', roughness: 0.5 }))
  const as = liggend(0.3, w(9.8, 0)[0], w(12.8, 0)[0], metaal, 12)
  for (const m of [lijf, kap, as]) { m.position.y = y; m.position.z = z; groep.add(m) }
  // Twee koperen lipjes achterop.
  for (const dz of [-1.6, 1.6]) {
    const lip = new Mesh(new BoxGeometry(0.9, 1.2, 0.5), new MeshStandardMaterial({ color: '#d08a4a', metalness: 0.8, roughness: 0.3 }))
    lip.position.set(w(0.2, 0)[0], y + 1.2, z + dz)
    groep.add(lip)
  }
  // De propeller: drie bladen in het vlak loodrecht op de as.
  const propeller = new Group()
  propeller.position.set(w(12.4, 0)[0], y, z)
  const bladMat = new MeshStandardMaterial({ color: '#f4f4f2', roughness: 0.45, transparent: true, opacity: 0.95 })
  for (let i = 0; i < 3; i++) {
    const blad = new Mesh(new BoxGeometry(0.25, 2.9, 1.1), bladMat)
    blad.position.y = 1.6
    blad.rotation.y = 0.35
    const arm = new Group()
    arm.rotation.x = (i * 2 * Math.PI) / 3
    arm.add(blad)
    propeller.add(arm)
  }
  propeller.add(liggend(0.6, -0.4, 0.4, new MeshStandardMaterial({ color: '#d92d2d', roughness: 0.5 }), 16))
  groep.add(propeller)

  const punten = modulePinnen(o, bordKolom, groep)
  let snelheid = 0
  let doel = 0
  return {
    onderdeel: o, groep: markeer(groep, o.id), gaatjes: punten, midden: new Vector3(w(8, 0)[0], 0, z),
    doorgang: moduleDoorgang(o, bordKolom),
    helderheid(_h, alle) { doel = draairichting(alle, o.id) },
    tik(dt) {
      // Een motor heeft tijd nodig om op gang te komen en uit te lopen.
      snelheid += (doel - snelheid) * Math.min(1, dt * 3)
      propeller.rotation.x += snelheid * dt * 18
    },
  }
}

/** Een dompelpompje op zijn kant. Loopt hij, dan spuiten er druppels uit de uitloop. */
export function maakPomp(o: Module, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const w = moduleWereld(o, bordKolom)
  const r = 3.5
  const [, z] = w(0, 5)
  const y = MODULE_VOET + r
  const zwart = new MeshStandardMaterial({ color: '#3a3d44', roughness: 0.6 })
  const lijf = liggend(r, w(1.4, 0)[0], w(10.6, 0)[0], zwart)
  const kop = liggend(r * 0.75, w(10.6, 0)[0], w(12, 0)[0], new MeshStandardMaterial({ color: '#50545c', roughness: 0.55 }))
  const buisMat = new MeshStandardMaterial({ color: '#c6d9e8', roughness: 0.2, transparent: true, opacity: 0.85 })
  const uitloop = liggend(0.7, w(12, 0)[0], w(15.2, 0)[0], buisMat, 16)
  for (const m of [lijf, kop, uitloop]) { m.position.y = y; m.position.z = z; groep.add(m) }

  const dropMat = new MeshBasicMaterial({ color: '#3d8bff', transparent: true, opacity: 0.9, toneMapped: false })
  const druppels = Array.from({ length: 8 }, () => {
    const d = new Mesh(new SphereGeometry(0.35, 10, 6), dropMat)
    d.userData.geenSchaduw = true
    d.visible = false
    groep.add(d)
    return d
  })
  const tuit = new Vector3(w(15.2, 0)[0], y, z)
  const punten = modulePinnen(o, bordKolom, groep)
  let aan = 0
  let fase = 0
  return {
    onderdeel: o, groep: markeer(groep, o.id), gaatjes: punten, midden: new Vector3(w(8, 0)[0], 0, z),
    doorgang: moduleDoorgang(o, bordKolom),
    helderheid(_h, alle) { aan = Math.abs(draairichting(alle, o.id)) },
    tik(dt) {
      fase = (fase + dt * 1.4) % 1
      druppels.forEach((d, i) => {
        d.visible = aan > 0
        if (!aan) return
        const u = (fase + i / druppels.length) % 1
        // Een straaltje: vooruit en naar beneden, als een worp.
        d.position.set(tuit.x + u * 5 * aan, tuit.y + u * 1.2 - u * u * 4.4, tuit.z)
      })
    },
  }
}

/** Een SG90-servo rechtop, met een wit armpje dat naar de hoek uit de code draait (0° rechts, 180° links). */
export function maakServo(o: Module, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const w = moduleWereld(o, bordKolom)
  const hoogte = 8
  const blauw = new MeshStandardMaterial({ color: '#2f74e6', roughness: 0.4 })
  const [cx, cz] = w(7.1, 4.5)
  const lijf = new Mesh(new RoundedBoxGeometry(10.2, hoogte, 5.8, 2, 0.3), blauw)
  lijf.position.set(cx, MODULE_VOET + hoogte / 2, cz)
  const lip = new Mesh(new BoxGeometry(13, 0.5, 4.6), new MeshStandardMaterial({ color: '#2763c9', roughness: 0.45 }))
  lip.position.set(cx, MODULE_VOET + hoogte * 0.72, cz)
  const [ax, az] = w(9.6, 4.5)
  const top = MODULE_VOET + hoogte
  const kop = new Mesh(new CylinderGeometry(1.5, 1.5, 0.9, 28), new MeshStandardMaterial({ color: '#2763c9', roughness: 0.45 }))
  kop.position.set(ax, top + 0.45, az)
  groep.add(lijf, lip, kop)

  const arm = new Group()
  arm.position.set(ax, top + 1.2, az)
  const wit = new MeshStandardMaterial({ color: '#f6f6f4', roughness: 0.5 })
  const balk = new Mesh(new RoundedBoxGeometry(5.6, 0.45, 1.1, 2, 0.2), wit)
  balk.position.x = 2.1
  const naaf = new Mesh(new CylinderGeometry(0.9, 0.9, 0.7, 20), wit)
  const schroef = new Mesh(new CylinderGeometry(0.3, 0.3, 0.75, 12), metaal)
  arm.add(balk, naaf, schroef)
  groep.add(arm)

  const punten = modulePinnen(o, bordKolom, groep)
  let doel = Math.PI / 2
  arm.rotation.y = doel
  return {
    onderdeel: o, groep: markeer(groep, o.id), gaatjes: punten, midden: new Vector3(cx, 0, cz),
    doorgang: moduleDoorgang(o, bordKolom),
    beeld(b) { if (b?.hoek !== undefined) doel = (b.hoek * Math.PI) / 180 },
    tik(dt) {
      // Een servo draait snel, maar niet meteen: ± 0,1 s per 60°.
      const stap = Math.min(Math.abs(doel - arm.rotation.y), dt * 10)
      arm.rotation.y += Math.sign(doel - arm.rotation.y) * stap
    },
  }
}

// ── Sensoren in het breadboard ───────────────────────────────────────────────

/** Een sensor die zelf in het breadboard steekt: pootjes recht omhoog, met het huisje erop. */
export function maakSensor(o: Sensor, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const namen = SENSOREN[o.model].pinnen.map((p) => p.naam)
  const p = namen.map((n) => punt3d(o.pootjes[n] ?? Object.values(o.pootjes)[0], bordKolom))
  const m = midden(p)
  const voet = o.model === 'potmeter' ? 0.4 : 1.2
  for (const q of p) groep.add(poot([q.clone().setY(-0.5), q.clone().setY(voet + 0.3)], 0.06))
  const breed = Math.max(...p.map((q) => q.x)) - Math.min(...p.map((q) => q.x))
  let top = voet + 1
  switch (o.model) {
    case 'kantel': {
      // Een zwart buisje rechtop, met het balletje binnenin.
      const buis = new Mesh(new CylinderGeometry(0.95, 0.95, 3, 28), zwartPlastic)
      buis.position.set(m.x, voet + 1.5, m.z)
      groep.add(buis)
      top = voet + 3
      break
    }
    case 'ldr': {
      // Een plat schijfje met een oranje kronkel erop.
      const [c, g] = canvas(128, 128)
      g.fillStyle = '#e9e4d6'; g.fillRect(0, 0, 128, 128)
      g.strokeStyle = '#c4462b'; g.lineWidth = 9
      g.beginPath()
      for (let i = 0; i < 6; i++) { g.moveTo(26, 22 + i * 17); g.lineTo(102, 22 + i * 17) }
      g.stroke()
      const schijf = new Mesh(new CylinderGeometry(1.0, 1.0, 0.5, 32), [
        new MeshStandardMaterial({ color: '#d6d0bf', roughness: 0.4 }),
        new MeshStandardMaterial({ map: textuur(c), roughness: 0.3 }),
        new MeshStandardMaterial({ color: '#d6d0bf' }),
      ])
      schijf.rotation.x = Math.PI / 2
      schijf.position.set(m.x, voet + 1.1, m.z)
      groep.add(schijf)
      top = voet + 2.1
      break
    }
    case 'thermistor': {
      // Een zwart druppeltje met "103" erop (10 × 10³ Ω).
      const kraal = new Mesh(new SphereGeometry(0.9, 24, 16), new MeshStandardMaterial({ color: '#2a2b30', roughness: 0.35 }))
      kraal.scale.set(1, 1, 0.55)
      kraal.position.set(m.x, voet + 0.9, m.z)
      groep.add(kraal)
      top = voet + 1.8
      break
    }
    case 'potmeter': {
      // Een blauw blokje over de drie pootjes, met een draaiknop met een streepje.
      const blok = new Mesh(new RoundedBoxGeometry(breed + 1.6, 1.6, 2.6, 2, 0.15), new MeshStandardMaterial({ color: '#2d6fd6', roughness: 0.45 }))
      blok.position.set(m.x, voet + 0.8, m.z - 0.6)
      const knop = new Mesh(new CylinderGeometry(1.1, 1.1, 1.4, 28), new MeshStandardMaterial({ color: '#f2f2ee', roughness: 0.5 }))
      knop.position.set(m.x, voet + 2.3, m.z - 0.6)
      const streep = new Mesh(new BoxGeometry(0.2, 0.05, 1), new MeshStandardMaterial({ color: '#3a3c42' }))
      streep.position.set(m.x, voet + 3.02, m.z - 1)
      groep.add(blok, knop, streep)
      top = voet + 3
      break
    }
    case 'dht11': {
      // Een blauw kastje rechtop, met een rooster van gleufjes aan de voorkant.
      const kast = new Mesh(new RoundedBoxGeometry(breed + 1.6, 6, 2.2, 2, 0.2), new MeshStandardMaterial({ color: '#3aa0e8', roughness: 0.5 }))
      kast.position.set(m.x, voet + 3, m.z)
      groep.add(kast)
      const gleufMat = new MeshStandardMaterial({ color: '#1d5f94', roughness: 0.7 })
      for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) {
        const gleuf = new Mesh(new BoxGeometry(0.9, 0.5, 0.05), gleufMat)
        gleuf.position.set(m.x + (k - 1) * 1.3, voet + 1.6 + r * 1.2, m.z + 1.11)
        groep.add(gleuf)
      }
      top = voet + 6
      break
    }
    case 'ir': {
      // Een zwart blokje met een bolletje aan de voorkant: daar komt het infrarood binnen.
      const kast = new Mesh(new RoundedBoxGeometry(breed + 1.2, 2.8, 1.4, 2, 0.15), zwartPlastic)
      kast.position.set(m.x, voet + 1.4, m.z)
      const bol = new Mesh(new SphereGeometry(0.75, 20, 12, 0, Math.PI), new MeshStandardMaterial({ color: '#141518', roughness: 0.15 }))
      bol.position.set(m.x, voet + 1.8, m.z + 0.7)
      groep.add(kast, bol)
      top = voet + 2.8
      break
    }
  }
  return {
    onderdeel: o, groep: markeer(groep, o.id), gaatjes: p, midden: m.clone().setY(top / 2),
    doorgang: (van, naar) => {
      const a = p[namen.indexOf(van)] ?? p[0]
      const b = p[namen.indexOf(naar)] ?? p[p.length - 1]
      return doorgangVia(a, b, voet, m.clone().setY(voet + 0.6))
    },
  }
}

// ── Sensormodules ────────────────────────────────────────────────────────────

const PRINT_KLEUR: Partial<Record<Module['model'], string>> = {
  obstakel: '#2d6fd6', lijn: '#2d6fd6', pir: '#2b8a4b', grond: '#1c1d21', joystick: '#1c1d21', ultrasoon: '#1f5fb8', fruit: '#8a6646',
}

/** Een sensormodule: een printje naast het bord, met wat hem herkenbaar maakt erop. */
export function maakSensorModule(o: Module, bordKolom: Plek): OnderdeelModel {
  const groep = new Group()
  const def = MODULES[o.model]
  const w = moduleWereld(o, bordKolom)
  const [cx, cz] = w(def.breedte / 2, def.hoogte / 2)
  const y = MODULE_VOET + 0.2
  const print = new Mesh(new RoundedBoxGeometry(def.breedte, 0.4, def.hoogte, 2, 0.2), new MeshStandardMaterial({ color: PRINT_KLEUR[o.model], roughness: 0.6 }))
  print.position.set(cx, y, cz)
  groep.add(print)
  const op = y + 0.2
  const zet = (mesh: Mesh, k: number, r: number, h: number) => {
    const [x, z] = w(k, r)
    mesh.position.set(x, op + h, z)
    groep.add(mesh)
    return mesh
  }
  const trimpot = (k: number, r: number) => {
    zet(new Mesh(new BoxGeometry(1.8, 1, 1.8), new MeshStandardMaterial({ color: '#2d6fd6', roughness: 0.45 })), k, r, 0.5)
    zet(new Mesh(new CylinderGeometry(0.6, 0.6, 0.2, 20), new MeshStandardMaterial({ color: '#f2f2ee' })), k, r, 1.1)
  }
  switch (o.model) {
    case 'obstakel': {
      // Rechts vooraan een heldere zender en een donkere ontvanger, liggend.
      for (const [r, kleur] of [[1.8, '#e8f0ff'], [4.2, '#1a1b1f']] as const) {
        const led = liggend(0.75, w(def.breedte - 2.6, 0)[0], w(def.breedte + 0.6, 0)[0], new MeshStandardMaterial({ color: kleur, roughness: 0.15, transparent: kleur !== '#1a1b1f', opacity: 0.9 }), 20)
        led.position.y = op + 0.8
        led.position.z = w(0, r)[1]
        groep.add(led)
      }
      trimpot(7, 3)
      break
    }
    case 'lijn': {
      // Onderop zit het oogje; van boven zie je een klein zwart blokje aan de rand.
      zet(new Mesh(new BoxGeometry(2.4, 1, 3.6), zwartPlastic), def.breedte - 1.8, def.hoogte / 2, 0.5)
      trimpot(6.5, 2.5)
      break
    }
    case 'pir': {
      // Een witte koepel van melkglas.
      const koepel = new Mesh(new SphereGeometry(4.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new MeshStandardMaterial({ color: '#f4f2ec', roughness: 0.65, transparent: true, opacity: 0.96 }))
      zet(koepel, def.breedte / 2 + 0.6, def.hoogte / 2, 0)
      break
    }
    case 'grond': {
      // Een lange pen met een punt; bovenaan het chipje en de stekker.
      zet(new Mesh(new BoxGeometry(2.2, 0.6, 2.2), zwartPlastic), 4, def.hoogte / 2, 0.3)
      const streep = new Mesh(new BoxGeometry(def.breedte - 10, 0.05, 0.4), new MeshStandardMaterial({ color: '#f2f2ee' }))
      zet(streep, def.breedte / 2 + 3, def.hoogte / 2, 0.02)
      break
    }
    case 'joystick': {
      // Een grijs voetstuk met een hendel en een zwarte dop.
      zet(new Mesh(new RoundedBoxGeometry(7, 2.2, 7, 2, 0.4), new MeshStandardMaterial({ color: '#8a8d94', roughness: 0.5 })), def.breedte / 2 + 1, def.hoogte / 2, 1.1)
      zet(new Mesh(new CylinderGeometry(0.5, 0.6, 2, 16), new MeshStandardMaterial({ color: '#6a6d74' })), def.breedte / 2 + 1, def.hoogte / 2, 3.2)
      zet(new Mesh(new CylinderGeometry(2.4, 2.4, 1.2, 32), zwartPlastic), def.breedte / 2 + 1, def.hoogte / 2, 4.6)
      break
    }
    case 'fruit': {
      // Acht stukken fruit op een plankje, in twee rijen naast elkaar.
      const kleuren = ['#f2d43b', '#d8342c', '#f28c28', '#7fa83a', '#7b3fa0', '#f5d76e', '#5a2d6e', '#b5c93e']
      kleuren.forEach((kleur, i) => {
        zet(new Mesh(new SphereGeometry(0.95, 24, 16), new MeshStandardMaterial({ color: kleur, roughness: 0.45 })), 3.4 + (i % 2) * 4.4, 1 + i, 0.9)
      })
      break
    }
    case 'ultrasoon': {
      // Twee zilveren ogen: de luidspreker en de microfoon.
      for (const r of [2, def.hoogte - 2]) {
        const oog = new Mesh(new CylinderGeometry(1.9, 1.9, 2.4, 32), new MeshStandardMaterial({ color: '#c9ccd2', metalness: 0.8, roughness: 0.35 }))
        zet(oog, def.breedte / 2 + 2, r, 1.2)
        zet(new Mesh(new CylinderGeometry(1.4, 1.4, 0.05, 32), new MeshStandardMaterial({ color: '#3a3c42' })), def.breedte / 2 + 2, r, 2.43)
      }
      break
    }
  }
  const punten = modulePinnen(o, bordKolom, groep)
  return {
    onderdeel: o, groep: markeer(groep, o.id), gaatjes: punten, midden: new Vector3(cx, 0, cz),
    doorgang: moduleDoorgang(o, bordKolom),
  }
}
