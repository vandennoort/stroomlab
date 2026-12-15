/**
 * De lespagina: alles van één les op één plek, in vier stappen (Missie, Onderdelen, Bouwen, Code).
 * De app kiest de verdeling: bouwen = tafel groot, lezen = tafel en paneel naast elkaar, zelf
 * schrijven = editor groot met een kleine tafel en je pinnen. Op een smal scherm (iPad staand) staat
 * het paneel onder de tafel. De overgangen lopen via veren (Motion), zodat alles echt meebeweegt.
 */
import { animate, AnimatePresence, motion, MotionConfig, useMotionValue, useTransform } from 'motion/react'
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useBordje } from '../bordje/bordje'
import { CHIP_NAAM } from '../hardware/chips'
import { MODULES } from '../hardware/modules'
import { volgendeLes } from '../lessen/overzicht'
import { analyseer } from '../model/netten'
import type { Les } from '../model/types'
import { ga } from '../route'
import { t } from '../taal'
import type { Voortgang } from '../voortgang'
import { KaartOverlay } from '../weergave/KaartOverlay'
import { geluidAan } from '../bouwtafel/geluid'
import { Icoon } from '../ui/Icoon'
import { Knop } from '../ui/Knop'
import { Tips } from '../ui/Tips'
import { Codewerkplek } from './Codewerkplek'
import { DELEN, isDeel, MissieDeel, OnderdelenDeel, type DeelId } from './delen'
import { Draad } from './Draad'
import { EspStatus } from './EspStatus'
import { useLesStaat } from './staat'
import './lespagina.css'

/** three.js laadt pas als de tafel nodig is. */
const Bouwtafel = lazy(() => import('../bouwtafel/Bouwtafel'))

type Focus = 'bouwen' | 'lezen' | 'schrijven'

const LINKS_MINI = 340
/** Smaller dan dit: de tafel boven, het paneel eronder en de stappen als balk onderaan. */
const SMAL = 900
/** Hoogte van de strook met de kleine tafel en je pinnen, als je op een smal scherm zelf schrijft. */
const STROOK = 210
const TABBALK = 57
const veer = { type: 'spring', stiffness: 210, damping: 30, mass: 1 } as const

export function Lespagina({ les, deel: deelUitRoute, voortgang, wijzig }: {
  les: Les
  deel: string | null
  voortgang: Voortgang
  wijzig(f: (v: Voortgang) => Voortgang): void
}) {
  const deel: DeelId = isDeel(deelUitRoute) ? deelUitRoute : 'missie'
  const verdieping = voortgang.verdieping
  const [kaart, setKaart] = useState<string | null>(null)
  const staat = useLesStaat(les, deel === 'code')

  useEffect(() => { geluidAan(voortgang.geluid) }, [voortgang.geluid])

  const focus: Focus = deel === 'bouwen' ? 'bouwen' : staat.schrijft ? 'schrijven' : 'lezen'

  // Onthoud waar je was: deze les, en dit deel als bekeken.
  useEffect(() => {
    wijzig((v) => {
      const al = v.delen[les.id] ?? []
      if (v.laatsteLes === les.id && al.includes(deel)) return v
      return { ...v, laatsteLes: les.id, delen: { ...v.delen, [les.id]: al.includes(deel) ? al : [...al, deel] } }
    })
  }, [les.id, deel, wijzig])

  // ── Maten: gemeten ruimte → kolommen (breed) of rijen (smal), geveerd ────────
  const romp = useRef<HTMLDivElement>(null)
  const [{ w, h }, setMaat] = useState(() => ({ w: innerWidth, h: innerHeight - 49 }))
  useLayoutEffect(() => {
    const el = romp.current
    if (!el) return
    const meet = () => setMaat((oud) => (oud.w === el.clientWidth && oud.h === el.clientHeight ? oud : { w: el.clientWidth, h: el.clientHeight }))
    const ro = new ResizeObserver(meet)
    ro.observe(el)
    meet()
    return () => ro.disconnect()
  }, [])

  const smal = w < SMAL
  const vrij = h - TABBALK
  const leesMaat = smal ? Math.round(vrij * 0.58) : Math.round(Math.min(540, Math.max(424, w * 0.37)))
  const schrijfMaat = smal ? vrij - (h > 700 ? STROOK : 0) : Math.max(leesMaat, w - LINKS_MINI)
  const paneelDoel = focus === 'bouwen' ? 0 : focus === 'lezen' ? leesMaat : schrijfMaat

  const paneel = useMotionValue(paneelDoel)
  const vorigeSmal = useRef(smal)
  useEffect(() => {
    // iPad gedraaid: breedte wordt hoogte, dus meteen goed zetten in plaats van erheen te veren.
    if (vorigeSmal.current !== smal) { vorigeSmal.current = smal; paneel.jump(paneelDoel); return }
    const loop = animate(paneel, paneelDoel, veer)
    return () => loop.stop()
  }, [paneel, paneelDoel, smal])
  const kolommen = useTransform(() => (smal ? 'minmax(0, 1fr)' : `minmax(0, 1fr) ${Math.max(0, paneel.get())}px`))
  const rijen = useTransform(() => (smal ? `minmax(0, 1fr) ${Math.max(0, paneel.get())}px auto` : 'minmax(0, 1fr)'))

  // Is er te weinig plek voor de hele tafel? Dan de kleine tafel met je pinnen ernaast of eronder.
  const mini = focus !== 'bouwen' && (smal ? focus === 'schrijven' : w - paneelDoel < 470)

  // ── Navigatie ─────────────────────────────────────────────────────────────
  const naarDeel = useCallback((d: DeelId) => ga({ naam: 'les', id: les.id, deel: d === 'missie' ? null : d }, true), [les.id])
  const volgende = volgendeLes(les.id)
  // Laptop: 1–4 springt naar een stap (de tafel gebruikt pijltjes, Enter, r, h en t).
  useEffect(() => {
    const op = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as HTMLElement).closest('input, select, textarea, .cm-editor')) return
      const d = DELEN[Number(e.key) - 1]
      if (d) naarDeel(d.id)
      if (e.key === 'Escape') naarDeel('bouwen')
    }
    addEventListener('keydown', op)
    return () => removeEventListener('keydown', op)
  }, [naarDeel])

  const wisselKlaar = (s: string) => wijzig((v) => {
    const al = v.klaargelegd[les.id] ?? []
    return { ...v, klaargelegd: { ...v.klaargelegd, [les.id]: al.includes(s) ? al.filter((x) => x !== s) : [...al, s] } }
  })

  const aantal = les.bouwstappen.length
  const gebouwd = voortgang.gebouwd.includes(les.id)
  const door = (label: string, d: DeelId) => <Knop soort="hoofd" onClick={() => naarDeel(d)}>{label}<Icoon naam="verder" /></Knop>
  const draad = <Draad deel={deel} gezien={voortgang.delen[les.id] ?? []} bouwStap={staat.stap} bouwTotaal={aantal} gebouwd={gebouwd} onKies={naarDeel} onder={smal} />
  const paneelInhoud = (() => {
    switch (deel) {
      case 'missie': return <MissieDeel les={les} verdieping={verdieping} actie={door(t.lespagina.watNodig, 'onderdelen')} />
      case 'onderdelen': return <OnderdelenDeel les={les} klaargelegd={voortgang.klaargelegd[les.id] ?? []} onWissel={wisselKlaar} onKaart={setKaart} actie={door(t.lespagina.beginBouwen, 'bouwen')} />
      case 'code': return <Codewerkplek staat={staat} verdieping={verdieping} />
      case 'bouwen': return null
    }
  })()

  return (
    <MotionConfig reducedMotion="user">
      <div className={`lp lp--${focus}${smal ? ' lp--smal' : ''}`}>
        <header className="lp-kop">
          <div className="lp-kop-links">
            <Knop icoon="terug" tip={t.lespagina.alleLessen} onClick={() => ga({ naam: 'overzicht' })} />
            <div className="lp-titel">
              <span className="lp-nummer">{les.nummer}</span>
              <span className="lp-naam">{les.titel}</span>
            </div>
          </div>
          {smal ? <span /> : draad}
          <div className="lp-kop-rechts">
            {deel !== 'code' && <><EspStatus code={staat.actieveCode} /><span className="streep" /></>}
            <Knop icoon="verdieping" aan={verdieping} tip={t.lespagina.verdieping} onClick={() => wijzig((x) => ({ ...x, verdieping: !verdieping }))} />
            <Knop icoon={voortgang.geluid ? 'geluid' : 'stil'} aria-pressed={voortgang.geluid} aria-label={t.lespagina.geluid}
              tip={voortgang.geluid ? t.lespagina.geluidUit : t.lespagina.geluidAan} onClick={() => wijzig((x) => ({ ...x, geluid: !x.geluid }))} />
            {volgende && (
              // Is deze les gebouwd, dan mag de volgende opvallen.
              <Knop className={gebouwd ? 'lp-volgende--klaar' : undefined} tip={t.lespagina.volgendeLes(volgende.nummer, volgende.titel)}
                aria-label={t.lespagina.volgendeLes(volgende.nummer, volgende.titel)} onClick={() => ga({ naam: 'les', id: volgende.id, deel: null })}>
                {gebouwd && <span className="lp-lang">{t.lespagina.les(volgende.nummer)}</span>}<Icoon naam="verder" />
              </Knop>
            )}
          </div>
        </header>

        <motion.div ref={romp} className="lp-romp" style={{ gridTemplateColumns: kolommen, gridTemplateRows: rijen }}>
          <section className={`lp-links${mini ? ' lp-links--mini' : ''}`}>
            <motion.div className="lp-tafel" layout transition={veer} onClick={mini ? () => naarDeel('bouwen') : undefined}>
              <Suspense fallback={<div className="lp-laden">{t.bouwtafel.laden}</div>}>
                <Bouwtafel staat={staat} verdieping={verdieping} mini={mini} bouwen={deel === 'bouwen'} voorbeeld={deel === 'missie' || deel === 'onderdelen'}
                  onGebouwd={() => wijzig((x) => (x.gebouwd.includes(les.id) ? x : { ...x, gebouwd: [...x.gebouwd, les.id] }))}
                  naKlaar={{ label: t.lespagina.naarDeCode, actie: () => naarDeel('code') }} />
              </Suspense>
              <AnimatePresence>
                {mini && (
                  <motion.div className="lp-tafel-label" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.15 }}>
                    <span>{focus === 'schrijven' && staat.modus === 'uit' ? t.werkplek.stroomUit : t.werkplek.tafel}</span>
                    <span className="lp-tafel-groot">{t.werkplek.vergroot}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
            <AnimatePresence>
              {mini && (
                <motion.div className="lp-pinnen-vak" layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }} transition={veer}>
                  <Pinnen les={les} />
                  <EchteEsp />
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          <aside className="lp-paneel" aria-hidden={paneelDoel === 0} inert={paneelDoel === 0}>
            {/* Tijdens het in- en uitschuiven houdt de inhoud zijn maat, zodat tekst niet herloopt. */}
            <div className="lp-paneel-binnen" style={focus === 'lezen' ? (smal ? { minHeight: leesMaat } : { minWidth: leesMaat }) : undefined}>
              {deel !== 'code' && (
                <Knop icoon="sluit" className="lp-sluit" tip={t.lespagina.paneelSluiten} toets="Esc" onClick={() => naarDeel('bouwen')} />
              )}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={deel} className="lp-paneel-inhoud"
                  initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}>
                  {paneelInhoud}
                </motion.div>
              </AnimatePresence>
            </div>
          </aside>
          {smal && draad}
        </motion.div>
        <Tips />
        <KaartOverlay sleutel={kaart} voortgang={voortgang} wijzig={wijzig} onSluit={() => setKaart(null)} />
      </div>
    </MotionConfig>
  )
}

/** Draait jouw code ook echt? Zegt alleen wat er nu met de ESP32 aan de hand is. */
function EchteEsp() {
  const { status } = useBordje()
  const draait = status === 'draait'
  return (
    <p className={`lp-echt${draait ? ' lp-echt--draait' : ''}`} role="status">
      <i aria-hidden />
      {status === 'niet-ondersteund' ? t.werkplek.chromeTip
        : draait ? t.werkplek.echteEsp.draait
        : status === 'los' || status === 'verbinden' ? t.werkplek.echteEsp.los : t.werkplek.echteEsp.verbonden}
    </p>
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
        if (o.type === 'rgb-led') return t.werkplek.pinRgb(a.naam)
        if (o.type === 'module') return t.werkplek.module(MODULES[o.model].naam, a.naam)
        return o.type
      })
      for (const pin of io) uit.push({ pin, wat: [...new Set(aan)].join(', ') || '—' })
    }
    return uit.sort((a, b) => Number(a.pin.slice(2)) - Number(b.pin.slice(2)))
  }, [les])
  return (
    <div className="lp-pinnen">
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
