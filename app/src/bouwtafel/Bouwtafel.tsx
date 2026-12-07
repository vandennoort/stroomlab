import { BorderBeam } from 'border-beam'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { stripVan } from '../hardware/breadboard'
import { aansluitingenVan } from '../hardware/onderdelen'
import { helderheid, rekenPad } from '../model/elektriciteit'
import { analyseer } from '../model/netten'
import { tikDuur, toestandVoor, type StroomModus } from '../model/simulatie'
import type { Aansluitpunt, Les } from '../model/types'
import * as geluid from './geluid'
import { aanwijzing, doelenVan, gatenInStrip, omschrijf, puntKort, puntNaam, zoekOnderdeel } from './spel'
import { stroomLijnen } from './stroomlijnen'
import { Tafel, type Aanzicht } from './tafel'
import './bouwtafel.css'

type Fase = 'zoeken' | 'vallen' | 'geplaatst'
type Gloed = { punt: Aansluitpunt; kleur: 'accent' | 'goed' | 'fout' }
interface Wijzer { titel: string; sub?: string }
interface Score { zelf: number; hints: number; misklik: number }

const NUL: Score = { zelf: 0, hints: 0, misklik: 0 }

function geplaatstTot(les: Les, stap: number, ookHuidige: boolean) {
  const n = ookHuidige ? stap + 1 : stap
  return new Set(les.bouwstappen.slice(0, n).flatMap((s) => s.plaats))
}

export default function Bouwtafel({ les, verdieping, onVerdieping, onGebouwd }: {
  les: Les
  verdieping: boolean
  onVerdieping(aan: boolean): void
  onGebouwd(lesId: string): void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wijzerRef = useRef<HTMLDivElement>(null)
  const tafelRef = useRef<Tafel | null>(null)

  const aantal = les.bouwstappen.length
  const [stap, setStap] = useState(0)
  const [fase, setFase] = useState<Fase>('zoeken')
  const [gevonden, setGevonden] = useState<Aansluitpunt[]>([])
  const [hint, setHint] = useState(false)
  const [melding, setMelding] = useState<{ tekst: string; soort: 'fout' | 'goed' | 'kring' } | null>(null)
  const [score, setScore] = useState<Score>(NUL)
  const [modus, setModus] = useState<StroomModus>('code')
  const [tik, setTik] = useState(0)
  const [ingedrukt, setIngedrukt] = useState<Set<string>>(() => new Set())
  const [rontgen, setRontgen] = useState(false)
  const [geluidAan, setGeluidAan] = useState(true)
  const [wijzer, setWijzer] = useState<Wijzer | null>(null)
  const [hoverGloed, setHoverGloed] = useState<Gloed[]>([])
  const [volgen, setVolgen] = useState(true)

  const klaar = stap >= aantal
  const bouwstap = les.bouwstappen[Math.min(stap, aantal - 1)]
  const zoek = klaar ? undefined : zoekOnderdeel(les, stap)
  const doelen = useMemo(() => (zoek ? doelenVan(zoek) : []), [zoek])
  const open = doelen.filter((d) => !gevonden.includes(d.punt))
  const volgende = open[0]

  // ── Wat staat er, en wat stroomt er? ─────────────────────────────────────────
  const geplaatst = useMemo(
    () => (klaar ? new Set(les.onderdelen.map((o) => o.id)) : geplaatstTot(les, stap, fase === 'geplaatst')),
    [les, stap, fase, klaar],
  )
  const deel = useMemo(() => ({ ...les, onderdelen: les.onderdelen.filter((o) => geplaatst.has(o.id)) }), [les, geplaatst])
  const toestand = useMemo(() => toestandVoor(deel, modus, tik, ingedrukt), [deel, modus, tik, ingedrukt])
  const analyse = useMemo(() => analyseer(deel, toestand), [deel, toestand])
  const structuur = useMemo(() => analyseer(deel), [deel])
  const kringDicht = structuur.stroompaden.length > 0

  useEffect(() => {
    if (modus !== 'code') return
    const duur = tikDuur(les, tik)
    if (duur === null) return
    const t = setTimeout(() => setTik((n) => n + 1), duur)
    return () => clearTimeout(t)
  }, [les, modus, tik])

  // ── De scène ─────────────────────────────────────────────────────────────────
  const handlers = useRef({
    wijs: (() => {}) as (d: Parameters<ConstructorParameters<typeof Tafel>[1]['wijs']>[0], x: number, y: number) => void,
    klikPunt: (() => {}) as (p: Aansluitpunt) => void,
  })

  useEffect(() => {
    const tafel = new Tafel(canvasRef.current!, {
      wijs: (d, x, y) => handlers.current.wijs(d, x, y),
      klikPunt: (p) => handlers.current.klikPunt(p),
      druk: (id, ja) => {
        if (ja) geluid.klik(-2)
        setIngedrukt((oud) => {
          const nieuw = new Set(oud)
          if (ja) nieuw.add(id)
          else nieuw.delete(id)
          return nieuw
        })
      },
      zelfGedraaid: () => setVolgen(false),
    })
    tafelRef.current = tafel
    // Een andere les geeft een nieuwe Bouwtafel (key in App), dus de les ligt hier vast.
    tafel.zetLes(les)
    tafel.intro()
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
    tafel.zetStroom(lijnen, helder, modus !== 'uit' && structuur.stroompaden.length > 0, ingedrukt)
  }, [analyse, structuur, modus, fase, ingedrukt, les.bordKolom])

  // Kring net gesloten tijdens het bouwen: dat vieren we.
  const vorigeKring = useRef(false)
  useEffect(() => {
    if (kringDicht && !vorigeKring.current && geplaatst.size > 0) {
      setMelding({ tekst: 'De kring is dicht: er loopt stroom!', soort: 'kring' })
      geluid.kring()
    }
    vorigeKring.current = kringDicht
  }, [kringDicht, geplaatst])

  useEffect(() => {
    if (!melding) return
    const t = setTimeout(() => setMelding(null), melding.soort === 'fout' ? 3200 : 2600)
    return () => clearTimeout(t)
  }, [melding])

  // Doelringen en hologram als hint.
  useEffect(() => {
    const tafel = tafelRef.current
    if (!tafel) return
    const toon = fase === 'zoeken' && hint
    tafel.zetDoelen(open.map((d) => d.punt), toon)
    tafel.zetSpook(toon && zoek ? zoek.id : null)
  }, [open.length, hint, fase, zoek]) // eslint-disable-line react-hooks/exhaustive-deps

  // Gloed: gevonden gaatjes groen, aangewezen net in het accent.
  useEffect(() => {
    const groen: Gloed[] = fase === 'zoeken' ? gevonden.map((p) => ({ punt: p, kleur: 'goed' })) : []
    tafelRef.current?.zetGloed([...hoverGloed, ...groen])
  }, [hoverGloed, gevonden, fase])

  // Camera volgt de stap.
  useEffect(() => {
    const tafel = tafelRef.current
    if (!tafel || !volgen || klaar) return
    const ids = les.bouwstappen[stap]?.plaats ?? []
    const midden = tafel.middenVan(ids)
    // Eerst de openingsvlucht naar het overzicht, daarna inzoomen op waar je gaat bouwen.
    const t = setTimeout(() => tafel.aanzicht('stap', midden?.setZ(midden.z * 0.6 + 1), 1.3), stap === 0 ? 2300 : 0)
    return () => clearTimeout(t)
  }, [stap, volgen, klaar, les]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Acties ───────────────────────────────────────────────────────────────────
  const plaats = useCallback((zelf: boolean) => {
    const tafel = tafelRef.current
    if (!tafel || klaar) return
    const ids = les.bouwstappen[stap].plaats
    setFase('vallen')
    setHint(false)
    tafel.zetDoelen([], false)
    tafel.zetSpook(null)
    tafel.zetGeplaatst(geplaatstTot(les, stap, false))
    tafel.laatVallen(ids, (_, i) => geluid.klik(i % 5), () => {
      setFase('geplaatst')
      geluid.goed()
      if (zelf) setMelding({ tekst: ids.length > 1 ? `Goed zo! En de andere ${ids.length - 1} erbij.` : 'Goed zo, hij zit!', soort: 'goed' })
    })
  }, [les, stap, klaar])

  const naarStap = useCallback((i: number) => {
    const tafel = tafelRef.current
    if (!tafel) return
    const doel = Math.max(0, Math.min(aantal, i))
    setStap(doel)
    setFase('zoeken')
    setGevonden([])
    setHint(false)
    setVolgen(true)
    tafel.zetDoelen([], false)
    tafel.zetSpook(null)
    if (doel >= aantal) {
      tafel.zetGeplaatst(new Set(les.onderdelen.map((o) => o.id)))
      tafel.passend(les.onderdelen.map((o) => o.id))
    } else tafel.zetGeplaatst(geplaatstTot(les, doel, false))
  }, [aantal, les])

  const volgendeStap = useCallback(() => {
    if (stap + 1 >= aantal) {
      setStap(aantal)
      setFase('geplaatst')
      onGebouwd(les.id)
      const tafel = tafelRef.current
      tafel?.passend(les.onderdelen.map((o) => o.id), 1.6)
      setModus('code')
      setTik(0)
      return
    }
    setStap(stap + 1)
    setFase('zoeken')
    setGevonden([])
    setHint(false)
  }, [stap, aantal, les, onGebouwd])

  const klikPunt = (p: Aansluitpunt) => {
    const tafel = tafelRef.current
    if (!tafel || fase !== 'zoeken' || !volgende) return
    if (open.some((d) => d.punt === p)) {
      tafel.flits(p, 'goed')
      geluid.klik(gevonden.length + 2)
      const nu = [...gevonden, p]
      setGevonden(nu)
      if (nu.length >= doelen.length) {
        setScore((s) => ({ ...s, zelf: s.zelf + (hint ? 0 : 1), hints: s.hints + (hint ? 1 : 0) }))
        setTimeout(() => plaats(true), 160)
      }
      return
    }
    if (gevonden.includes(p)) return
    tafel.flits(p, 'fout')
    geluid.fout()
    setScore((s) => ({ ...s, misklik: s.misklik + 1 }))
    setMelding({ tekst: aanwijzing(p, volgende.punt), soort: 'fout' })
  }

  const wijs: typeof handlers.current.wijs = (d, x, y) => {
    const el = wijzerRef.current
    if (el) el.style.transform = `translate(${x + 16}px, ${y + 14}px)`
    if (!d) { setWijzer(null); setHoverGloed([]); return }
    if (d.soort === 'punt') {
      const bezet = structuur.netten.flatMap((n) => n.aansluitingen).filter((a) => a.punt === d.punt)
      const strip = stripVan(d.punt)
      const buren = gatenInStrip(strip).filter((q) => q !== d.punt)
      setWijzer({
        titel: puntKort(d.punt),
        sub: bezet.length
          ? `Hier zit: ${bezet.map((a) => `${omschrijf(a.onderdeel)} (${a.naam})`).join(', ')}`
          : d.punt.startsWith('esp32:') ? 'Pin op het uitbreidingsbord' : buren.length > 20 ? 'Rail: de hele rij hangt aan elkaar' : `Verbonden met ${buren.length} gaatjes in deze kolom`,
      })
      setHoverGloed(gatenInStrip(strip).map((q) => ({ punt: q, kleur: 'accent' })))
      return
    }
    const o = deel.onderdelen.find((x) => x.id === d.id)
    if (!o) return
    const punten = aansluitingenVan(o).map((a) => a.punt)
    setWijzer({
      titel: omschrijf(o),
      sub: o.type === 'knop' ? 'Houd ingedrukt om te drukken' : o.type === 'chip' ? `Pin 1 in ${o.pin1}` : punten.map(puntKort).join(' → '),
    })
    const netten = structuur.nettenVanOnderdeel.get(o.id) ?? []
    setHoverGloed(netten.flatMap((n) => [...n.strips].flatMap((s) => gatenInStrip(s))).map((q) => ({ punt: q, kleur: 'accent' })))
  }

  useEffect(() => { handlers.current = { wijs, klikPunt } })

  // Toetsenbord: pijl rechts = volgende, h = hint, r = röntgen.
  useEffect(() => {
    const op = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, select, textarea')) return
      if ((e.key === 'ArrowRight' || e.key === 'Enter') && fase === 'geplaatst' && !klaar) { e.preventDefault(); volgendeStap() }
      if (e.key === 'h' && fase === 'zoeken' && !klaar) setHint(true)
      if (e.key === 'r') setRontgen((r) => !r)
    }
    addEventListener('keydown', op)
    return () => removeEventListener('keydown', op)
  }, [fase, klaar, volgendeStap])

  const camera = (a: Aanzicht) => {
    setVolgen(false)
    const tafel = tafelRef.current
    if (!tafel) return
    const ids = klaar ? [] : les.bouwstappen[stap].plaats
    tafel.aanzicht(a, a === 'dichtbij' ? tafel.middenVan(ids) : undefined)
  }

  // ── Weergave ─────────────────────────────────────────────────────────────────
  const uitleg = verdieping && bouwstap?.verdieping ? bouwstap.verdieping : bouwstap?.simpel
  const heeftKnop = les.onderdelen.some((o) => o.type === 'knop')

  return (
    <div className="tafel">
      <canvas ref={canvasRef} className="tafel-canvas" aria-label={`3D-bouwtafel voor les ${les.nummer}`} />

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
            <button className={`stip-knop vlag ${klaar ? 'nu' : 'later'}`} onClick={() => naarStap(aantal)} title="Klaar: alles staat erin">
              <span className="sr-only">Klaar</span>
            </button>
          </li>
        </ol>
      </div>

      <div className="tafel-gereedschap" role="toolbar" aria-label="Weergave">
        <div className="glas-segment">
          {([['schuin', 'Overzicht'], ['boven', 'Boven'], ['dichtbij', 'Dichtbij']] as const).map(([a, t]) => (
            <button key={a} onClick={() => camera(a)}>{t}</button>
          ))}
        </div>
        <button className={`glas-knop${rontgen ? ' aan' : ''}`} aria-pressed={rontgen} onClick={() => setRontgen(!rontgen)} title="Röntgen (R): kijk in het breadboard">
          Röntgen
        </button>
        <button className={`glas-knop${verdieping ? ' aan' : ''}`} aria-pressed={verdieping} onClick={() => onVerdieping(!verdieping)}>
          Verdieping
        </button>
        <button className={`glas-knop icoon${geluidAan ? ' aan' : ''}`} aria-pressed={geluidAan} onClick={() => setGeluidAan(!geluidAan)} title="Geluid">
          {geluidAan ? '♪' : '–'}<span className="sr-only">Geluid</span>
        </button>
      </div>

      {/* Onder links: de bouwkaart */}
      <section className={`bouwkaart${fase === 'geplaatst' && !klaar ? ' bouwkaart--af' : ''}`} aria-live="polite">
        {!klaar ? (
          <>
            <p className="bouwkaart-boven">Stap {stap + 1} van {aantal}</p>
            <h2>{bouwstap.titel}</h2>
            {fase === 'zoeken' && volgende && (
              <div className="zoekopdracht">
                <span className="zoek-label">Zoek</span>
                <span className="zoek-gat">{puntKort(volgende.punt)}</span>
                <span className="zoek-wat">voor {volgende.wat}{zoek && les.bouwstappen[stap].plaats.length > 1 ? ` van ${omschrijf(zoek).toLowerCase()}` : ''}</span>
                {doelen.length > 1 && (
                  <span className="zoek-teller" aria-label={`${gevonden.length} van ${doelen.length} gevonden`}>
                    {doelen.map((d) => <i key={d.punt} className={gevonden.includes(d.punt) ? 'ja' : ''} />)}
                  </span>
                )}
              </div>
            )}
            <p className="bouwkaart-tekst">{uitleg}</p>
            {bouwstap.valkuil && fase !== 'zoeken' && <p className="bouwkaart-valkuil"><b>Let op</b> {bouwstap.valkuil}</p>}
            <div className="bouwkaart-knoppen">
              {fase === 'zoeken' && (
                <>
                  <button className="knop-zacht" onClick={() => setHint(true)} disabled={hint}>{hint ? 'Kijk naar de ringen' : 'Hint'}</button>
                  <button className="knop-zacht" onClick={() => { setScore((s) => ({ ...s, hints: s.hints + 1 })); plaats(false) }}>Plaats voor mij</button>
                </>
              )}
              {fase === 'vallen' && <span className="knop-wacht">Even plaatsen…</span>}
              {fase === 'geplaatst' && (
                <button className="knop-vol" onClick={volgendeStap} autoFocus>
                  {stap + 1 >= aantal ? 'Klaar! Zet de stroom aan' : 'Volgende stap'} <span aria-hidden>→</span>
                </button>
              )}
            </div>
          </>
        ) : (
          <BorderBeam size="sm" duration={3.2} strength={0.9}>
            <div className="klaar-kaart">
              <p className="bouwkaart-boven">Gebouwd</p>
              <h2>{les.titel} staat erin</h2>
              <p className="bouwkaart-tekst">{verdieping && les.verwachting.verdieping ? les.verwachting.verdieping : les.verwachting.simpel}</p>
              <dl className="klaar-cijfers">
                <div><dt>Zelf gevonden</dt><dd>{score.zelf}</dd></div>
                <div><dt>Met hint</dt><dd>{score.hints}</dd></div>
                <div><dt>Misklikken</dt><dd>{score.misklik}</dd></div>
              </dl>
              <p className="klaar-tip">
                {heeftKnop ? 'Houd de knop ingedrukt en kijk wat er gebeurt. ' : ''}
                Wijs een onderdeel aan om te zien wat ermee verbonden is, of zet Röntgen aan.
              </p>
              <div className="bouwkaart-knoppen">
                <button className="knop-zacht" onClick={() => naarStap(0)}>Opnieuw bouwen</button>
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
            <button key={m} role="radio" aria-checked={modus === m} className={modus === m ? 'actief' : ''} onClick={() => { setModus(m); setTik(0) }}>
              {m === 'uit' ? 'Uit' : m === 'aan' ? 'Aan' : 'Zoals de code'}
            </button>
          ))}
        </div>
      </div>

      {melding && <div key={melding.tekst} className={`tafel-melding ${melding.soort}`} role="status">{melding.tekst}</div>}

      {/* Onzichtbaar maar voorleesbaar: wat je zoekt */}
      <p className="sr-only" aria-live="polite">{fase === 'zoeken' && volgende ? `Zoek ${puntNaam(volgende.punt)} voor ${volgende.wat}` : ''}</p>
    </div>
  )
}
