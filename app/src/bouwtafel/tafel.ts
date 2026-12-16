/**
 * De 3D-scène van de bouwtafel: licht, camera, onderdelen, aanwijzen en klikken, animaties en
 * stroomdeeltjes. React (Bouwtafel.tsx) bepaalt wát er te zien is; deze klasse hoe het eruitziet.
 */
import {
  ACESFilmicToneMapping, AdditiveBlending, Box3, CanvasTexture, Color, DirectionalLight, DoubleSide, Fog,
  Group, HemisphereLight, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D,
  PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Raycaster, RepeatWrapping, RingGeometry,
  Scene, SphereGeometry, SRGBColorSpace, Timer, TorusGeometry, Vector2, Vector3, WebGLRenderer, type Material,
} from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { gebruiktBreadboard } from '../hardware/onderdelen'
import type { Aansluitpunt, Les, ModuleBeeld } from '../model/types'
import { HEADER_START_KOLOM, indelingVan, type Indeling } from '../weergave/geometrie'
import { maakBord, maakBreadboard, maakOnderdeel, type BordModel, type BreadboardModel, type OnderdeelModel } from './modellen'
import { HEADER_TOP, draadBanen, punt3d, zoekPunt } from './ruimte'
import { Spoor, type StroomLijn } from './stroomlijnen'

export interface TafelGebeurtenissen {
  /** Aanwijzer boven een gaatje/headerpin of onderdeel (schermcoördinaten binnen het canvas). */
  wijs(doel: { soort: 'punt'; punt: Aansluitpunt } | { soort: 'onderdeel'; id: string } | null, x: number, y: number): void
  druk(id: string, ingedrukt: boolean): void
  /** De gebruiker draait zelf aan de camera (dan stoppen we met automatisch volgen). */
  zelfGedraaid?(): void
}

export type Aanzicht = 'schuin' | 'boven' | 'stap'

const ACCENT = new Color('#2dd4bf')
const GOED = new Color('#4ade80')
const FOUT = new Color('#ff5a5f')
const STROOM = new Color(2.5, 1.5, 0.45) // net boven de bloomdrempel: een zachte gloed, geen verblinding

const verminderd = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

interface Tween { duur: number; t: number; stap(u: number): void; klaar?(): void }

export class Tafel {
  private renderer: WebGLRenderer
  private composer: EffectComposer
  private bloom: UnrealBloomPass
  private scene = new Scene()
  private camera = new PerspectiveCamera(30, 1, 0.5, 600)
  private controls: OrbitControls
  private klok = new Timer()
  private raycaster = new Raycaster()
  private tweens: Tween[] = []
  private frame = 0
  private ro: ResizeObserver
  private maatVeranderd = false
  /** Je hebt het beeld vast, maar het is nog niet bewogen. */
  private vastgepakt = false
  /** Niets laten pulseren of ademen: je bent ergens anders mee bezig. */
  rustig = false
  /** De technische tekening ligt over het beeld: wel bijblijven, niet tekenen. */
  bedekt = false

  private bb: BreadboardModel
  private bord: BordModel | null = null
  private bordKolom = HEADER_START_KOLOM
  /** Bord en modules: waar elke module ligt hangt af van de andere modules in de les. */
  private indeling: Indeling = { bordKolom: HEADER_START_KOLOM, moduleY: {} }
  /** Waar het overzicht op richt, en hoe breed het moet zijn (in gaatjes). Standaard: het hele breadboard. */
  private overzicht = { midden: new Vector3(0, -1, 1.5), breedte: 74 }
  private onderdelen = new Map<string, OnderdeelModel>()
  private laag = new Group()

  // Overlays
  private gloed: InstancedMesh
  private cursor: Mesh
  private doelen = new Group()
  private spook: Group | null = null
  private spookMats: MeshStandardMaterial[] = []
  private deeltjes: InstancedMesh
  private sporen: { spoor: Spoor; snelheid: number }[] = []
  private stroomTijd = 0
  private gedrukt: string | null = null
  private huidigWijs = ''

  private canvas: HTMLCanvasElement
  private op: TafelGebeurtenissen

  constructor(canvas: HTMLCanvasElement, op: TafelGebeurtenissen) {
    this.canvas = canvas
    this.op = op
    this.renderer = new WebGLRenderer({
      canvas, antialias: true, powerPreference: 'high-performance',
      // Zodat de golf over het paneel (distortion-waves) het 3D-beeld kan lezen en meebuigen.
      preserveDrawingBuffer: true,
    })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    this.renderer.outputColorSpace = SRGBColorSpace
    this.renderer.toneMapping = ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = PCFShadowMap

    const achtergrond = new Color('#101216')
    this.scene.background = achtergrond
    this.scene.fog = new Fog(achtergrond, 110, 230)
    const pmrem = new PMREMGenerator(this.renderer)
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    this.scene.environmentIntensity = 0.55

    // Licht: een warme lamp schuin boven de tafel, koel tegenlicht.
    const zon = new DirectionalLight('#fff4e6', 1.45)
    zon.position.set(-26, 60, 34)
    zon.castShadow = true
    zon.shadow.mapSize.set(2048, 2048)
    Object.assign(zon.shadow.camera, { left: -50, right: 50, top: 32, bottom: -32, near: 10, far: 160 })
    zon.shadow.radius = 4
    zon.shadow.bias = -0.0004
    this.scene.add(zon, new HemisphereLight('#bcd4ff', '#1a1410', 0.55))
    const tegen = new DirectionalLight('#7fb6ff', 0.7)
    tegen.position.set(30, 20, -50)
    this.scene.add(tegen)

    this.scene.add(this.maakTafelblad())
    this.bb = maakBreadboard()
    this.scene.add(this.bb.groep, this.laag)

    // Gloeiende vierkantjes op gaatjes (verbonden net, gevonden, fout).
    this.gloed = new InstancedMesh(
      new PlaneGeometry(0.78, 0.78).rotateX(-Math.PI / 2),
      new MeshBasicMaterial({ transparent: true, opacity: 0.85, blending: AdditiveBlending, depthWrite: false, toneMapped: false }),
      600,
    )
    this.gloed.count = 0
    this.gloed.renderOrder = 2
    this.scene.add(this.gloed)

    this.cursor = new Mesh(
      new RingGeometry(0.42, 0.56, 4, 1).rotateZ(Math.PI / 4).rotateX(-Math.PI / 2),
      new MeshBasicMaterial({ color: ACCENT, transparent: true, depthWrite: false, toneMapped: false, side: DoubleSide }),
    )
    this.cursor.visible = false
    this.cursor.renderOrder = 3
    this.scene.add(this.cursor, this.doelen)

    this.deeltjes = new InstancedMesh(
      new SphereGeometry(0.13, 10, 8),
      new MeshBasicMaterial({ color: STROOM, toneMapped: false }),
      2400,
    )
    this.deeltjes.count = 0
    this.deeltjes.frustumCulled = false
    this.scene.add(this.deeltjes)

    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.08
    this.controls.minDistance = 10
    this.controls.maxDistance = 140
    this.controls.maxPolarAngle = Math.PI * 0.46
    this.controls.addEventListener('start', () => {
      const aantal = this.tweens.length
      this.tweens = this.tweens.filter((t) => !(t as { camera?: boolean }).camera)
      // Een vlucht onderbroken: de camera staat nu ergens halverwege. Anders telt het pas als hij beweegt.
      if (this.tweens.length < aantal) this.op.zelfGedraaid?.()
      else this.vastgepakt = true
    })
    this.controls.addEventListener('change', () => {
      if (!this.vastgepakt) return
      this.vastgepakt = false
      this.op.zelfGedraaid?.()
    })

    this.composer = new EffectComposer(this.renderer)
    this.composer.addPass(new RenderPass(this.scene, this.camera))
    this.bloom = new UnrealBloomPass(new Vector2(256, 256), 0.4, 0.4, 1.6)
    this.composer.addPass(this.bloom)
    this.composer.addPass(new OutputPass())

    this.camera.position.set(-70, 46, 92)
    this.controls.target.set(0, -2, 6)

    canvas.addEventListener('pointermove', this.bijBeweeg)
    canvas.addEventListener('pointerdown', this.bijNeer)
    canvas.addEventListener('pointerup', this.bijOp)
    canvas.addEventListener('pointerleave', this.bijWeg)
    // Een nieuwe maat wist het canvas. Pas hem daarom pas toe vlak voor het tekenen (zie lus), anders
    // knippert het beeld bij elke stap van een bewegend paneel.
    this.ro = new ResizeObserver(() => { this.maatVeranderd = true })
    this.ro.observe(canvas)
    this.pasGrootteAan()
    this.lus()
  }

  // ── Opbouw ──────────────────────────────────────────────────────────────────

  private maakTafelblad() {
    // Snijmat: donker, met een fijn raster op gaatjesmaat.
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')!
    g.fillStyle = '#1a1d22'
    g.fillRect(0, 0, 256, 256)
    g.strokeStyle = 'rgba(255,255,255,0.035)'
    g.lineWidth = 2
    for (let i = 0; i <= 256; i += 51.2) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke()
      g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke()
    }
    const t = new CanvasTexture(c)
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(80, 80)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    const blad = new Mesh(new PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: t, roughness: 0.9 }))
    blad.position.y = -3.32
    blad.receiveShadow = true
    return blad
  }

  /** Bouw de scène voor een les. Alle onderdelen worden gemaakt maar staan nog onzichtbaar. */
  zetLes(les: Les) {
    for (const m of this.onderdelen.values()) this.laag.remove(m.groep)
    this.onderdelen.clear()
    if (this.bord) this.scene.remove(this.bord.groep)
    this.bordKolom = les.bordKolom ?? HEADER_START_KOLOM
    this.indeling = indelingVan(les)
    this.bord = maakBord(this.bordKolom)
    this.scene.add(this.bord.groep)
    // Zonder breadboard (alleen modules aan de ESP32) laten we het weg en kijken we naar bord en module.
    const metBreadboard = gebruiktBreadboard(les)
    this.bb.groep.visible = metBreadboard
    const banen = draadBanen(les.onderdelen.filter((o) => o.type === 'draad'), this.indeling)
    for (const o of les.onderdelen) {
      const m = maakOnderdeel(o, this.indeling, banen.get(o.id))
      m.groep.visible = false
      this.onderdelen.set(o.id, m)
      this.laag.add(m.groep)
    }
    const modules = les.onderdelen.filter((o) => o.type === 'module').map((o) => this.onderdelen.get(o.id)!.groep)
    if (metBreadboard && !modules.length) this.overzicht = { midden: new Vector3(0, -1, 1.5), breedte: 74 }
    else if (metBreadboard) {
      // Breadboard plus een motor of pomp ernaast: het overzicht schuift op en wordt breder.
      const kader = new Box3().setFromObject(this.bb.groep)
      for (const g of modules) kader.union(new Box3().setFromObject(g))
      const midden = kader.getCenter(new Vector3()).setY(-1).setZ(1.5)
      this.overzicht = { midden, breedte: Math.max(74, kader.max.x - kader.min.x + 4) }
    } else {
      const kader = new Box3().setFromObject(this.bord.groep)
      for (const m of this.onderdelen.values()) kader.union(new Box3().setFromObject(m.groep))
      const midden = kader.getCenter(new Vector3()).setY(-1)
      this.overzicht = { midden, breedte: kader.max.x - kader.min.x + 8 }
    }
    this.zetSpook([])
    this.zetDoelen([], false)
    this.zetGloed([])
    this.zetStroom([], new Map(), false)
  }

  model(id: string) { return this.onderdelen.get(id) }

  /** Zet direct (zonder animatie) welke onderdelen er staan. */
  zetGeplaatst(ids: Set<string>) {
    for (const [id, m] of this.onderdelen) {
      m.groep.visible = ids.has(id)
      m.groep.position.set(0, 0, 0)
      m.groep.scale.set(1, 1, 1)
    }
  }

  /** Laat onderdelen één voor één op het breadboard vallen. */
  laatVallen(ids: string[], bijLanding?: (id: string, i: number) => void, klaar?: () => void) {
    const tussen = ids.length > 4 ? 0.07 : 0.14
    ids.forEach((id, i) => {
      const m = this.onderdelen.get(id)
      if (!m) return
      if (verminderd) {
        m.groep.visible = true
        bijLanding?.(id, i)
        if (i === ids.length - 1) klaar?.()
        return
      }
      m.groep.visible = false
      const start = 9
      let geland = false
      this.tween({
        duur: 0.62 + i * tussen, t: 0,
        stap: (u) => {
          const begin = (i * tussen) / (0.62 + i * tussen)
          const v = Math.max(0, (u - begin) / (1 - begin))
          m.groep.visible = v > 0 || u >= 1
          const val = Math.min(1, v / 0.62)
          const y = start * (1 - val * val)
          const stuit = v > 0.62 ? Math.sin(((v - 0.62) / 0.38) * Math.PI) * 0.35 * (1 - (v - 0.62) / 0.38) : 0
          m.groep.position.y = y + stuit
          const plet = v > 0.62 ? 1 - Math.sin(((v - 0.62) / 0.38) * Math.PI) * 0.06 : 1
          m.groep.scale.set(1, plet, 1)
          if (!geland && val >= 1) {
            geland = true
            m.gaatjes.forEach((p) => this.rimpel(p, ACCENT))
            bijLanding?.(id, i)
          }
        },
        klaar: () => {
          m.groep.position.y = 0
          m.groep.scale.set(1, 1, 1)
          if (i === ids.length - 1) klaar?.()
        },
      })
    })
  }

  /**
   * Doorzichtige "hologrammen" van onderdelen op hun echte plek: zo moet het er straks in het echt
   * uitzien. Aanwijsbaar, zodat je kunt zien welk pootje waar hoort.
   */
  zetSpook(ids: string[]) {
    if (this.spook) this.scene.remove(this.spook)
    this.spook = null
    this.spookMats.forEach((m) => m.dispose())
    this.spookMats = []
    if (!ids.length) return
    const groep = new Group()
    for (const id of ids) {
      const m = this.onderdelen.get(id)
      if (!m) continue
      const kopie = m.groep.clone(true)
      // Een hologram geeft geen licht.
      const gloed: Object3D[] = []
      kopie.traverse((o) => { if (o.userData.gloed) gloed.push(o) })
      gloed.forEach((o) => o.removeFromParent())
      kopie.traverse((o) => {
        if ((o as Mesh).isMesh) {
          // Echte kleuren, half doorzichtig, met een zachte groenblauwe gloed die ademt.
          const mesh = o as Mesh
          const mat = (mesh.material as Material).clone() as MeshStandardMaterial
          mat.transparent = true
          mat.opacity = 0.55
          mat.depthWrite = false
          if (mat.emissive) { mat.emissive.copy(ACCENT); mat.emissiveIntensity = 0.3 }
          mesh.material = mat
          this.spookMats.push(mat)
          o.castShadow = false
          o.receiveShadow = false
          o.userData = { spook: id }
        }
      })
      kopie.visible = true
      kopie.position.set(0, 0, 0)
      kopie.scale.set(1, 1, 1)
      groep.add(kopie)
    }
    this.spook = groep
    this.scene.add(groep)
  }

  /** Pulserende ringen op de gaatjes die je moet zoeken (alleen als `toon`). */
  zetDoelen(punten: Aansluitpunt[], toon: boolean) {
    this.doelen.clear()
    if (!toon) return
    for (const p of punten) {
      const v = punt3d(p, this.indeling)
      const ring = new Mesh(
        new TorusGeometry(0.58, 0.05, 8, 32).rotateX(Math.PI / 2),
        new MeshBasicMaterial({ color: new Color(0.45, 1.5, 1.35), transparent: true, toneMapped: false }),
      )
      ring.position.set(v.x, v.y + 0.08, v.z)
      this.doelen.add(ring)
    }
  }

  /** Laat gaatjes oplichten. */
  zetGloed(lijst: { punt: Aansluitpunt; kleur: 'accent' | 'goed' | 'fout' }[]) {
    const m = new Object3D()
    const kleuren = { accent: ACCENT, goed: GOED, fout: FOUT }
    this.gloed.count = Math.min(lijst.length, 600)
    lijst.slice(0, 600).forEach((g, i) => {
      const v = punt3d(g.punt, this.indeling)
      m.position.set(v.x, v.y + 0.03, v.z)
      m.updateMatrix()
      this.gloed.setMatrixAt(i, m.matrix)
      this.gloed.setColorAt(i, kleuren[g.kleur])
    })
    this.gloed.instanceMatrix.needsUpdate = true
    if (this.gloed.instanceColor) this.gloed.instanceColor.needsUpdate = true
  }

  /** Stroomdeeltjes, LED-helderheid, ingedrukte knoppen en het aan-lampje van het bord. */
  zetStroom(lijnen: StroomLijn[], helder: Map<string, number>, bordAan: boolean, ingedrukt: Set<string> = new Set(), beeld: Map<string, ModuleBeeld> = new Map()) {
    this.sporen = lijnen.filter((l) => l.punten.length > 1).map((l) => ({
      spoor: new Spoor(l.punten),
      snelheid: Number.isFinite(l.mA) ? Math.min(11, 2.2 + Math.sqrt(Math.max(l.mA, 0.05)) * 2.2) : 14,
    }))
    for (const [id, m] of this.onderdelen) {
      m.helderheid?.(helder.get(id) ?? 0, helder)
      m.beeld?.(beeld.get(id))
      m.indrukken?.(ingedrukt.has(id))
    }
    if (this.bord) this.bord.aanLampje.emissiveIntensity = bordAan ? 4 : 0
  }

  /** Röntgen aan of uit: een scanlijn trekt over het breadboard en laat de koperen strips zien. */
  rontgen(aan: boolean) {
    const { scan, strips, huid } = this.bb
    const doel = aan ? scan.tot : scan.van
    if (scan.x.value === doel) return
    this.tweens = this.tweens.filter((t) => !(t as { scan?: boolean }).scan)
    // Alleen doorzichtig zolang het nodig is: een doorzichtig breadboard wordt ná de LED's getekend als
    // die verder van de camera staan, en snijdt ze dan af.
    const doorzichtig = (ja: boolean) => {
      strips.visible = ja
      for (const mat of huid) {
        if (mat.transparent !== ja) { mat.transparent = ja; mat.needsUpdate = true }
        mat.depthWrite = !ja
      }
    }
    doorzichtig(true)
    const van = scan.x.value
    const klaar = () => { scan.x.value = doel; if (!aan) doorzichtig(false) }
    if (verminderd) { klaar(); return }
    const t: Tween & { scan: boolean } = {
      scan: true, duur: 0.75, t: 0, klaar,
      stap: (u) => { scan.x.value = van + (doel - van) * (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2) },
    }
    this.tween(t)
  }

  private rimpel(p: Vector3, kleur: Color) {
    if (verminderd) return
    const mat = new MeshBasicMaterial({ color: kleur.clone().multiplyScalar(2.2), transparent: true, depthWrite: false, toneMapped: false, side: DoubleSide })
    const ring = new Mesh(new RingGeometry(0.4, 0.55, 32).rotateX(-Math.PI / 2), mat)
    ring.position.set(p.x, p.y + 0.06, p.z)
    this.scene.add(ring)
    this.tween({
      duur: 0.7, t: 0,
      stap: (u) => {
        const e = 1 - (1 - u) ** 3
        ring.scale.setScalar(1 + e * 2.6)
        mat.opacity = 1 - u
      },
      klaar: () => { this.scene.remove(ring); ring.geometry.dispose(); mat.dispose() },
    })
  }

  // ── Camera ──────────────────────────────────────────────────────────────────

  aanzicht(naam: Aanzicht, rond?: Vector3, duur = 1.1) {
    const doel = rond?.clone() ?? this.overzicht.midden.clone()
    const richting =
      naam === 'boven' ? new Vector3(0, 1, 0.02) :
      new Vector3(-0.08, 0.78, 0.62)
    const afstand = naam === 'stap' ? 50 : this.passendeAfstand(this.overzicht.breedte - (naam === 'boven' ? 4 : 0))
    this.vlieg(doel.clone().add(richting.normalize().multiplyScalar(afstand)), doel, duur)
  }

  /** Afstand waarop een breedte (in gaatjes) precies in beeld past. */
  private passendeAfstand(breedte: number) {
    const hfov = 2 * Math.atan(Math.tan((this.camera.fov * Math.PI) / 360) * this.camera.aspect)
    const vfov = (this.camera.fov * Math.PI) / 180
    const opBreedte = breedte / 2 / Math.tan(hfov / 2)
    const opHoogte = 38 / 2 / Math.tan(vfov / 2)
    return Math.max(opBreedte, opHoogte) * 1.02
  }

  /** De openingsvlucht: van ver weg naar het overzicht. */
  intro() {
    if (verminderd) { this.aanzicht('schuin', undefined, 0); return }
    this.camera.position.set(-78, 40, 96)
    this.controls.target.set(0, -2, 6)
    this.aanzicht('schuin', undefined, 2.2)
  }

  /** Schuin overzicht dat precies om deze onderdelen past. */
  passend(ids: string[], duur = 1.4) {
    // Zonder breadboard zijn er geen gaatjes om op te richten; dan telt de hele vorm (een module is groot).
    // Een module (motor, servo) ligt naast het bord: daar telt ook de hele vorm.
    const ms = ids.flatMap((id) => {
      const m = this.onderdelen.get(id)
      if (!m) return []
      if (this.bb.groep.visible && m.onderdeel.type !== 'module') return m.gaatjes
      const k = new Box3().setFromObject(m.groep)
      return k.isEmpty() ? [] : [k.min, k.max]
    })
    if (!ms.length) return this.aanzicht('schuin', undefined, duur)
    const xs = ms.map((v) => v.x)
    const zs = ms.map((v) => v.z)
    const midden = new Vector3((Math.min(...xs) + Math.max(...xs)) / 2, 0, (Math.min(...zs) + Math.max(...zs)) / 2 + 1.5)
    const breedte = Math.max(36, Math.max(...xs) - Math.min(...xs) + 14)
    const afstand = Math.min(this.passendeAfstand(Math.max(74, this.overzicht.breedte)), this.passendeAfstand(breedte))
    this.vlieg(midden.clone().add(new Vector3(-0.08, 0.78, 0.62).normalize().multiplyScalar(afstand)), midden, duur)
  }

  /** Het midden van een paar onderdelen (voor 'stap'). */
  middenVan(ids: string[]) {
    const ms = ids.map((id) => this.onderdelen.get(id)?.midden).filter((v): v is Vector3 => !!v)
    if (!ms.length) return undefined
    const m = new Vector3()
    ms.forEach((v) => m.add(v))
    return m.divideScalar(ms.length).setY(0)
  }

  private vlieg(naarPos: Vector3, naarDoel: Vector3, duur: number) {
    this.vastgepakt = false
    this.tweens = this.tweens.filter((t) => !(t as { camera?: boolean }).camera)
    if (duur <= 0 || verminderd) {
      this.camera.position.copy(naarPos)
      this.controls.target.copy(naarDoel)
      return
    }
    const vanPos = this.camera.position.clone()
    const vanDoel = this.controls.target.clone()
    const t: Tween & { camera: boolean } = {
      camera: true, duur, t: 0,
      stap: (u) => {
        const e = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2
        this.camera.position.lerpVectors(vanPos, naarPos, e)
        this.controls.target.lerpVectors(vanDoel, naarDoel, e)
      },
    }
    this.tween(t)
  }

  // ── Aanwijzen en klikken ────────────────────────────────────────────────────

  private straal(e: PointerEvent) {
    const r = this.canvas.getBoundingClientRect()
    const ndc = new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    this.raycaster.setFromCamera(ndc, this.camera)
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  /** Wat zit er onder de aanwijzer: eerst onderdelen, dan headerpinnen, dan gaatjes. */
  private raak(): { soort: 'punt'; punt: Aansluitpunt } | { soort: 'onderdeel'; id: string } | null {
    const zichtbaar = [...this.onderdelen.values()].filter((m) => m.groep.visible).map((m) => m.groep)
    const hit = this.raycaster.intersectObjects(zichtbaar, true)[0]
    if (hit?.object.userData.onderdeel) return { soort: 'onderdeel', id: hit.object.userData.onderdeel }
    const spookHit = this.spook ? this.raycaster.intersectObject(this.spook, true)[0] : undefined
    if (spookHit?.object.userData.spook) return { soort: 'onderdeel', id: spookHit.object.userData.spook }
    const ray = this.raycaster.ray
    for (const [hoogte, isBord] of [[HEADER_TOP, true], [0, false]] as const) {
      if (Math.abs(ray.direction.y) < 1e-4) continue
      const t = (hoogte - ray.origin.y) / ray.direction.y
      if (t < 0) continue
      const p = ray.origin.clone().addScaledVector(ray.direction, t)
      const punt = zoekPunt(p.x, p.z, this.bordKolom, (q) => q.startsWith('esp32:') === isBord, isBord ? 0.62 : 0.55)
      if (punt) return { soort: 'punt', punt }
    }
    return null
  }

  private bijBeweeg = (e: PointerEvent) => {
    const { x, y } = this.straal(e)
    const doel = this.raak()
    if (doel?.soort === 'punt') {
      const v = punt3d(doel.punt, this.indeling)
      this.cursor.position.set(v.x, v.y + 0.05, v.z)
      this.cursor.visible = true
    } else this.cursor.visible = false
    this.canvas.style.cursor = doel ? 'pointer' : 'grab'
    const sleutel = doel ? (doel.soort === 'punt' ? doel.punt : `o:${doel.id}`) : ''
    if (sleutel !== this.huidigWijs || doel) this.op.wijs(doel, x, y)
    this.huidigWijs = sleutel
  }

  private bijNeer = (e: PointerEvent) => {
    this.straal(e)
    const doel = this.raak()
    const m = doel?.soort === 'onderdeel' ? this.onderdelen.get(doel.id) : undefined
    if (doel?.soort === 'onderdeel' && m?.groep.visible && m.onderdeel.type === 'knop') {
      this.gedrukt = doel.id
      this.controls.enabled = false
      this.op.druk(doel.id, true)
    }
  }

  private bijOp = () => {
    if (!this.gedrukt) return
    this.op.druk(this.gedrukt, false)
    this.gedrukt = null
    this.controls.enabled = true
  }

  private bijWeg = () => {
    this.cursor.visible = false
    this.huidigWijs = ''
    this.op.wijs(null, 0, 0)
    if (this.gedrukt) { this.op.druk(this.gedrukt, false); this.gedrukt = null; this.controls.enabled = true }
  }

  /** Waar een aansluitpunt nu op het scherm staat (voor tests en uitleg-overlays). */
  schermPositie(punt: Aansluitpunt) {
    const v = punt3d(punt, this.indeling).project(this.camera)
    const r = this.canvas.getBoundingClientRect()
    return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height }
  }

  // ── Lus ─────────────────────────────────────────────────────────────────────

  private tween(t: Tween) { this.tweens.push(t) }

  private pasGrootteAan() {
    const b = this.canvas.clientWidth
    const h = this.canvas.clientHeight
    if (!b || !h) return
    this.renderer.setSize(b, h, false)
    this.composer.setSize(b, h)
    this.bloom.resolution.set(b / 2, h / 2)
    this.camera.aspect = b / h
    this.camera.updateProjectionMatrix()
  }

  private lus = (nu?: number) => {
    this.frame = requestAnimationFrame(this.lus)
    this.klok.update(nu)
    const dt = Math.min(0.05, this.klok.getDelta())
    const tijd = this.klok.getElapsed()

    const tweenDt = Math.min(0.25, this.klok.getDelta())
    for (const t of [...this.tweens]) {
      t.t = Math.min(t.duur, t.t + tweenDt)
      t.stap(t.duur ? t.t / t.duur : 1)
      if (t.t >= t.duur) {
        this.tweens.splice(this.tweens.indexOf(t), 1)
        t.klaar?.()
      }
    }
    for (const m of this.onderdelen.values()) m.tik?.(dt)

    // Pulserende doelringen en zwevend hologram.
    const puls = this.rustig ? 0 : 0.5 + 0.5 * Math.sin(tijd * 5)
    this.doelen.children.forEach((r) => {
      r.scale.setScalar(1 + puls * 0.35)
      ;((r as Mesh).material as MeshBasicMaterial).opacity = 0.55 + puls * 0.45
    })
    const adem = this.rustig ? 0.5 : 0.5 + 0.5 * Math.sin(tijd * 3)
    for (const m of this.spookMats) {
      m.opacity = 0.4 + 0.3 * adem
      if (m.emissive) m.emissiveIntensity = 0.15 + 0.45 * adem
    }
    ;(this.cursor.material as MeshBasicMaterial).opacity = 0.65 + puls * 0.35

    // Stroomdeeltjes: kraaltjes met vaste tussenruimte, snelheid volgens de stroom.
    this.stroomTijd += dt
    const m = new Object3D()
    const v = new Vector3()
    let n = 0
    for (const { spoor, snelheid } of this.sporen) {
      const tussen = 1.7
      const aantal = Math.floor(spoor.lengte / tussen)
      for (let i = 0; i < aantal && n < 2400; i++) {
        spoor.punt(i * tussen + this.stroomTijd * snelheid, v)
        m.position.copy(v)
        m.updateMatrix()
        this.deeltjes.setMatrixAt(n++, m.matrix)
      }
    }
    this.deeltjes.count = n
    this.deeltjes.instanceMatrix.needsUpdate = true

    if (this.bedekt) return
    if (this.maatVeranderd) { this.maatVeranderd = false; this.pasGrootteAan() }
    this.controls.update()
    this.composer.render()
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.ro.disconnect()
    this.canvas.removeEventListener('pointermove', this.bijBeweeg)
    this.canvas.removeEventListener('pointerdown', this.bijNeer)
    this.canvas.removeEventListener('pointerup', this.bijOp)
    this.canvas.removeEventListener('pointerleave', this.bijWeg)
    this.controls.dispose()
    this.scene.traverse((o) => {
      const mesh = o as Mesh
      if (mesh.isMesh) {
        mesh.geometry.dispose()
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        mats.forEach((mat: Material) => mat.dispose())
      }
    })
    this.composer.dispose()
    this.renderer.dispose()
  }
}
