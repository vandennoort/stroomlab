import { BorderBeam } from 'border-beam'
import { DistortionWave, type DistortionWaveHandle } from 'distortion-waves'
import { useCallback, useEffect, useMemo, useRef, useState, type Ref } from 'react'
import { stripVan } from '../hardware/breadboard'
import { aansluitingenVan } from '../hardware/onderdelen'
import { helderheden, LED_KLEUR_HEX } from '../model/elektriciteit'
import { analyseer } from '../model/netten'
import { toestandVoor, uitvoerVan } from '../model/simulatie'
import { Sensorpaneel } from '../les/Sensorpaneel'
import { heeftSensoren } from '../hardware/sensoren'
import type { Aansluitpunt, Les, Onderdeel } from '../model/types'
import type { LesStaat } from '../les/staat'
import { t } from '../taal'
import { Icoon } from '../ui/Icoon'
import { Knop } from '../ui/Knop'
import { Meegroei } from '../ui/Meegroei'
import { Segment } from '../ui/Segment'
import { DRAAD_KLEUR } from '../weergave/kleuren'
import { indelingVan } from '../weergave/geometrie'
import * as geluid from './geluid'
import { gatenInStrip, omschrijf, puntKort, puntNaam, steekplan } from './instructies'
import { stroomLijnen } from './stroomlijnen'
import { Tafel } from './tafel'
import { TechnischeTekening } from './TechnischeTekening'
import './bouwtafel.css'

/**
 * De bouwtafel ondersteunt het échte bouwen. Per stap:
 *  - tonen:    hologrammen laten zien waar het hoort; jij steekt het in het echt.
 *  - vallen:   "Zit erin": de onderdelen vallen op hun plek en je gaat meteen door naar de volgende stap.
 *              Geen aparte check: je ziet het bord naast je eigen bouwsel, dat is de check.
 * Daarna: zo hoort het te werken, en zet de code op de echte ESP32.
 */
type Gloed = { punt: Aansluitpunt; kleur: 'accent' | 'goed' | 'fout' }
interface Wijzer { titel: string; sub?: string }
/** Waar de camera staat. `null`: je hebt zelf gedraaid. */
type Camera = 'volg' | 'schuin' | 'boven' | null

const verminderd = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Het kleurtje voor een onderdeel in de bouwkaart. */
function kleurVan(o: Onderdeel) {
  if (o.type === 'draad') return DRAAD_KLEUR[o.kleur]
  if (o.type === 'led') return LED_KLEUR_HEX[o.kleur]
  if (o.type === 'rgb-led') return 'conic-gradient(#ff3b3b, #2fd27a, #3d8bff, #ff3b3b)'
  if (o.type === 'module') {
    return ({
      lcd1602: '#9fd13a', ws2812: '#f1f0ea', motor: '#b9bec6', pomp: '#5b5e66', servo: '#2f74e6',
      obstakel: '#2d6fd6', lijn: '#2d6fd6', pir: '#2b8a4b', grond: '#26272b', joystick: '#26272b', ultrasoon: '#1f5fb8', fruit: '#8a6646',
    } as const)[o.model]
  }
  if (o.type === 'sensor') return ({ kantel: '#3a3c42', ldr: '#d9a23a', thermistor: '#3a3c42', potmeter: '#2d6fd6', dht11: '#3aa0e8', ir: '#26272b' } as const)[o.model]
  return o.type === 'weerstand' ? '#9fc2e8' : '#5b5e66'
}

function geplaatstTot(les: Les, stap: number, ookHuidige: boolean) {
  const n = ookHuidige ? stap + 1 : stap
  return new Set(les.bouwstappen.slice(0, n).flatMap((s) => s.plaats))
}

export default function Bouwtafel({ staat, verdieping, mini = false, bouwen, voorbeeld, onGebouwd, naKlaar }: {
  /** Gedeelde staat van de les (stroom, knoppen, bouwstap), zodat schema en code meedoen. */
  staat: LesStaat
  verdieping: boolean
  /** Klein in beeld naast de code: alleen het 3D-beeld, zonder bediening. */
  mini?: boolean
  /** De stap Bouwen staat open: dan zie je de bouwkaart en werken Enter en de pijltjes. */
  bouwen: boolean
  /** Laat het eindresultaat zien, werkend en wel (Missie en Onderdelen). Je plek in de stappen blijft bewaard. */
  voorbeeld: boolean
  onGebouwd(lesId: string): void
  /** Na het bouwen door naar het volgende deel. */
  naKlaar: { label: string; actie(): void }
}) {
  const { les, modus, tik, ingedrukt, sensoren, stap, fase } = staat
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wijzerRef = useRef<HTMLDivElement>(null)
  const tafelRef = useRef<Tafel | null>(null)

  const aantal = les.bouwstappen.length
  const [melding, setMelding] = useState<string | null>(null)
  const [rontgen, setRontgen] = useState(false)
  /** De andere kijk op hetzelfde bouwwerk: de technische tekening in plaats van 3D. */
  const [tekening, setTekening] = useState(false)
  const toonTekening = tekening && !mini
  const [wijzer, setWijzer] = useState<Wijzer | null>(null)
  const [hoverGloed, setHoverGloed] = useState<Gloed[]>([])
  const [camera, setCamera] = useState<Camera>('volg')
  /** Even vooruitkijken: het hele bord laten zien zonder je plek in de stappen kwijt te raken. */
  const [vooruitblik, setVooruitblik] = useState(false)
  const golf = useRef<DistortionWaveHandle>(null)
  const heleBordKnop = useRef<HTMLButtonElement>(null)
  const kringRef = useRef<HTMLDivElement>(null)
  /** Tot wanneer de openingsvlucht duurt; daarna pas inzoomen op de eerste stap. */
  const introTot = useRef(0)

  const klaar = stap >= aantal
  const heel = klaar || vooruitblik || voorbeeld
  const bouwstap = les.bouwstappen[Math.min(stap, aantal - 1)]
  const stapDelen = useMemo(
    () => (klaar ? [] : bouwstap.plaats.map((id) => les.onderdelen.find((o) => o.id === id)!).filter(Boolean)),
    [les, bouwstap, klaar],
  )
  const stapPunten = useMemo(() => stapDelen.flatMap((o) => steekplan(o).map((s) => s.punt)), [stapDelen])

  // ── Wat staat er, en wat stroomt er? ─────────────────────────────────────────
  const geplaatst = useMemo(
    () => (heel ? new Set(les.onderdelen.map((o) => o.id)) : geplaatstTot(les, stap, fase === 'controle')),
    [les, stap, fase, heel],
  )
  const deel = useMemo(() => ({ ...les, onderdelen: les.onderdelen.filter((o) => geplaatst.has(o.id)) }), [les, geplaatst])
  const toestand = useMemo(() => toestandVoor(deel, modus, tik, ingedrukt, sensoren), [deel, modus, tik, ingedrukt, sensoren])
  const analyse = useMemo(() => analyseer(deel, toestand), [deel, toestand])
  const structuur = useMemo(() => analyseer(deel), [deel])
  const kringDicht = structuur.stroompaden.length > 0

  // ── De scène ─────────────────────────────────────────────────────────────────
  const handlers = useRef({
    wijs: (() => {}) as (d: Parameters<ConstructorParameters<typeof Tafel>[1]['wijs']>[0], x: number, y: number) => void,
    druk: staat.druk,
  })

  useEffect(() => {
    const tafel = new Tafel(canvasRef.current!, {
      wijs: (d, x, y) => handlers.current.wijs(d, x, y),
      druk: (id, ja) => {
        if (ja) geluid.klik(-2)
        handlers.current.druk(id, ja)
      },
      zelfGedraaid: () => setCamera(null),
    })
    tafelRef.current = tafel
    // Een andere les geeft een nieuwe Bouwtafel (key in App), dus de les ligt hier vast.
    tafel.zetLes(les)
    // Kom je terug in een les waar je al aan bouwde, dan staat alles er meteen weer.
    if (stap > 0 || fase !== 'tonen') {
      const al = stap >= aantal ? new Set(les.onderdelen.map((o) => o.id)) : geplaatstTot(les, stap, fase !== 'tonen')
      tafel.zetGeplaatst(al)
      if (stap >= aantal) tafel.passend([...al], 0.01)
    } else {
      tafel.intro()
      if (!verminderd) introTot.current = performance.now() + 2300
    }
    if (voorbeeld) tafel.zetGeplaatst(new Set(les.onderdelen.map((o) => o.id)))
    if (import.meta.env.DEV) Object.assign(window, { __tafel: tafel })
    return () => { tafel.dispose(); tafelRef.current = null }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Het voorbeeld in of uit: alles erop, of terug naar wat je zelf al gebouwd hebt.
  const bouwstand = useRef({ stap, fase })
  useEffect(() => { bouwstand.current = { stap, fase } })
  const eerdereVoorbeeld = useRef(false)
  useEffect(() => {
    const tafel = tafelRef.current
    if (!tafel || voorbeeld === eerdereVoorbeeld.current) return
    eerdereVoorbeeld.current = voorbeeld
    const { stap: s, fase: f } = bouwstand.current
    tafel.zetGeplaatst(voorbeeld || s >= aantal ? new Set(les.onderdelen.map((o) => o.id)) : geplaatstTot(les, s, f === 'controle'))
  }, [voorbeeld, les, aantal])
  const [vorigVoorbeeld, setVorigVoorbeeld] = useState(voorbeeld)
  if (voorbeeld !== vorigVoorbeeld) {
    setVorigVoorbeeld(voorbeeld)
    setVooruitblik(false)
    setCamera('volg')
  }

  useEffect(() => { tafelRef.current?.rontgen(rontgen) }, [rontgen])
  useEffect(() => { if (tafelRef.current) tafelRef.current.bedekt = toonTekening }, [toonTekening])
  useEffect(() => { if (tafelRef.current) tafelRef.current.rustig = staat.schrijft }, [staat.schrijft])

  // Stroom: deeltjes langs de echte draden, LEDs naar hun helderheid.
  useEffect(() => {
    const tafel = tafelRef.current
    if (!tafel || fase === 'vallen') return
    const helder = helderheden(analyse.stroompaden)
    const lijnen = modus === 'uit' ? [] : stroomLijnen(analyse, (o, van, naar) => tafel.model(o.id)?.doorgang(van, naar) ?? [], indelingVan(les))
    tafel.zetStroom(lijnen, helder, modus !== 'uit' && kringDicht, ingedrukt, analyse.toestand.beeld)
  }, [analyse, kringDicht, modus, fase, ingedrukt, les])

  // Een zoemer die stroom krijgt, hoor je, maar alleen als de code draait ("Code"), niet bij "Aan".
  // Actief: hij maakt zijn eigen toon (± 2,3 kHz). Passief: alleen met een PWM-toon uit de code.
  useEffect(() => {
    const klinkt = modus === 'code' && fase !== 'vallen' && analyse.stroompaden.some((p) => p.stappen.some((s) => s.soort === 'onderdeel' && s.brug.geluid))
    const zoemers = les.onderdelen.filter((o) => o.type === 'zoemer')
    const toon = !klinkt ? null : zoemers.some((o) => o.soort === 'actief') ? 2300 : analyse.toestand.toon
    geluid.zoemer(toon)
  }, [analyse, modus, fase, les])
  useEffect(() => () => geluid.zoemer(null), [])

  // De kring is net dicht: meld dat, want dan kan er in het echt stroom gaan lopen.
  const vorigeKring = useRef(false)
  useEffect(() => {
    if (kringDicht && !vorigeKring.current && geplaatst.size > 0 && !heel) {
      setMelding(t.bouwtafel.kringDicht)
      geluid.kring()
    }
    vorigeKring.current = kringDicht
  }, [kringDicht, geplaatst, heel])

  useEffect(() => {
    if (!melding) return
    const timer = setTimeout(() => setMelding(null), 2800)
    return () => clearTimeout(timer)
  }, [melding])

  // Tonen: hologrammen op hun plek en ringen om de gaatjes.
  useEffect(() => {
    const tafel = tafelRef.current
    if (!tafel) return
    const toon = fase === 'tonen' && !heel
    tafel.zetSpook(toon ? stapDelen.map((o) => o.id) : [])
    tafel.zetDoelen(toon ? stapPunten : [], toon)
  }, [fase, heel, stapDelen, stapPunten])

  // Wat er oplicht omdat je in de code naar een regel kijkt (een pin, of het hele stroompad).
  const codeGloed = useMemo<Gloed[]>(() => {
    const u = staat.uitgelicht
    if (!u) return []
    const punten = new Set<Aansluitpunt>(u.pinnen)
    if (u.stroompad) {
      for (const pad of analyseer(les, toestandVoor(les, 'aan', 0, new Set())).stroompaden)
        for (const st of pad.stappen) if (st.soort === 'net') for (const strip of st.net.strips) for (const g of gatenInStrip(strip)) punten.add(g)
    }
    return [...punten].map((punt) => ({ punt, kleur: 'goed' as const }))
  }, [staat.uitgelicht, les])
  useEffect(() => { tafelRef.current?.zetGloed([...codeGloed, ...hoverGloed]) }, [hoverGloed, codeGloed])

  // De camera volgt de stap, of laat de hele schakeling zien als alles erin zit.
  useEffect(() => {
    const tafel = tafelRef.current
    if (!tafel || camera !== 'volg') return
    const midden = tafel.middenVan(les.bouwstappen[stap]?.plaats ?? [])
    const timer = setTimeout(() => {
      if (heel) tafel.passend(les.onderdelen.map((o) => o.id))
      else tafel.aanzicht('stap', midden?.setZ(midden.z * 0.6 + 1), 1.3)
    }, Math.max(0, introTot.current - performance.now()))
    return () => clearTimeout(timer)
  }, [stap, camera, heel, les])

  // ── Acties ───────────────────────────────────────────────────────────────────
  const volgendeStap = useCallback(() => {
    if (stap + 1 >= aantal) {
      staat.zetBouw(aantal, 'controle')
      onGebouwd(les.id)
      setCamera('volg')
      staat.zetModus('code')
      return
    }
    staat.zetBouw(stap + 1, 'tonen')
    // Had je zelf gedraaid om iets te bekijken, dan gaat de camera weer mee. Koos je Overzicht of Van
    // boven, dan blijft dat staan.
    setCamera((c) => c ?? 'volg')
  }, [stap, aantal, les, onGebouwd, staat])

  /** Erin gestoken: de onderdelen vallen op hun plek en je gaat meteen door naar de volgende stap. */
  const zitErin = useCallback(() => {
    const tafel = tafelRef.current
    if (!tafel || klaar || fase !== 'tonen') return
    const ids = les.bouwstappen[stap].plaats
    staat.zetBouw(stap, 'vallen')
    tafel.zetGeplaatst(geplaatstTot(les, stap, false))
    tafel.laatVallen(ids, (_, i) => geluid.klik(i % 5), () => { geluid.goed(); setTimeout(volgendeStap, 450) })
  }, [les, stap, klaar, fase, staat, volgendeStap])

  const naarStap = useCallback((i: number) => {
    const tafel = tafelRef.current
    if (!tafel) return
    const doel = Math.max(0, Math.min(aantal, i))
    staat.zetBouw(doel, 'tonen')
    setCamera('volg')
    setVooruitblik(false)
    tafel.zetGeplaatst(doel >= aantal ? new Set(les.onderdelen.map((o) => o.id)) : geplaatstTot(les, doel, false))
  }, [aantal, les, staat])

  /** Hele bord aan/uit. Je stap en wat er al staat blijven bewaard. */
  const wisselVooruitblik = useCallback(() => {
    const tafel = tafelRef.current
    if (!tafel || klaar || voorbeeld || fase === 'vallen') return
    if (!vooruitblik) {
      tafel.zetGeplaatst(new Set(les.onderdelen.map((o) => o.id)))
      setVooruitblik(true)
      // Een golf vanaf de knop over het hele paneel: het bord gaat "open".
      golf.current?.play({ source: heleBordKnop.current })
    } else {
      tafel.zetGeplaatst(geplaatstTot(les, stap, fase === 'controle'))
      setVooruitblik(false)
    }
    setCamera('volg')
  }, [les, stap, fase, klaar, voorbeeld, vooruitblik])

  const wijs: typeof handlers.current.wijs = (d, x, y) => {
    const el = wijzerRef.current
    if (el) el.style.transform = `translate(${x + 16}px, ${y + 14}px)`
    if (!d) { setWijzer(null); setHoverGloed([]); return }
    if (d.soort === 'punt') {
      const bezet = structuur.netten.flatMap((n) => n.aansluitingen).filter((a) => a.punt === d.punt)
      const komt = stapDelen.flatMap((o) => steekplan(o).filter((s) => s.punt === d.punt).map((s) => `${omschrijf(o)}, ${s.wat}`))
      const strip = stripVan(d.punt)
      const buren = gatenInStrip(strip).filter((q) => q !== d.punt)
      setWijzer({
        titel: puntKort(d.punt),
        sub: bezet.length
          ? t.bouwtafel.hierZit(bezet.map((a) => `${omschrijf(a.onderdeel)} (${a.naam})`).join(', '))
          : komt.length && fase === 'tonen' ? t.bouwtafel.hierKomt(komt.join(', '))
          : d.punt.startsWith('esp32:') ? t.bouwtafel.pinOpBord : buren.length > 20 ? t.bouwtafel.rail : t.bouwtafel.verbondenMet(buren.length),
      })
      setHoverGloed(gatenInStrip(strip).map((q) => ({ punt: q, kleur: 'accent' })))
      return
    }
    const o = les.onderdelen.find((x) => x.id === d.id)
    if (!o) return
    const plan = steekplan(o)
    setWijzer({
      titel: omschrijf(o),
      sub: o.type === 'knop' && geplaatst.has(o.id) ? t.bouwtafel.houdIngedrukt
        : plan.map((s) => (s.soort === 'pootje' || s.soort === 'eind' ? puntKort(s.punt) : `${s.wat}: ${puntKort(s.punt)}`)).join(' · '),
    })
    const netten = geplaatst.has(o.id) ? structuur.nettenVanOnderdeel.get(o.id) ?? [] : []
    const punten = netten.length ? netten.flatMap((n) => [...n.strips].flatMap((s) => gatenInStrip(s))) : aansluitingenVan(o).map((a) => a.punt)
    setHoverGloed(punten.map((q) => ({ punt: q, kleur: 'accent' })))
  }

  useEffect(() => { handlers.current = { wijs, druk: staat.druk } })

  // Toetsenbord: Enter/→ = verder, ← = terug, r = röntgen, h = hele bord, t = technische tekening.
  useEffect(() => {
    const op = (e: KeyboardEvent) => {
      const doel = e.target as HTMLElement
      if (mini || doel.closest('input, select, textarea, .cm-editor')) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 't') { setTekening((x) => !x); return }
      if (e.key === 'r' && !toonTekening) { setRontgen((r) => !r); return }
      if (e.key === 'h' && !toonTekening) { wisselVooruitblik(); return }
      if (!bouwen) return
      // Enter op een knop is gewoon die knop.
      const enter = e.key === 'Enter' && !doel.closest('button, summary, a')
      if (vooruitblik) {
        if (e.key === 'Escape' || enter || e.key === 'ArrowLeft') { e.preventDefault(); wisselVooruitblik() }
        return
      }
      if ((e.key === 'ArrowRight' || enter) && fase === 'tonen' && !klaar) { e.preventDefault(); zitErin() }
      if (e.key === 'ArrowLeft' && stap > 0 && fase !== 'vallen') naarStap(stap - 1)
    }
    addEventListener('keydown', op)
    return () => removeEventListener('keydown', op)
  }, [fase, klaar, stap, zitErin, naarStap, vooruitblik, wisselVooruitblik, toonTekening, bouwen, mini])

  const kiesCamera = (c: 'volg' | 'schuin' | 'boven') => {
    setCamera(c)
    if (c !== 'volg') tafelRef.current?.aanzicht(c)
  }

  const kiesStroom = (m: typeof modus) => {
    staat.zetModus(m)
    // Stroom aan, maar de kring is nog open: de ring schudt nee.
    if (m !== 'uit' && !kringDicht && !verminderd) kringRef.current?.firstElementChild?.animate({ translate: ['0', '-3px 0', '3px 0', '-1px 0', '0'] }, { duration: 380, easing: 'ease' })
  }

  // ── Weergave ─────────────────────────────────────────────────────────────────
  const uitleg = verdieping && bouwstap?.verdieping ? bouwstap.verdieping : bouwstap?.simpel
  const heeftKnop = les.onderdelen.some((o) => o.type === 'knop')
  const veel = stapDelen.length > 4

  const steeklijst = (
    <ul className={`steeklijst${veel ? ' steeklijst--veel' : ''}`}>
      {stapDelen.map((o) => (
        <li key={o.id}>
          <i className="steek-kleur" style={{ background: kleurVan(o) }} aria-hidden />
          <span className="steek-naam">{omschrijf(o)}</span>
          <span className="steek-gaten">
            {steekplan(o).map((s, i) => (
              <span key={i} className="steek-gat" data-tip={`${s.wat}: ${puntNaam(s.punt)}`}>
                {o.type === 'led' && <i>{s.wat.startsWith('lange') ? '+' : '−'}</i>}
                {o.type === 'rgb-led' && <i>{['R', '−', 'G', 'B'][i]}</i>}
                {puntKort(s.punt)}
              </span>
            ))}
          </span>
        </li>
      ))}
    </ul>
  )
  // Op de tekening (papier) nemen de balken de kleuren van de app aan.
  const balk = `balkje tafel-balk${toonTekening ? '' : ' donker'}`

  return (
    // De golf buigt het hele paneel, ook het live 3D-beeld (data-dw-live).
    <DistortionWave ref={golf} className="tafel" type="center" palette="ocean">
    <div className={`tafel-binnen${bouwen ? ' tafel-binnen--bouwen' : ''}`}>
      <canvas ref={canvasRef} data-dw-live className="tafel-canvas" aria-label={t.bouwtafel.canvas(les.nummer)} />

      {toonTekening && <TechnischeTekening staat={staat} deel={deel} structuur={structuur} actueel={analyse} verdieping={verdieping} />}

      <div ref={wijzerRef} className={`tafel-wijzer${wijzer && !toonTekening ? ' zichtbaar' : ''}`} aria-hidden>
        {wijzer && (<><strong>{wijzer.titel}</strong>{wijzer.sub && <span>{wijzer.sub}</span>}</>)}
      </div>

      {/* Boven rechts: hoe je kijkt. Wat alleen bij 3D hoort, vouwt weg bij de tekening. */}
      <div className={`${balk} tafel-gereedschap`} role="toolbar" aria-label={t.bouwtafel.weergave}>
        <div className={`vouw${toonTekening ? ' vouw--dicht' : ''}`}><div>
          <Segment naam={t.bouwtafel.camera} waarde={camera} onKies={kiesCamera} opties={[
            { id: 'volg', label: heel ? t.bouwtafel.volgAlles : t.bouwtafel.aanzicht.volg, icoon: 'volg', kaal: true },
            { id: 'schuin', label: t.bouwtafel.aanzicht.schuin, icoon: 'overzicht', kaal: true },
            { id: 'boven', label: t.bouwtafel.aanzicht.boven, icoon: 'boven', kaal: true },
          ]} />
          <span className="streep" />
          <div className={`vouw${klaar || voorbeeld ? ' vouw--dicht' : ''}`}><div>
            <Knop ref={heleBordKnop} icoon="heel" aan={vooruitblik} tip={t.bouwtafel.heleBord} toets="H" onClick={wisselVooruitblik} aria-disabled={fase === 'vallen'} />
          </div></div>
          <Knop icoon="rontgen" aan={rontgen} tip={t.bouwtafel.rontgen} toets="R" onClick={() => setRontgen(!rontgen)} />
          <span className="streep" />
        </div></div>
        <Segment naam={t.tekening.keuze} className="tafel-beeldkeuze" waarde={tekening ? 'tekening' : 'drieD'} onKies={(v) => setTekening(v === 'tekening')} opties={[
          { id: 'drieD', label: t.tekening.drieD, icoon: 'drieD', tip: t.tekening.drieDTip, toets: 'T' },
          { id: 'tekening', label: t.tekening.kort, icoon: 'tekening', tip: t.tekening.naam, toets: 'T' },
        ]} />
      </div>

      {/* Onder links: de bouwkaart */}
      <div className={`bouwkaart${!bouwen || toonTekening ? ' bouwkaart--weg' : ''}`}>
        <BorderBeam size="sm" duration={3.2} strength={0.9} active={klaar && bouwen && !toonTekening}>
          <section className="bouwkaart-vlak donker">
            <Meegroei className="bouwkaart-rol">
              <div className="bouwkaart-voortgang">
                <ol aria-label={t.bouwtafel.bouwstappen}>
                  {les.bouwstappen.map((s, i) => (
                    <li key={i}>
                      <button type="button" className={i < stap ? 'af' : i === stap ? 'nu' : undefined} onClick={() => naarStap(i)} data-tip={s.titel}
                        aria-label={t.bouwtafel.stap(i + 1, s.titel)} aria-current={i === stap ? 'step' : undefined} />
                    </li>
                  ))}
                  <li className="eind">
                    <button type="button" className={klaar ? 'af' : undefined} onClick={() => naarStap(aantal)} data-tip={t.bouwtafel.klaar} aria-label={t.bouwtafel.klaar} aria-current={klaar ? 'step' : undefined} />
                  </li>
                </ol>
                <span>{klaar ? t.bouwtafel.klaar : t.bouwtafel.stapVan(stap + 1, aantal)}</span>
              </div>

              <div key={`${stap}${vooruitblik ? 'v' : ''}`} className="bouwkaart-inhoud" aria-live="polite">
                {vooruitblik ? (
                  <>
                    <h2>{t.bouwtafel.vooruitTitel}</h2>
                    <p>{t.bouwtafel.vooruitTekst}</p>
                  </>
                ) : klaar ? (
                  <>
                    <h2>{t.bouwtafel.klaarTitel}</h2>
                    <p>
                      {verdieping && les.verwachting.verdieping ? les.verwachting.verdieping : les.verwachting.simpel}
                      {heeftKnop ? t.bouwtafel.probeerKnop : ''}
                    </p>
                    {les.probleemoplossing.length > 0 && (
                      <details className="klaar-hulp uitklap">
                        <summary>{t.code.werktHetNiet}<Icoon naam="verder" /></summary>
                        {les.probleemoplossing.map((p) => (
                          <div key={p.symptoom}>
                            <p>{p.symptoom}</p>
                            <ul>{p.controleer.map((c) => <li key={c}>{c}</li>)}</ul>
                          </div>
                        ))}
                      </details>
                    )}
                  </>
                ) : (
                  <>
                    <h2>{bouwstap.titel}</h2>
                    {steeklijst}
                    <p>{uitleg}</p>
                    {bouwstap.valkuil && <p className="bouwkaart-valkuil"><Icoon naam="letOp" /><span><b>{t.bouwtafel.letOp}</b> {bouwstap.valkuil}</span></p>}
                  </>
                )}
              </div>

              <div className="bouwkaart-knoppen">
                {vooruitblik ? (
                  <Knop soort="hoofd" icoon="terug" onClick={wisselVooruitblik}>{t.bouwtafel.terugNaarStap(stap + 1)}</Knop>
                ) : klaar ? (
                  <>
                    <Knop soort="zacht" icoon="opnieuw" tip={t.bouwtafel.opnieuwBekijken} onClick={() => naarStap(0)} />
                    <Knop soort="hoofd" onClick={naKlaar.actie}>{naKlaar.label}<Icoon naam="verder" /></Knop>
                  </>
                ) : (
                  <>
                    <div className={`vouw${stap === 0 ? ' vouw--dicht' : ''}`}><div>
                      <Knop soort="zacht" icoon="terug" tip={t.bouwtafel.vorige} toets="←" onClick={() => naarStap(stap - 1)} />
                    </div></div>
                    <Knop soort="hoofd" className={fase === 'vallen' ? 'knop--valt' : undefined} icoon="vink" onClick={zitErin} aria-disabled={fase === 'vallen'}>
                      {veel ? t.bouwtafel.zittenErin(stapDelen.length) : t.bouwtafel.zitErin}<kbd className="toets" aria-hidden>↵</kbd>
                    </Knop>
                  </>
                )}
              </div>
            </Meegroei>
          </section>
        </BorderBeam>
      </div>

      {/* Boven de stroom: de sensoren bedienen, zodra alles staat. */}
      {heel && !mini && heeftSensoren(les) && (
        <Sensorpaneel className={`tafel-sensoren${toonTekening ? '' : ' donker'}`} les={deel} sensoren={sensoren} zetSensor={staat.zetSensor}
          uitvoer={uitvoerVan(deel, analyse, modus)} stroomAan={modus !== 'uit'} />
      )}

      {/* Onder rechts: de kring en de stroom */}
      <div className={`${balk} tafel-stroom`}>
        <Kring ref={kringRef} dicht={kringDicht} loopt={modus !== 'uit' && analyse.stroompaden.length > 0} />
        <span className="streep" />
        <Segment naam={t.stroom.naam} waarde={modus} onKies={kiesStroom}
          opties={(['uit', 'aan', 'code'] as const).map((m) => ({ id: m, label: t.stroom.kort[m], tip: t.stroom.tip[m] }))} />
      </div>

      {melding && <div key={melding} className="tafel-melding" role="status">{melding}</div>}
    </div>
    </DistortionWave>
  )
}

/** De stroomkring als ring: met een gat zolang hij open is, rond en oranje als hij dicht is. */
function Kring({ ref, dicht, loopt }: { ref: Ref<HTMLDivElement>; dicht: boolean; loopt: boolean }) {
  return (
    <div ref={ref} className={`kring${dicht ? ' kring--dicht' : ''}${loopt ? ' kring--loopt' : ''}`}>
      <svg viewBox="0 0 16 16" className="ik" aria-hidden><circle cx="8" cy="8" r="6" /></svg>
      <span role="status">{dicht ? t.bouwtafel.kringGesloten : t.bouwtafel.kringOpen}</span>
    </div>
  )
}
