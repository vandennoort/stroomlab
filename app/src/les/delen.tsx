/**
 * De stappen van een les, en de inhoud van de panelen naast de bouwtafel.
 *
 * Elke les heeft dezelfde vier stappen: Missie → Onderdelen → Bouwen → Code. Wat bij een stap hoort
 * is een weergave of een lade binnen die stap (de technische tekening bij Bouwen, "Hoe werkt het?"
 * bij Code), geen extra stap. Zie ontwerp/05-lespagina.md.
 */
import { BorderBeam } from 'border-beam'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { CHIP_NAAM } from '../hardware/chips'
import { formatOhm } from '../hardware/onderdelen'
import { KAARTEN } from '../kaarten'
import { pythonGetal } from '../model/speelknoppen'
import type { CodeAnnotatie, Les, Onderdeel } from '../model/types'
import { DRAAD_KLEUR } from '../weergave/kleuren'
import { t } from '../taal'
import { OnderdeelPlaatje, type Plaatje } from './OnderdeelPlaatje'
import type { LesStaat } from './staat'
import './les.css'

// ── De vier stappen ──────────────────────────────────────────────────────────────

export type DeelId = 'missie' | 'onderdelen' | 'bouwen' | 'code'

const DEEL_IDS: DeelId[] = ['missie', 'onderdelen', 'bouwen', 'code']

export const DELEN: { id: DeelId; naam: string; vraag: string }[] = DEEL_IDS.map((id) => ({ id, ...t.delen[id] }))

export function isDeel(x: string | null): x is DeelId {
  return !!x && DELEN.some((d) => d.id === x)
}

/** Klein icoon per deel, in dezelfde lijnstijl als de verzameling. */
export function DeelIcoon({ id }: { id: DeelId }) {
  const paden: Record<DeelId, string> = {
    missie: 'M5 21V4m0 0h11l-2 4 2 4H5',
    onderdelen: 'M4 7h16v12H4zM9 7V4h6v3M4 12h16',
    bouwen: 'M3 17h18M5 17V9h14v8M8 9V6M12 9V6M16 9V6',
    code: 'M9 7l-5 5 5 5M15 7l5 5-5 5',
  }
  return <svg viewBox="0 0 24 24" className="deel-icoon" aria-hidden><path d={paden[id]} /></svg>
}

function tekst(u: { simpel: string; verdieping?: string }, verdieping: boolean) {
  return (
    <>
      {u.simpel}
      {verdieping && u.verdieping && <span className="ld-verdieping">{u.verdieping}</span>}
    </>
  )
}

// ── Missie ────────────────────────────────────────────────────────────────────

export function MissieDeel({ les, verdieping, actie }: { les: Les; verdieping: boolean; actie?: ReactNode }) {
  return (
    <section className={`ld ld-missie`}>
      <p className="ld-boven">{t.missie.boven(t.hoofdstuk[les.hoofdstuk], les.nummer, les.duurMinuten)}</p>
      <h1 className="ld-titel">{les.titel}</h1>
      <p className="ld-lead">{tekst(les.missie, verdieping)}</p>
      <div className="ld-missie-raster">
        <div className="ld-blok">
          <h2 className="ld-kop">{t.missie.ditLeerJe}</h2>
          <ul className="ld-doelen">
            {les.leerdoelen.map((d) => <li key={d}>{d}</li>)}
          </ul>
        </div>
        <div className="ld-blok ld-blok--resultaat">
          <h2 className="ld-kop">{t.missie.aanHetEind}</h2>
          <p>{tekst(les.verwachting, verdieping)}</p>
        </div>
      </div>
      {actie && <div className="ld-actie">{actie}</div>}
    </section>
  )
}

// ── Onderdelen: wat leg je klaar? ───────────────────────────────────────────

interface KitRegel { sleutel: string; naam: string; plaatje: Plaatje; aantal: number; detail?: ReactNode; kaart?: string }

function plaatjeVan(o: Onderdeel): Plaatje {
  switch (o.type) {
    case 'led': return { soort: 'led', kleur: o.kleur }
    case 'weerstand': return { soort: 'weerstand', ohm: o.ohm }
    case 'draad': return { soort: 'draad', kleuren: [o.kleur] }
    case 'knop': return { soort: 'knop' }
    case 'chip': return { soort: 'chip', opdruk: CHIP_NAAM[o.model] }
  }
}

/** De boodschappenlijst van een les: alles wat je uit de doos pakt, met aantallen. */
export function kitVoor(les: Les): KitRegel[] {
  const regels: KitRegel[] = [
    { sleutel: 'esp32', naam: t.onderdelen.esp32, plaatje: { soort: 'esp32' }, aantal: 1 },
    { sleutel: 'breadboard', naam: t.onderdelen.breadboard, plaatje: { soort: 'breadboard' }, aantal: 1 },
    { sleutel: 'usb', naam: t.onderdelen.usb, plaatje: { soort: 'usb' }, aantal: 1 },
  ]
  const groep = new Map<string, { regel: KitRegel; delen: Onderdeel[] }>()
  for (const o of les.onderdelen) {
    const [sleutel, naam, kaart] =
      o.type === 'led' ? [`led-${o.kleur}`, t.onderdelen.led(t.kleur[o.kleur]), 'led']
      : o.type === 'weerstand' ? [`r-${o.ohm}`, t.onderdelen.weerstand(formatOhm(o.ohm)), 'weerstand']
      : o.type === 'draad' ? ['draad', t.onderdelen.draden, undefined]
      : o.type === 'knop' ? ['knop', t.onderdelen.knop, undefined]
      : [`chip-${o.model}`, t.onderdelen.chip(CHIP_NAAM[o.model]), o.model]
    const g = groep.get(sleutel) ?? { regel: { sleutel, naam, plaatje: plaatjeVan(o), aantal: 0, kaart: kaart && KAARTEN[kaart] ? kaart : undefined }, delen: [] }
    g.regel.aantal++
    g.delen.push(o)
    groep.set(sleutel, g)
  }
  for (const { regel, delen } of groep.values()) {
    if (regel.sleutel === 'draad') {
      const kleuren = delen.map((d) => (d.type === 'draad' ? d.kleur : 'zwart'))
      regel.plaatje = { soort: 'draad', kleuren }
      regel.detail = (
        <span className="ld-draadkleuren">
          {kleuren.map((k, i) => <i key={i} style={{ background: DRAAD_KLEUR[k] }} title={t.kleur[k]} />)}
        </span>
      )
    }
    regels.push(regel)
  }
  return regels
}

const veerkracht = { type: 'spring', stiffness: 480, damping: 18 } as const

/** Eén regel van de lijst. Aanvinken: het vinkje tekent zich, het plaatje veert en er loopt één keer licht omheen. */
function KitKnop({ regel, klaar, onWissel }: { regel: KitRegel; klaar: boolean; onWissel(): void }) {
  const [glans, setGlans] = useState(false)
  useEffect(() => {
    if (!glans) return
    const timer = setTimeout(() => setGlans(false), 1500)
    return () => clearTimeout(timer)
  }, [glans])
  return (
    <BorderBeam size="md" theme="auto" colorVariant="forest" duration={1.5} active={glans && klaar} borderRadius={14}>
      <motion.button className={`ld-kit-regel${klaar ? ' is-klaar' : ''}`} aria-pressed={klaar} whileTap={{ scale: 0.98 }}
        onClick={() => { setGlans(!klaar); onWissel() }}>
        <motion.span className="ld-kit-beeld" initial={false} animate={klaar ? { scale: [1, 1.22, 1], rotate: [0, -7, 0] } : { scale: 1, rotate: 0 }} transition={{ duration: 0.45, ease: 'easeOut' }}>
          <OnderdeelPlaatje plaatje={regel.plaatje} />
        </motion.span>
        <span className="ld-kit-aantal">{regel.aantal}×</span>
        <span className="ld-kit-naam">{regel.naam}{regel.detail}</span>
        <span className="ld-vink" aria-hidden>
          <AnimatePresence initial={false}>
            {klaar && (
              <motion.span className="ld-vink-vol" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={veerkracht}>
                <svg viewBox="0 0 24 24"><motion.path d="M5.5 12.5l4.2 4.2 8.8-9.4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.28, delay: 0.1 }} /></svg>
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </motion.button>
    </BorderBeam>
  )
}

export function OnderdelenDeel({ les, begrepen, onKaart, actie }: {
  les: Les; begrepen: string[]; onKaart(sleutel: string): void; actie?: ReactNode
}) {
  const kit = useMemo(() => kitVoor(les), [les])
  const [klaar, setKlaar] = useState<Set<string>>(() => new Set())
  const wissel = (s: string) => setKlaar((oud) => {
    const nieuw = new Set(oud)
    if (nieuw.has(s)) nieuw.delete(s)
    else nieuw.add(s)
    return nieuw
  })
  const metKaart = [...new Map(kit.flatMap((k) => (k.kaart ? [[k.kaart, k.plaatje] as const] : []))).entries()]
  const alles = klaar.size === kit.length
  return (
    <MotionConfig reducedMotion="user">
      <section className={`ld ld-onderdelen`}>
        <p className="ld-boven">{t.onderdelen.boven}</p>
        <h1 className="ld-titel">{t.onderdelen.titel}</h1>
        <p className="ld-lead">{t.onderdelen.lead}</p>
        <div className="ld-onderdelen-raster">
          <div className="ld-kit-vak">
            <ul className="ld-kit">
              {kit.map((k) => <li key={k.sleutel}><KitKnop regel={k} klaar={klaar.has(k.sleutel)} onWissel={() => wissel(k.sleutel)} /></li>)}
            </ul>
            <BorderBeam size="md" theme="auto" duration={3.6} strength={0.9} active={alles} borderRadius={14}>
              <div className={`ld-teller${alles ? ' is-alles' : ''}`}>
                <p aria-live="polite">{alles ? t.onderdelen.allesKlaar : t.onderdelen.klaar(klaar.size, kit.length)}</p>
                <span className="ld-teller-baan" aria-hidden>
                  <motion.span initial={false} animate={{ scaleX: klaar.size / kit.length }} transition={{ type: 'spring', stiffness: 220, damping: 24 }} />
                </span>
              </div>
            </BorderBeam>
          </div>
          {metKaart.length > 0 && (
            <div className="ld-blok">
              <h2 className="ld-kop">{t.onderdelen.kenJeZe}</h2>
              <ul className="ld-kaartjes">
                {metKaart.map(([s, plaatje]) => {
                  const k = KAARTEN[s]
                  return (
                    <li key={s}>
                      <motion.button className="ld-kaartje" aria-haspopup="dialog" onClick={() => onKaart(s)} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                        <OnderdeelPlaatje plaatje={plaatje} groot />
                        <span className="ld-kaartje-tekst">
                          <strong>{k.naam}{begrepen.includes(s) && <span className="ld-badge">{t.onderdelen.begrepen}</span>}</strong>
                          <span>{k.beeldspraak}</span>
                          <span className="ld-kaartje-open">{t.onderdelen.meerOver(k.naam)}</span>
                        </span>
                      </motion.button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>
        {actie && <div className="ld-actie">{actie}</div>}
      </section>
    </MotionConfig>
  )
}

// ── Code ──────────────────────────────────────────────────────────────────────

const SLEUTELWOORDEN = /^(import|from|as|while|for|in|if|elif|else|def|return|True|False|None|and|or|not|range|print)$/

/** Kleurt een regel Python: commentaar, tekst, getallen en sleutelwoorden. */
function Regel({ bron, speelbaar }: { bron: string; speelbaar?: string }) {
  const delen: ReactNode[] = []
  const re = /(#.*$)|("[^"]*"|'[^']*')|(\b\d+(?:\.\d+)?\b|\b0b[01]+\b)|([A-Za-z_]\w*)|(\s+|.)/g
  let m: RegExpExecArray | null
  let i = 0
  let speelGedaan = false
  while ((m = re.exec(bron))) {
    const [stuk, com, str, getal, woord] = m
    if (com) delen.push(<span key={i++} className="py-com">{stuk}</span>)
    else if (str) delen.push(<span key={i++} className="py-str">{stuk}</span>)
    else if (getal) {
      const speel = !speelGedaan && speelbaar === stuk
      if (speel) speelGedaan = true
      delen.push(<span key={i++} className={speel ? 'py-getal py-speel' : 'py-getal'}>{stuk}</span>)
    } else if (woord && SLEUTELWOORDEN.test(woord)) delen.push(<span key={i++} className="py-sw">{stuk}</span>)
    else delen.push(stuk)
  }
  return <>{delen.length ? delen : ' '}</>
}

/** Het idee achter de code in gewone taal. Tik op een stap en de regels lichten op in de code. */
export function CodeIdeeBlok({ les, verdieping, gekozen, onKies }: {
  les: Les; verdieping: boolean; gekozen: number | null; onKies(i: number | null): void
}) {
  const idee = les.code.idee
  if (!idee) return null
  return (
    <div className="ld-blok ld-idee">
      <h2 className="ld-kop">{t.code.eerstHetIdee}</h2>
      <p className="ld-idee-kort">{tekst(idee.kort, verdieping)}</p>
      <ol className="ld-idee-stappen">
        {idee.stappen.map((st, i) => (
          <li key={st.titel}>
            <button className={gekozen === i ? 'is-gekozen' : ''} aria-pressed={gekozen === i} onClick={() => onKies(gekozen === i ? null : i)}>
              <span className="ld-idee-nr" aria-hidden>{i + 1}</span>
              <span className="ld-idee-tekst">
                <strong>{st.titel}</strong>
                <span>{tekst(st, verdieping)}</span>
                <small>{gekozen === i ? t.code.lichtOp : t.code.toonInCode(st.regels[0], st.regels.length > 1 ? st.regels[st.regels.length - 1] : undefined)}</small>
              </span>
            </button>
          </li>
        ))}
      </ol>
      {idee.vragen?.map((v) => (
        <details key={v.vraag} className="ld-idee-vraag">
          <summary>{v.vraag}</summary>
          <p>{tekst(v, verdieping)}</p>
        </details>
      ))}
    </div>
  )
}

export function CodeBeeld({ staat, verdieping, markeer }: { staat: LesStaat; verdieping: boolean; markeer?: number[] }) {
  const { les } = staat
  const regels = les.code.bron.replace(/\n$/, '').split('\n')
  const annotatieVan = (n: number) => les.code.annotaties.find((a) => a.regels.includes(n))
  const [gekozen, setGekozen] = useState<CodeAnnotatie | null>(null)
  const knoppen = les.code.speelknoppen ?? []

  // Wat bij de gekozen regel hoort, licht op in schema en 3D.
  const { zetUitgelicht } = staat
  useEffect(() => {
    const k = gekozen?.koppeling ?? []
    zetUitgelicht(k.length ? { pinnen: k.filter((x) => x !== 'stroompad'), stroompad: k.includes('stroompad') } : null)
  }, [gekozen, zetUitgelicht])
  useEffect(() => () => zetUitgelicht(null), [zetUitgelicht])

  const kies = (a: CodeAnnotatie | undefined) => setGekozen((oud) => (a && oud !== a ? a : null))

  // Een stap uit "Eerst het idee" gekozen: scroll naar die regels.
  const doek = useRef<HTMLOListElement>(null)
  useEffect(() => {
    if (!markeer?.length) return
    const el = doek.current?.querySelector(`[data-regel="${markeer[0]}"]`)
    // Alleen de dichtstbijzijnde scrollbare ouder verschuiven, niet de hele pagina of het paneel eromheen.
    let doos = el?.parentElement ?? null
    while (doos && !(/(auto|scroll)/.test(getComputedStyle(doos).overflowY) && doos.scrollHeight > doos.clientHeight)) doos = doos.parentElement
    if (el instanceof HTMLElement && doos) {
      const doel = el.getBoundingClientRect().top - doos.getBoundingClientRect().top + doos.scrollTop - doos.clientHeight / 2 + el.offsetHeight / 2
      doos.scrollTo({ top: doel, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }
  }, [markeer])

  return (
    <div className="ld-code">
      <div className="ld-code-kop">
        <span className="ld-bestand">{les.code.bestand}</span>
        <span className="ld-code-tip">{t.code.tikVoorUitleg}</span>
      </div>
      <ol className="ld-regels" ref={doek}>
        {regels.map((r, i) => {
          const n = i + 1
          const a = annotatieVan(n)
          const actief = !!gekozen && gekozen.regels.includes(n)
          const laatsteVanGekozen = actief && n === Math.max(...gekozen.regels)
          const knopIndex = knoppen.findIndex((k) => k.regel === n)
          return (
            <Fragment key={n}>
              <li data-regel={n} className={`ld-regel${a ? ' heeft-uitleg' : ''}${actief ? ' is-actief' : ''}${markeer?.includes(n) ? ' is-idee' : ''}`}>
                <button disabled={!a} onClick={() => kies(a)} aria-expanded={a ? actief : undefined}>
                  <span className="ld-regelnr" aria-hidden>{n}</span>
                  <code><Regel bron={r} speelbaar={knopIndex >= 0 ? pythonGetal(staat.waarden[knopIndex]) : undefined} /></code>
                </button>
              </li>
              {laatsteVanGekozen && (
                <li className="ld-uitleg" aria-live="polite">
                  <p>{tekst(gekozen, verdieping)}</p>
                  {gekozen.koppeling?.length ? (
                    <p className="ld-uitleg-koppeling">
                      {t.code.lichtOpLijst(gekozen.koppeling.map((k) => (k === 'stroompad' ? t.code.stroomkring : k.slice(6))).join(', '))}
                    </p>
                  ) : null}
                </li>
              )}
            </Fragment>
          )
        })}
      </ol>
    </div>
  )
}
