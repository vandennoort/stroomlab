/**
 * Ontwerpronde 8: prototypes van de lespagina, met de focus op het juiste moment.
 *
 *  A · Focus per moment   De app kiest de verdeling: bouwen = tafel groot, lezen = half-half,
 *                         zelf schrijven = editor groot met een kleine tafel en je pinnen ernaast.
 *  B · Twee werkplekken   Bovenin Bouwen | Programmeren. Programmeren is een eigen scherm met de
 *                         editor als hoofdzaak.
 *  C · Verschuifbaar      Als A, maar met een scheidslijn die je kunt verslepen; hij klikt vast op
 *                         drie standen. De app kiest, jij kunt ingrijpen.
 *
 * Alle overgangen lopen via veren (Motion), zodat de tafel en het paneel echt meebewegen.
 */
import { animate, AnimatePresence, motion, MotionConfig, useMotionValue, useTransform } from 'motion/react'
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { CHIP_NAAM } from '../hardware/chips'
import { DELEN, DeelIcoon, MissieDeel, OnderdelenDeel, SnappenDeel, VerderDeel, type DeelId } from '../les/delen'
import { Bouwtafel } from '../les/opzet'
import { useLesStaat, type LesStaat } from '../les/staat'
import { volgendeLes } from '../lessen/overzicht'
import { analyseer } from '../model/netten'
import type { Les } from '../model/types'
import { ga } from '../route'
import { useVoortgang } from '../voortgang'
import { t } from '../taal'
import { Codewerkplek, RunKnoppen, Segment } from './Codewerkplek'
import './proto.css'

type Variant = 'a' | 'b' | 'c'
type Focus = 'bouwen' | 'lezen' | 'schrijven'
type Werkplek = 'bouwen' | 'programmeren'

const RAIL = 84
const LINKS_MINI = 340
const veer = { type: 'spring', stiffness: 210, damping: 30, mass: 1 } as const

const NAMEN: Record<Variant, string> = t.werkplek.varianten

export default function Proto({ variant: v, les }: { variant: string; les: Les }) {
  const variant: Variant = v === 'b' || v === 'c' ? v : 'a'
  const staat = useLesStaat(les)
  const { voortgang, wijzig } = useVoortgang()
  const verdieping = voortgang.verdieping
  const [deel, setDeel] = useState<DeelId>('bouwen')
  const [werkplek, setWerkplek] = useState<Werkplek>('bouwen')

  // Variant B: de code woont in de werkplek Programmeren, niet in de rail.
  const delenInRail = variant === 'b' ? DELEN.filter((d) => d.id !== 'code') : DELEN
  const programmeren = variant === 'b' && werkplek === 'programmeren'
  const focus: Focus = programmeren ? 'schrijven'
    : deel === 'bouwen' ? 'bouwen'
    : deel === 'code' && staat.versie === 'eigen' && staat.eigen !== null ? 'schrijven'
    : 'lezen'

  // ── Maten: gemeten breedte → kolommen, geveerd ──────────────────────────────
  const romp = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(1200)
  useLayoutEffect(() => {
    const el = romp.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    setW(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  const railDoel = programmeren ? 0 : RAIL
  const lezenBreedte = Math.round(Math.min(540, Math.max(400, w * 0.37)))
  const standen = useMemo(() => ({
    bord: lezenBreedte,
    gelijk: Math.round((w - railDoel) / 2),
    code: Math.max(lezenBreedte, w - railDoel - LINKS_MINI),
  }), [w, railDoel, lezenBreedte])
  const automatisch = focus === 'bouwen' ? 0 : focus === 'lezen' ? standen.bord : standen.code

  // Variant C: zelf verslepen, tot het moment verandert.
  const [eigenStand, setEigenStand] = useState<number | null>(null)
  const [vorigeFocus, setVorigeFocus] = useState(focus)
  if (vorigeFocus !== focus) { setVorigeFocus(focus); setEigenStand(null) }
  const paneelDoel = variant === 'c' && eigenStand !== null && focus !== 'bouwen' ? eigenStand : automatisch

  const paneel = useMotionValue(paneelDoel)
  const rail = useMotionValue(railDoel)
  const sleept = useRef(false)
  useEffect(() => { if (!sleept.current) void animate(paneel, paneelDoel, veer) }, [paneel, paneelDoel])
  useEffect(() => { void animate(rail, railDoel, veer) }, [rail, railDoel])
  const kolommen = useTransform(() => `${rail.get()}px minmax(0, 1fr) ${Math.max(0, paneel.get())}px`)

  // Is de tafel smal genoeg voor de "mini"-weergave (kleine tafel + pinnen)?
  const tafelBreedte = w - railDoel - paneelDoel
  const mini = focus !== 'bouwen' && tafelBreedte < 470

  // ── Slepen (C) ─────────────────────────────────────────────────────────────
  const sleepStart = useRef({ x: 0, p: 0 })
  const begin = (e: React.PointerEvent) => {
    sleept.current = true
    sleepStart.current = { x: e.clientX, p: paneel.get() }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }
  const beweeg = (e: React.PointerEvent) => {
    if (!sleept.current) return
    const p = sleepStart.current.p - (e.clientX - sleepStart.current.x)
    paneel.set(Math.min(w - railDoel - 280, Math.max(340, p)))
  }
  const los = () => {
    if (!sleept.current) return
    sleept.current = false
    const p = paneel.get()
    const dichtst = Object.values(standen).reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a))
    setEigenStand(dichtst)
    void animate(paneel, dichtst, { type: 'spring', stiffness: 380, damping: 32 })
  }

  // ── Navigatie ─────────────────────────────────────────────────────────────
  const naarDeel = useCallback((d: DeelId) => setDeel(d), [])
  const volgende = volgendeLes(les.id)
  useEffect(() => {
    const op = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as HTMLElement).closest('input, select, textarea, .cm-editor')) return
      if (e.key === 'Escape') { if (programmeren) setWerkplek('bouwen'); else setDeel('bouwen') }
    }
    addEventListener('keydown', op)
    return () => removeEventListener('keydown', op)
  }, [programmeren])

  const aantal = les.bouwstappen.length
  const klaarGebouwd = staat.stap >= aantal
  const paneelInhoud = (() => {
    if (programmeren || deel === 'code') return <Codewerkplek staat={staat} verdieping={verdieping} />
    const verder = (label: string, d: DeelId) => <button className="knop-hoofd" onClick={() => naarDeel(d)}>{label} <span aria-hidden>→</span></button>
    switch (deel) {
      case 'missie': return <MissieDeel les={les} verdieping={verdieping} compact actie={verder(t.werkbank.volgende.missie!, 'onderdelen')} />
      case 'onderdelen': return <OnderdelenDeel les={les} begrepen={voortgang.begrepen} compact onKaart={(s) => ga({ naam: 'onderdelen', kaart: s })} actie={verder(t.werkbank.volgende.onderdelen!, 'bouwen')} />
      case 'snappen': return <SnappenDeel staat={staat} verdieping={verdieping} compact
        actie={variant === 'b'
          ? <button className="knop-hoofd" onClick={() => setWerkplek('programmeren')}>{t.werkplek.naarDeCode} <span aria-hidden>→</span></button>
          : verder(t.werkplek.naarDeCode, 'code')} />
      case 'verder': return <VerderDeel les={les} compact volgende={volgende} onVolgende={() => volgende && ga({ naam: 'proto', variant, id: volgende.id })} onOverzicht={() => ga({ naam: 'overzicht' })} />
      default: return null
    }
  })()
  const paneelSleutel = programmeren ? 'prog' : deel

  return (
    <MotionConfig reducedMotion="user">
      <div className={`pt pt--${variant} pt--${focus}`}>
        <header className="pt-kop">
          <button className="pt-terug" onClick={() => ga({ naam: 'overzicht' })}><span aria-hidden>←</span> {t.werkbank.lessen}</button>
          <div className="pt-titel">
            <span className="pt-nummer">{les.nummer}</span>
            <span className="pt-naam">{les.titel}</span>
          </div>
          {variant === 'b' && (
            <Segment waarde={werkplek} onKies={(x) => setWerkplek(x as Werkplek)}
              opties={[{ id: 'bouwen', label: t.werkplek.bouwen }, { id: 'programmeren', label: t.werkplek.programmeren }]} />
          )}
          <div className="pt-kop-rechts">
            <Wisselaar variant={variant} les={les} />
            {!(programmeren || deel === 'code') && <RunKnoppen code={staat.actieveCode} />}
            <button className={`pt-diepte${verdieping ? ' aan' : ''}`} aria-pressed={verdieping} onClick={() => wijzig((x) => ({ ...x, verdieping: !verdieping }))}>
              <span className="pt-schakel" aria-hidden /> {t.werkbank.verdieping}
            </button>
          </div>
        </header>

        <motion.div ref={romp} className="pt-romp" style={{ gridTemplateColumns: kolommen }}>
          <nav className="pt-rail" aria-label={t.werkbank.delenVanLes} inert={programmeren}>
            {delenInRail.map((d) => {
              const actief = !programmeren && d.id === deel
              return (
                <motion.button key={d.id} className={`pt-rail-knop${actief ? ' actief' : ''}`} onClick={() => naarDeel(d.id)} whileTap={{ scale: 0.94 }} aria-current={actief ? 'page' : undefined}>
                  {actief && <motion.span layoutId="pt-rail-actief" className="pt-rail-blok" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                  <DeelIcoon id={d.id} />
                  <span>{d.naam}</span>
                  {d.id === 'bouwen' && <span className={`pt-rail-badge${klaarGebouwd ? ' klaar' : ''}`}>{klaarGebouwd ? '✓' : `${staat.stap + 1}/${aantal}`}</span>}
                </motion.button>
              )
            })}
          </nav>

          <section className={`pt-links${mini ? ' pt-links--mini' : ''}`}>
            <motion.div className="pt-tafel" layout transition={veer}
              onClick={mini ? () => (programmeren ? setWerkplek('bouwen') : setDeel('bouwen')) : undefined}>
              <Suspense fallback={<div className="pt-laden">{t.bouwtafel.laden}</div>}>
                <Bouwtafel staat={staat} verdieping={verdieping} onGebouwd={() => wijzig((x) => (x.gebouwd.includes(les.id) ? x : { ...x, gebouwd: [...x.gebouwd, les.id] }))}
                  naKlaar={variant === 'b'
                    ? { label: t.werkplek.naarDeCode, actie: () => setWerkplek('programmeren') }
                    : { label: t.werkplek.naarDeCode, actie: () => setDeel('code') }} />
              </Suspense>
              <AnimatePresence>
                {mini && (
                  <motion.div className="pt-tafel-label" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.15 }}>
                    <span>{staat.versie === 'eigen' ? t.werkplek.tafelVolgtBoek : t.werkplek.tafel}</span>
                    <span className="pt-tafel-groot">{t.werkplek.vergroot}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
            <AnimatePresence>
              {mini && (
                <motion.div className="pt-pinnen-vak" layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }} transition={veer}>
                  <Pinnen les={les} />
                  <p className="pt-echt">
                    <span className="pt-echt-stip" aria-hidden />
                    {t.werkplek.echteEsp}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          <aside className="pt-paneel" aria-hidden={paneelDoel === 0} inert={paneelDoel === 0}>
            {variant === 'c' && focus !== 'bouwen' && (
              <div className="pt-greep" onPointerDown={begin} onPointerMove={beweeg} onPointerUp={los} onPointerCancel={los}
                role="separator" aria-orientation="vertical" aria-label={t.werkplek.versleep}>
                <motion.span className="pt-greep-lijn" whileHover={{ scaleY: 1.4 }} />
              </div>
            )}
            <div className="pt-paneel-binnen" style={{ minWidth: focus === 'lezen' ? standen.bord : undefined }}>
              {!(programmeren || deel === 'code') && (
                <button className="pt-sluit" onClick={() => setDeel('bouwen')} aria-label={t.werkbank.paneelSluiten}>
                  <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              )}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={paneelSleutel} className={`pt-paneel-inhoud${programmeren || deel === 'code' ? ' pt-paneel-inhoud--code' : ''}`}
                  initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}>
                  {paneelInhoud}
                </motion.div>
              </AnimatePresence>
            </div>
          </aside>
        </motion.div>

      </div>
    </MotionConfig>
  )
}

/** Wat er op je breadboard aan de pinnen van de ESP32 zit: handig als je zelf code schrijft. */
function Pinnen({ les }: { les: Les }) {
  const regels = useMemo(() => {
    const uit: { pin: string; wat: string }[] = []
    for (const n of analyseer(les).netten) {
      const io = n.bordPinnen.filter((p) => /^IO\d/.test(p))
      if (!io.length) continue
      const aan = n.aansluitingen.filter((a) => a.onderdeel.type !== 'draad').map((a) => {
        const o = a.onderdeel
        if (o.type === 'chip') return `${CHIP_NAAM[o.model]} · ${a.naam}`
        if (o.type === 'led') return t.werkplek.pinLed(a.naam)
        if (o.type === 'weerstand') return t.werkplek.weerstand
        if (o.type === 'knop') return t.werkplek.drukknop
        return o.type
      })
      for (const pin of io) uit.push({ pin, wat: [...new Set(aan)].join(', ') || '—' })
    }
    return uit.sort((a, b) => Number(a.pin.slice(2)) - Number(b.pin.slice(2)))
  }, [les])
  return (
    <div className="pt-pinnen">
      <h3>{t.werkplek.opJeBreadboard}</h3>
      <ul>
        {regels.map((r, i) => (
          <motion.li key={r.pin} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.05 }}>
            <code>{r.pin}</code><span>{r.wat}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

/** Zwevend knopje om tussen de prototypes te wisselen (alleen voor de vergelijking). */
function Wisselaar({ variant, les }: { variant: Variant; les: Les }) {
  return (
    <div className="pt-wisselaar" role="navigation" aria-label={t.werkplek.prototype}>
      <span className="pt-wisselaar-label">{t.werkplek.prototype}</span>
      {(['a', 'b', 'c'] as const).map((x) => (
        <button key={x} className={x === variant ? 'actief' : ''} onClick={() => ga({ naam: 'proto', variant: x, id: les.id }, true)} title={NAMEN[x]}>
          {x === variant && <motion.span layoutId="pt-wissel-blok" className="pt-wisselaar-blok" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
          <span>{x.toUpperCase()}</span>
        </button>
      ))}
    </div>
  )
}

export type { LesStaat }
