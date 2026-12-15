import { BorderBeam } from 'border-beam'
import { DistortionWave, type DistortionWaveHandle } from 'distortion-waves'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { stripVan } from '../hardware/breadboard'
import { aansluitingenVan } from '../hardware/onderdelen'
import { helderheid, rekenPad } from '../model/elektriciteit'
import { analyseer } from '../model/netten'
import { toestandVoor } from '../model/simulatie'
import type { Aansluitpunt, Les } from '../model/types'
import type { LesStaat } from '../les/staat'
import { t } from '../taal'
import * as geluid from './geluid'
import { gatenInStrip, omschrijf, puntKort, puntNaam, steekplan } from './instructies'
import { stroomLijnen } from './stroomlijnen'
import { Tafel, type Aanzicht } from './tafel'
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

function geplaatstTot(les: Les, stap: number, ookHuidige: boolean) {
  const n = ookHuidige ? stap + 1 : stap
  return new Set(les.bouwstappen.slice(0, n).flatMap((s) => s.plaats))
}

export default function Bouwtafel({ staat, verdieping, mini = false, onVerdieping, onGebouwd, naKlaar }: {
  /** Gedeelde staat van de les (stroom, knoppen, bouwstap), zodat schema en code meedoen. */
  staat: LesStaat
  verdieping: boolean
  /** Klein in beeld naast de code: alleen het 3D-beeld, zonder bediening. */
  mini?: boolean
  /** Zonder: geen eigen Verdieping-knop (de lespagina heeft er een). */
  onVerdieping?(aan: boolean): void
  onGebouwd(lesId: string): void
  /** In de lespagina: na het bouwen door naar een volgend deel in plaats van de Thonny-stappen hier. */
  naKlaar?: { label: string; actie(): void }
}) {
  const { les, modus, tik, ingedrukt, stap, fase } = staat
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wijzerRef = useRef<HTMLDivElement>(null)
  const tafelRef = useRef<Tafel | null>(null)

  const aantal = les.bouwstappen.length
  const [melding, setMelding] = useState<string | null>(null)
  const [rontgen, setRontgen] = useState(false)
  /** De andere kijk op hetzelfde bouwwerk: de technische tekening in plaats van 3D. */
  const [tekening, setTekening] = useState(false)
  const toonTekening = tekening && !mini
  const [geluidAan, setGeluidAan] = useState(true)
  const [wijzer, setWijzer] = useState<Wijzer | null>(null)
  const [hoverGloed, setHoverGloed] = useState<Gloed[]>([])
  const [volgen, setVolgen] = useState(true)
  /** Even vooruitkijken: het hele bord laten zien zonder je plek in de stappen kwijt te raken. */
  const [vooruitblik, setVooruitblik] = useState(false)
  const golf = useRef<DistortionWaveHandle>(null)
  const heleBordKnop = useRef<HTMLButtonElement>(null)

  const klaar = stap >= aantal
  const heel = klaar || vooruitblik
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
  const toestand = useMemo(() => toestandVoor(deel, modus, tik, ingedrukt), [deel, modus, tik, ingedrukt])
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
      zelfGedraaid: () => setVolgen(false),
    })
    tafelRef.current = tafel
    // Een andere les geeft een nieuwe Bouwtafel (key in App), dus de les ligt hier vast.
    tafel.zetLes(les)
    // Kom je terug in een les waar je al aan bouwde, dan staat alles er meteen weer.
    if (stap > 0 || fase !== 'tonen') {
      const al = stap >= aantal ? new Set(les.onderdelen.map((o) => o.id)) : geplaatstTot(les, stap, fase !== 'tonen')
      tafel.zetGeplaatst(al)
      if (stap >= aantal) tafel.passend([...al], 0.01)
    } else tafel.intro()
    if (import.meta.env.DEV) Object.assign(window, { __tafel: tafel })
    return () => { tafel.dispose(); tafelRef.current = null }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { tafelRef.current?.rontgen(rontgen) }, [rontgen])
  useEffect(() => { if (tafelRef.current) tafelRef.current.bedekt = toonTekening }, [toonTekening])
  useEffect(() => { if (tafelRef.current) tafelRef.current.rustig = staat.schrijft }, [staat.schrijft])
  useEffect(() => { geluid.geluidAan(geluidAan) }, [geluidAan])

  // Stroom: deeltjes langs de echte draden, LEDs naar hun helderheid.
  useEffect(() => {
    const tafel = tafelRef.current
    if (!tafel || fase === 'vallen') return
    const helder = new Map<string, number>()
    for (const pad of analyse.stroompaden) {
      const h = helderheid(rekenPad(pad).mA)
      for (const s of pad.stappen) if (s.soort === 'onderdeel' && s.onderdeel.type === 'led') helder.set(s.onderdeel.id, Math.max(helder.get(s.onderdeel.id) ?? 0, h))
    }
    const lijnen = modus === 'uit' ? [] : stroomLijnen(analyse, (o, van, naar) => tafel.model(o.id)?.doorgang(van, naar) ?? [], les.bordKolom ?? 22)
    tafel.zetStroom(lijnen, helder, modus !== 'uit' && kringDicht, ingedrukt)
  }, [analyse, kringDicht, modus, fase, ingedrukt, les.bordKolom])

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

  // Camera volgt de stap.
  useEffect(() => {
    const tafel = tafelRef.current
    if (!tafel || !volgen || heel) return
    const midden = tafel.middenVan(les.bouwstappen[stap]?.plaats ?? [])
    // Eerst de openingsvlucht naar het overzicht, daarna inzoomen op waar je gaat bouwen.
    const timer = setTimeout(() => tafel.aanzicht('stap', midden?.setZ(midden.z * 0.6 + 1), 1.3), stap === 0 ? 2300 : 0)
    return () => clearTimeout(timer)
  }, [stap, volgen, heel, les])

  // ── Acties ───────────────────────────────────────────────────────────────────
  const volgendeStap = useCallback(() => {
    if (stap + 1 >= aantal) {
      staat.zetBouw(aantal, 'controle')
      onGebouwd(les.id)
      tafelRef.current?.passend(les.onderdelen.map((o) => o.id), 1.6)
      staat.zetModus('code')
      return
    }
    staat.zetBouw(stap + 1, 'tonen')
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
    setVolgen(true)
    setVooruitblik(false)
    if (doel >= aantal) {
      tafel.zetGeplaatst(new Set(les.onderdelen.map((o) => o.id)))
      tafel.passend(les.onderdelen.map((o) => o.id))
    } else tafel.zetGeplaatst(geplaatstTot(les, doel, false))
  }, [aantal, les, staat])

  /** Hele bord aan/uit. Je stap en wat er al staat blijven bewaard. */
  const wisselVooruitblik = useCallback(() => {
    const tafel = tafelRef.current
    if (!tafel || klaar || fase === 'vallen') return
    if (!vooruitblik) {
      const alles = les.onderdelen.map((o) => o.id)
      tafel.zetGeplaatst(new Set(alles))
      tafel.passend(alles)
      setVooruitblik(true)
      // Een golf vanaf de knop over het hele paneel: het bord gaat "open".
      golf.current?.play({ source: heleBordKnop.current })
    } else {
      tafel.zetGeplaatst(geplaatstTot(les, stap, fase === 'controle'))
      setVooruitblik(false)
      setVolgen(true)
    }
  }, [les, stap, fase, klaar, vooruitblik])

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
      if ((e.target as HTMLElement).closest('input, select, textarea, button')) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 't') { setTekening((x) => !x); return }
      if (e.key === 'h' && !toonTekening) { wisselVooruitblik(); return }
      if (vooruitblik) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === 'ArrowLeft') { e.preventDefault(); wisselVooruitblik() }
        return
      }
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if (fase === 'tonen' && !klaar) { e.preventDefault(); zitErin() }
      }
      if (e.key === 'ArrowLeft' && stap > 0) naarStap(stap - 1)
      if (e.key === 'r') setRontgen((r) => !r)
    }
    addEventListener('keydown', op)
    return () => removeEventListener('keydown', op)
  }, [fase, klaar, stap, zitErin, naarStap, vooruitblik, wisselVooruitblik, toonTekening])

  const camera = (a: Aanzicht) => {
    setVolgen(false)
    const tafel = tafelRef.current
    if (!tafel) return
    const ids = heel ? [] : les.bouwstappen[stap].plaats
    tafel.aanzicht(a, a === 'dichtbij' ? tafel.middenVan(ids) : undefined)
  }

  // ── Weergave ─────────────────────────────────────────────────────────────────
  const uitleg = verdieping && bouwstap?.verdieping ? bouwstap.verdieping : bouwstap?.simpel
  const heeftKnop = les.onderdelen.some((o) => o.type === 'knop')
  const veel = stapDelen.length > 4

  const steeklijst = (
    <ul className={`steeklijst${veel ? ' steeklijst--veel' : ''}${fase === 'controle' ? ' steeklijst--check' : ''}`}>
      {stapDelen.map((o) => (
        <li key={o.id}>
          <span className="steek-naam">{omschrijf(o)}</span>
          <span className="steek-gaten">
            {steekplan(o).map((s, i) => (
              <span key={i} className="steek-gat" title={`${s.wat}: ${puntNaam(s.punt)}`}>
                {o.type === 'led' && <i className="steek-wat">{s.wat.startsWith('lange') ? '+' : '−'}</i>}
                {puntKort(s.punt)}
              </span>
            ))}
          </span>
        </li>
      ))}
    </ul>
  )

  return (
    // De golf buigt het hele paneel, ook het live 3D-beeld (data-dw-live).
    <DistortionWave ref={golf} className="tafel" type="center" palette="ocean">
    <div className={`tafel-binnen${toonTekening ? ' tafel-binnen--tekening' : ''}`}>
      <canvas ref={canvasRef} data-dw-live className="tafel-canvas" aria-label={t.bouwtafel.canvas(les.nummer)} />

      {toonTekening && <TechnischeTekening staat={staat} deel={deel} structuur={structuur} actueel={analyse} verdieping={verdieping} />}

      <div ref={wijzerRef} className={`tafel-wijzer${wijzer ? ' zichtbaar' : ''}`} aria-hidden>
        {wijzer && (<><strong>{wijzer.titel}</strong>{wijzer.sub && <span>{wijzer.sub}</span>}</>)}
      </div>

      {/* Boven: voortgang */}
      <div className="tafel-kop">
        <div className="tafel-titel">
          <span className="tafel-les">{t.bouwtafel.les(les.nummer)}</span>
          <span>{les.titel}</span>
        </div>
        <ol className="tafel-stappen" aria-label={t.bouwtafel.bouwstappen}>
          {les.bouwstappen.map((s, i) => {
            const status = i < stap || klaar ? 'af' : i === stap ? 'nu' : 'later'
            return (
              <li key={i}>
                <button className={`stip-knop ${status}`} onClick={() => naarStap(i)} title={t.bouwtafel.stap(i + 1, s.titel)} aria-current={status === 'nu' ? 'step' : undefined}>
                  <span className="sr-only">{t.bouwtafel.stap(i + 1, s.titel)}</span>
                </button>
              </li>
            )
          })}
          <li>
            <button className={`stip-knop vlag ${klaar ? 'nu' : 'later'}`} onClick={() => naarStap(aantal)} title={t.bouwtafel.klaarCodeErop}>
              <span className="sr-only">{t.bouwtafel.klaarCodeErop}</span>
            </button>
          </li>
        </ol>
      </div>

      <div className="tafel-gereedschap" role="toolbar" aria-label={t.bouwtafel.weergave}>
        {!toonTekening && (
          <div className="glas-segment">
            {(['schuin', 'boven', 'dichtbij'] as const).map((a) => (
              <button key={a} onClick={() => camera(a)}>{t.bouwtafel.aanzicht[a]}</button>
            ))}
          </div>
        )}
        {!klaar && !toonTekening && (
          <button ref={heleBordKnop} className={`glas-knop${vooruitblik ? ' aan' : ''}`} aria-pressed={vooruitblik} onClick={wisselVooruitblik} disabled={fase === 'vallen'} title={t.bouwtafel.heleBordTip}>
            {t.bouwtafel.heleBord}
          </button>
        )}
        {!toonTekening && (
          <button className={`glas-knop${rontgen ? ' aan' : ''}`} aria-pressed={rontgen} onClick={() => setRontgen(!rontgen)} title={t.bouwtafel.rontgenTip}>
            {t.bouwtafel.rontgen}
          </button>
        )}
        {onVerdieping && (
          <button className={`glas-knop${verdieping ? ' aan' : ''}`} aria-pressed={verdieping} onClick={() => onVerdieping(!verdieping)}>
            {t.bouwtafel.verdieping}
          </button>
        )}
        <button className={`glas-knop icoon${geluidAan ? ' aan' : ''}`} aria-pressed={geluidAan} onClick={() => setGeluidAan(!geluidAan)} title={t.bouwtafel.geluid}>
          {geluidAan ? '♪' : '–'}<span className="sr-only">{t.bouwtafel.geluid}</span>
        </button>
        <div className="glas-segment tafel-beeldkeuze" role="radiogroup" aria-label={t.tekening.keuze} title={t.tekening.tip}>
          <button role="radio" aria-checked={!tekening} className={!tekening ? 'actief' : ''} onClick={() => setTekening(false)}>{t.tekening.drieD}</button>
          <button role="radio" aria-checked={tekening} className={tekening ? 'actief' : ''} onClick={() => setTekening(true)}>{t.tekening.naam}</button>
        </div>
      </div>

      {/* Onder links: de bouwkaart */}
      <section key={`${stap}-${fase === 'controle' ? 'c' : 't'}-${vooruitblik ? 'v' : ''}`} className={`bouwkaart${fase === 'controle' && !heel ? ' bouwkaart--af' : ''}`} aria-live="polite">
        {vooruitblik && (
          <>
            <p className="bouwkaart-boven">{t.bouwtafel.vooruitBoven}</p>
            <h2>{t.bouwtafel.vooruitTitel}</h2>
            <p className="bouwkaart-tekst">{t.bouwtafel.vooruitTekst(stap + 1, aantal)}</p>
            <div className="bouwkaart-knoppen">
              <button className="knop-vol" onClick={wisselVooruitblik} autoFocus>
                <span aria-hidden>←</span> {t.bouwtafel.terugNaarStap(stap + 1)}
              </button>
            </div>
          </>
        )}

        {!heel && fase !== 'controle' && (
          <>
            <p className="bouwkaart-boven">{t.bouwtafel.stapVan(stap + 1, aantal)}</p>
            <h2>{bouwstap.titel}</h2>
            {steeklijst}
            <p className="bouwkaart-tekst">{uitleg}</p>
            {bouwstap.valkuil && <p className="bouwkaart-valkuil"><b>{t.bouwtafel.letOp}</b> {bouwstap.valkuil}</p>}
            <div className="bouwkaart-knoppen">
              {stap > 0 && <button className="knop-zacht" onClick={() => naarStap(stap - 1)}>{t.bouwtafel.vorige}</button>}
              <button className="knop-vol" onClick={zitErin} disabled={fase === 'vallen'}>
                {fase === 'vallen' ? t.bouwtafel.evenKijken : veel ? t.bouwtafel.zittenErin(stapDelen.length) : t.bouwtafel.zitErin} <span aria-hidden>✓</span>
              </button>
            </div>
          </>
        )}

        {klaar && (
          <BorderBeam size="sm" duration={3.2} strength={0.9}>
            <div className="klaar-kaart">
              <p className="bouwkaart-boven">{t.bouwtafel.gebouwdBoven}</p>
              <h2>{naKlaar ? t.bouwtafel.klaarTitel : t.bouwtafel.zetOpEsp}</h2>
              {!naKlaar && <ol className="klaar-stappen">
                <li>{t.code.thonny1}</li>
                <li>{t.code.thonny2}</li>
                <li>{t.bouwtafel.thonny3(les.code.bestand)}</li>
              </ol>}
              <p className="bouwkaart-tekst">
                <b>{t.code.zoHoortHet}</b> {verdieping && les.verwachting.verdieping ? les.verwachting.verdieping : les.verwachting.simpel}
                {heeftKnop ? t.bouwtafel.probeerKnop : ''}
              </p>
              {les.probleemoplossing.length > 0 && (
                <details className="klaar-hulp">
                  <summary>{t.code.werktHetNiet}</summary>
                  {les.probleemoplossing.map((p) => (
                    <div key={p.symptoom}>
                      <p>{p.symptoom}</p>
                      <ul>{p.controleer.map((c) => <li key={c}>{c}</li>)}</ul>
                    </div>
                  ))}
                </details>
              )}
              <div className="bouwkaart-knoppen">
                <button className="knop-zacht" onClick={() => naarStap(0)}>{t.bouwtafel.opnieuwBekijken}</button>
                {naKlaar && <button className="knop-vol" onClick={naKlaar.actie}>{naKlaar.label} <span aria-hidden>→</span></button>}
              </div>
            </div>
          </BorderBeam>
        )}
      </section>

      {/* Onder rechts: stroom */}
      <div className="tafel-stroom">
        <div className={`kring-pil${kringDicht ? ' dicht' : ''}`}><span className="stip" />{kringDicht ? t.bouwtafel.kringGesloten : t.bouwtafel.kringOpen}</div>
        <div className="glas-segment" role="radiogroup" aria-label={t.stroom.naam}>
          {(['uit', 'aan', 'code'] as const).map((m) => (
            <button key={m} role="radio" aria-checked={modus === m} className={modus === m ? 'actief' : ''} onClick={() => staat.zetModus(m)}>
              {t.stroom.modus[m]}
            </button>
          ))}
        </div>
      </div>

      {melding && <div key={melding} className="tafel-melding kring" role="status">{melding}</div>}
    </div>
    </DistortionWave>
  )
}
