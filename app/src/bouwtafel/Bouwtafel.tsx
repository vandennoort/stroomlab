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
import * as geluid from './geluid'
import { gatenInStrip, omschrijf, puntKort, puntNaam, steekplan } from './instructies'
import { stroomLijnen } from './stroomlijnen'
import { Tafel, type Aanzicht } from './tafel'
import './bouwtafel.css'

/**
 * De bouwtafel ondersteunt het échte bouwen. Per stap:
 *  - tonen:    hologrammen laten zien waar het hoort; jij steekt het in het echt.
 *  - vallen:   "Zit erin": de onderdelen vallen op hun plek.
 *  - controle: lijkt jouw breadboard hierop? Dan door naar de volgende stap.
 * Daarna: zo hoort het te werken, en zet de code op het echte bordje.
 */
type Gloed = { punt: Aansluitpunt; kleur: 'accent' | 'goed' | 'fout' }
interface Wijzer { titel: string; sub?: string }

function geplaatstTot(les: Les, stap: number, ookHuidige: boolean) {
  const n = ookHuidige ? stap + 1 : stap
  return new Set(les.bouwstappen.slice(0, n).flatMap((s) => s.plaats))
}

export default function Bouwtafel({ staat, verdieping, onVerdieping, onGebouwd, naKlaar }: {
  /** Gedeelde staat van de les (stroom, knoppen, bouwstap), zodat schema en code meedoen. */
  staat: LesStaat
  verdieping: boolean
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
  const [twijfel, setTwijfel] = useState(false)
  const [melding, setMelding] = useState<string | null>(null)
  const [rontgen, setRontgen] = useState(false)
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
      setMelding('De kring is dicht: hier gaat straks stroom lopen.')
      geluid.kring()
    }
    vorigeKring.current = kringDicht
  }, [kringDicht, geplaatst, heel])

  useEffect(() => {
    if (!melding) return
    const t = setTimeout(() => setMelding(null), 2800)
    return () => clearTimeout(t)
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
    const t = setTimeout(() => tafel.aanzicht('stap', midden?.setZ(midden.z * 0.6 + 1), 1.3), stap === 0 ? 2300 : 0)
    return () => clearTimeout(t)
  }, [stap, volgen, heel, les])

  // ── Acties ───────────────────────────────────────────────────────────────────
  const zitErin = useCallback(() => {
    const tafel = tafelRef.current
    if (!tafel || klaar || fase !== 'tonen') return
    const ids = les.bouwstappen[stap].plaats
    staat.zetBouw(stap, 'vallen')
    setTwijfel(false)
    tafel.zetGeplaatst(geplaatstTot(les, stap, false))
    tafel.laatVallen(ids, (_, i) => geluid.klik(i % 5), () => { staat.zetBouw(stap, 'controle'); geluid.goed() })
  }, [les, stap, klaar, fase, staat])

  const naarStap = useCallback((i: number) => {
    const tafel = tafelRef.current
    if (!tafel) return
    const doel = Math.max(0, Math.min(aantal, i))
    staat.zetBouw(doel, 'tonen')
    setTwijfel(false)
    setVolgen(true)
    setVooruitblik(false)
    if (doel >= aantal) {
      tafel.zetGeplaatst(new Set(les.onderdelen.map((o) => o.id)))
      tafel.passend(les.onderdelen.map((o) => o.id))
    } else tafel.zetGeplaatst(geplaatstTot(les, doel, false))
  }, [aantal, les, staat])

  /** Terug naar "tonen" van deze stap: de onderdelen gaan er weer uit. */
  const nogNiet = useCallback(() => {
    tafelRef.current?.zetGeplaatst(geplaatstTot(les, stap, false))
    staat.zetBouw(stap, 'tonen')
    setTwijfel(true)
  }, [les, stap, staat])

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

  const volgendeStap = useCallback(() => {
    setTwijfel(false)
    if (stap + 1 >= aantal) {
      staat.zetBouw(aantal, 'controle')
      onGebouwd(les.id)
      tafelRef.current?.passend(les.onderdelen.map((o) => o.id), 1.6)
      staat.zetModus('code')
      return
    }
    staat.zetBouw(stap + 1, 'tonen')
  }, [stap, aantal, les, onGebouwd, staat])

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
          ? `Hier zit: ${bezet.map((a) => `${omschrijf(a.onderdeel)} (${a.naam})`).join(', ')}`
          : komt.length && fase === 'tonen' ? `Hier komt: ${komt.join(', ')}`
          : d.punt.startsWith('esp32:') ? 'Pin op het uitbreidingsbord' : buren.length > 20 ? 'Rail: de hele rij hangt aan elkaar' : `Verbonden met ${buren.length} gaatjes in deze kolom`,
      })
      setHoverGloed(gatenInStrip(strip).map((q) => ({ punt: q, kleur: 'accent' })))
      return
    }
    const o = les.onderdelen.find((x) => x.id === d.id)
    if (!o) return
    const plan = steekplan(o)
    setWijzer({
      titel: omschrijf(o),
      sub: o.type === 'knop' && geplaatst.has(o.id) ? 'Houd ingedrukt om te drukken'
        : plan.map((s) => (s.wat === 'pootje' || s.wat === 'eind' ? puntKort(s.punt) : `${s.wat}: ${puntKort(s.punt)}`)).join(' · '),
    })
    const netten = geplaatst.has(o.id) ? structuur.nettenVanOnderdeel.get(o.id) ?? [] : []
    const punten = netten.length ? netten.flatMap((n) => [...n.strips].flatMap((s) => gatenInStrip(s))) : aansluitingenVan(o).map((a) => a.punt)
    setHoverGloed(punten.map((q) => ({ punt: q, kleur: 'accent' })))
  }

  useEffect(() => { handlers.current = { wijs, druk: staat.druk } })

  // Toetsenbord: Enter/→ = verder, ← = terug, r = röntgen, h = hele bord.
  useEffect(() => {
    const op = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, select, textarea, button')) return
      if (e.key === 'h') { wisselVooruitblik(); return }
      if (vooruitblik) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === 'ArrowLeft') { e.preventDefault(); wisselVooruitblik() }
        return
      }
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if (fase === 'tonen' && !klaar) { e.preventDefault(); zitErin() }
        else if (fase === 'controle' && !klaar) { e.preventDefault(); volgendeStap() }
      }
      if (e.key === 'ArrowLeft' && stap > 0) naarStap(stap - 1)
      if (e.key === 'r') setRontgen((r) => !r)
    }
    addEventListener('keydown', op)
    return () => removeEventListener('keydown', op)
  }, [fase, klaar, stap, zitErin, volgendeStap, naarStap, vooruitblik, wisselVooruitblik])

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
    <div className="tafel-binnen">
      <canvas ref={canvasRef} data-dw-live className="tafel-canvas" aria-label={`3D-bouwtafel voor les ${les.nummer}`} />

      <div ref={wijzerRef} className={`tafel-wijzer${wijzer ? ' zichtbaar' : ''}`} aria-hidden>
        {wijzer && (<><strong>{wijzer.titel}</strong>{wijzer.sub && <span>{wijzer.sub}</span>}</>)}
      </div>

      {/* Boven: voortgang */}
      <div className="tafel-kop">
        <div className="tafel-titel">
          <span className="tafel-les">Les {les.nummer}</span>
          <span>{les.titel}</span>
        </div>
        <ol className="tafel-stappen" aria-label="Bouwstappen">
          {les.bouwstappen.map((s, i) => {
            const status = i < stap || klaar ? 'af' : i === stap ? 'nu' : 'later'
            return (
              <li key={i}>
                <button className={`stip-knop ${status}`} onClick={() => naarStap(i)} title={`Stap ${i + 1}: ${s.titel}`} aria-current={status === 'nu' ? 'step' : undefined}>
                  <span className="sr-only">Stap {i + 1}: {s.titel}</span>
                </button>
              </li>
            )
          })}
          <li>
            <button className={`stip-knop vlag ${klaar ? 'nu' : 'later'}`} onClick={() => naarStap(aantal)} title="Klaar: code erop">
              <span className="sr-only">Klaar: code erop</span>
            </button>
          </li>
        </ol>
      </div>

      <div className="tafel-gereedschap" role="toolbar" aria-label="Weergave">
        <div className="glas-segment">
          {([['schuin', 'Overzicht'], ['boven', 'Zoals de tekening'], ['dichtbij', 'Dichtbij']] as const).map(([a, t]) => (
            <button key={a} onClick={() => camera(a)}>{t}</button>
          ))}
        </div>
        {!klaar && (
          <button ref={heleBordKnop} className={`glas-knop${vooruitblik ? ' aan' : ''}`} aria-pressed={vooruitblik} onClick={wisselVooruitblik} disabled={fase === 'vallen'} title="Hele bord (H): zo ziet het eruit als alles erin zit">
            Hele bord
          </button>
        )}
        <button className={`glas-knop${rontgen ? ' aan' : ''}`} aria-pressed={rontgen} onClick={() => setRontgen(!rontgen)} title="Röntgen (R): kijk in het breadboard">
          Röntgen
        </button>
        {onVerdieping && (
          <button className={`glas-knop${verdieping ? ' aan' : ''}`} aria-pressed={verdieping} onClick={() => onVerdieping(!verdieping)}>
            Verdieping
          </button>
        )}
        <button className={`glas-knop icoon${geluidAan ? ' aan' : ''}`} aria-pressed={geluidAan} onClick={() => setGeluidAan(!geluidAan)} title="Geluid">
          {geluidAan ? '♪' : '–'}<span className="sr-only">Geluid</span>
        </button>
      </div>

      {/* Onder links: de bouwkaart */}
      <section key={`${stap}-${fase === 'controle' ? 'c' : 't'}-${vooruitblik ? 'v' : ''}`} className={`bouwkaart${fase === 'controle' && !heel ? ' bouwkaart--af' : ''}`} aria-live="polite">
        {vooruitblik && (
          <>
            <p className="bouwkaart-boven">Vooruitkijken · hele bord</p>
            <h2>Zo ziet het eruit als alles erin zit</h2>
            <p className="bouwkaart-tekst">
              Hier wil je naartoe. Draai eromheen, wijs onderdelen aan of zet de stroom aan.
              Je bent bij stap {stap + 1} van {aantal}; daar ga je zo gewoon verder.
            </p>
            <div className="bouwkaart-knoppen">
              <button className="knop-vol" onClick={wisselVooruitblik} autoFocus>
                <span aria-hidden>←</span> Terug naar stap {stap + 1}
              </button>
            </div>
          </>
        )}

        {!heel && fase !== 'controle' && (
          <>
            <p className="bouwkaart-boven">Stap {stap + 1} van {aantal} · bouw mee</p>
            <h2>{bouwstap.titel}</h2>
            {steeklijst}
            <p className="bouwkaart-tekst">{uitleg}</p>
            {bouwstap.valkuil && <p className="bouwkaart-valkuil"><b>Let op</b> {bouwstap.valkuil}</p>}
            {twijfel && (
              <p className="bouwkaart-hulp">
                Vergelijk gaatje voor gaatje: wijs een gaatje of het hologram aan om te zien wat erin hoort.
                Kijk met <b>Zoals de tekening</b> recht van boven, net als in de handleiding.
              </p>
            )}
            <div className="bouwkaart-knoppen">
              {stap > 0 && <button className="knop-zacht" onClick={() => naarStap(stap - 1)}>← Vorige</button>}
              <button className="knop-vol" onClick={zitErin} disabled={fase === 'vallen'}>
                {fase === 'vallen' ? 'Even kijken…' : veel ? `Ze zitten erin (${stapDelen.length})` : 'Zit erin'} <span aria-hidden>✓</span>
              </button>
            </div>
          </>
        )}

        {!heel && fase === 'controle' && (
          <>
            <p className="bouwkaart-boven">Stap {stap + 1} van {aantal} · check</p>
            <h2>Lijkt jouw breadboard hierop?</h2>
            {steeklijst}
            <p className="bouwkaart-tekst">
              Leg je bouwsel naast het scherm en loop de gaatjes hierboven langs.
              {bouwstap.valkuil ? ` ${bouwstap.valkuil}` : ''}
            </p>
            <div className="bouwkaart-knoppen">
              <button className="knop-zacht" onClick={nogNiet}>Nee, nog niet</button>
              <button className="knop-vol" onClick={volgendeStap} autoFocus>
                {stap + 1 >= aantal ? 'Ja, alles zit erin' : 'Ja, volgende stap'} <span aria-hidden>→</span>
              </button>
            </div>
          </>
        )}

        {klaar && (
          <BorderBeam size="sm" duration={3.2} strength={0.9}>
            <div className="klaar-kaart">
              <p className="bouwkaart-boven">Gebouwd · nu het echte werk</p>
              <h2>{naKlaar ? 'Klaar! Zo hoort het te werken' : 'Zet de code op je ESP32'}</h2>
              {!naKlaar && <ol className="klaar-stappen">
                <li>Sluit het bordje met de USB-kabel aan op de computer.</li>
                <li>Open <b>Thonny</b> en kies rechtsonder <b>MicroPython (ESP32)</b>.</li>
                <li>Open <code>{les.code.bestand}</code> en druk op <b>Run ▶</b>.</li>
              </ol>}
              <p className="bouwkaart-tekst">
                <b>Zo hoort het te werken:</b> {verdieping && les.verwachting.verdieping ? les.verwachting.verdieping : les.verwachting.simpel}
                {heeftKnop ? ' Probeer het hier ook: houd de 3D-knop ingedrukt.' : ''}
              </p>
              {les.probleemoplossing.length > 0 && (
                <details className="klaar-hulp">
                  <summary>Werkt het niet?</summary>
                  {les.probleemoplossing.map((p) => (
                    <div key={p.symptoom}>
                      <p>{p.symptoom}</p>
                      <ul>{p.controleer.map((c) => <li key={c}>{c}</li>)}</ul>
                    </div>
                  ))}
                </details>
              )}
              <div className="bouwkaart-knoppen">
                <button className="knop-zacht" onClick={() => naarStap(0)}>Stappen opnieuw bekijken</button>
                {naKlaar && <button className="knop-vol" onClick={naKlaar.actie}>{naKlaar.label} <span aria-hidden>→</span></button>}
              </div>
            </div>
          </BorderBeam>
        )}
      </section>

      {/* Onder rechts: stroom */}
      <div className="tafel-stroom">
        <div className={`kring-pil${kringDicht ? ' dicht' : ''}`}><span className="stip" />{kringDicht ? 'Kring gesloten' : 'Kring nog open'}</div>
        <div className="glas-segment" role="radiogroup" aria-label="Stroom">
          {(['uit', 'aan', 'code'] as const).map((m) => (
            <button key={m} role="radio" aria-checked={modus === m} className={modus === m ? 'actief' : ''} onClick={() => staat.zetModus(m)}>
              {m === 'uit' ? 'Uit' : m === 'aan' ? 'Aan' : 'Zoals de code'}
            </button>
          ))}
        </div>
      </div>

      {melding && <div key={melding} className="tafel-melding kring" role="status">{melding}</div>}
    </div>
    </DistortionWave>
  )
}
