/**
 * De stappen van een les, en de inhoud van de panelen naast de bouwtafel.
 *
 * Elke les heeft dezelfde vier stappen: Missie → Onderdelen → Bouwen → Code. Wat bij een stap hoort
 * is een weergave of een lade binnen die stap (de technische tekening bij Bouwen, "Hoe werkt het?"
 * bij Code), geen extra stap. Zie ontwerp/05-lespagina.md.
 */
import { AnimatePresence, motion } from 'motion/react'
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { MODULES } from '../hardware/modules'
import { CHIP_NAAM } from '../hardware/chips'
import { formatOhm, gebruiktBreadboard } from '../hardware/onderdelen'
import { KAARTEN } from '../kaarten'
import { pythonGetal } from '../model/speelknoppen'
import type { CodeAnnotatie, Les, Onderdeel } from '../model/types'
import { DRAAD_KLEUR } from '../weergave/kleuren'
import { t } from '../taal'
import { Icoon } from '../ui/Icoon'
import { Knop } from '../ui/Knop'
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

function tekst(u: { simpel: string; verdieping?: string }, verdieping: boolean) {
  return (
    <>
      {u.simpel}
      {verdieping && u.verdieping && <span className="ld-verdieping">{u.verdieping}</span>}
    </>
  )
}

// ── Het paneel: een vaste kop en voet, alleen het midden scrolt ─────────────────

export function Paneel({ kop, voet, className, children }: { kop: ReactNode; voet?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={`paneel${className ? ` ${className}` : ''}`}>
      <header className="paneel-kop">{kop}</header>
      <div className="paneel-rol ld">{children}</div>
      {voet && <footer className="paneel-voet">{voet}</footer>}
    </section>
  )
}

// ── Missie ────────────────────────────────────────────────────────────────────

export function MissieDeel({ les, verdieping, actie }: { les: Les; verdieping: boolean; actie?: ReactNode }) {
  return (
    <Paneel voet={actie} kop={<p>{t.missie.boven(t.hoofdstuk[les.hoofdstuk], les.duurMinuten)}</p>}>
      <div>
        <h1 className="ld-titel">{les.titel}</h1>
        <p className="ld-lead">{tekst(les.missie, verdieping)}</p>
      </div>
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
    </Paneel>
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
    case 'rgb-led': return { soort: 'kit', sleutel: 'rgb-led' }
    case 'cijfer': return { soort: 'kit', sleutel: '7-segment' }
    case 'module': return { soort: 'kit', sleutel: MODULES[o.model].kit }
    case 'transistor': return { soort: 'kit', sleutel: 'transistor' }
    case 'zoemer': return { soort: 'kit', sleutel: 'buzzer' }
    case 'sensor': return { soort: 'kit', sleutel: o.model }
  }
}

/** De boodschappenlijst van een les: alles wat je uit de doos pakt, met aantallen. */
export function kitVoor(les: Les): KitRegel[] {
  // Hangt alles met draden direct aan de ESP32 (een LCD, een ledstrip), dan blijft het breadboard in de doos.
  const metBreadboard = gebruiktBreadboard(les)
  const regels: KitRegel[] = [
    { sleutel: 'esp32', naam: t.onderdelen.esp32, plaatje: { soort: 'esp32' }, aantal: 1, kaart: 'esp32' },
    ...(metBreadboard ? [{ sleutel: 'breadboard', naam: t.onderdelen.breadboard, plaatje: { soort: 'breadboard' } as Plaatje, aantal: 1, kaart: 'breadboard' }] : []),
    { sleutel: 'usb', naam: t.onderdelen.usb, plaatje: { soort: 'usb' }, aantal: 1 },
  ]
  const groep = new Map<string, { regel: KitRegel; delen: Onderdeel[] }>()
  for (const o of les.onderdelen) {
    const [sleutel, naam, kaart] =
      o.type === 'led' ? [`led-${o.kleur}`, t.onderdelen.led(t.kleur[o.kleur]), 'led']
      : o.type === 'weerstand' ? [`r-${o.ohm}`, t.onderdelen.weerstand(formatOhm(o.ohm)), 'weerstand']
      : o.type === 'draad' ? ['draad', t.onderdelen.draden, 'draad']
      : o.type === 'knop' ? ['knop', t.onderdelen.knop, 'knop']
      : o.type === 'rgb-led' ? ['rgb-led', t.onderdelen.rgbLed, 'rgb-led']
      : o.type === 'cijfer' ? ['7-segment', t.onderdelen.cijfer, '7-segment']
      : o.type === 'module' ? [`module-${o.model}`, t.onderdelen.module[o.model], MODULES[o.model].kit]
      : o.type === 'transistor' ? ['transistor', t.onderdelen.transistor, 'transistor']
      : o.type === 'zoemer' ? [`zoemer-${o.soort}`, t.onderdelen.zoemer[o.soort], 'buzzer']
      : o.type === 'sensor' ? [`sensor-${o.model}`, t.onderdelen.sensor[o.model], o.model]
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
      const perKleur = new Map<(typeof kleuren)[number], number>()
      for (const k of kleuren) perKleur.set(k, (perKleur.get(k) ?? 0) + 1)
      regel.detail = (
        <span className="kit-kleuren">
          {[...perKleur].map(([k, n]) => <span key={k}><i style={{ background: DRAAD_KLEUR[k] }} aria-hidden />{t.onderdelen.aantalKleur(n, t.kleur[k])}</span>)}
        </span>
      )
    }
    regels.push(regel)
  }
  return regels
}

const veerkracht = { type: 'spring', stiffness: 480, damping: 18 } as const

/** Eén regel van de lijst. Aanvinken: het vinkje tekent zich en het plaatje veert. */
function KitKnop({ regel, klaar, onWissel }: { regel: KitRegel; klaar: boolean; onWissel(): void }) {
  return (
    <button type="button" className="kit-knop" aria-pressed={klaar} onClick={onWissel}>
      <span className="ld-vink" aria-hidden>
        <AnimatePresence initial={false}>
          {klaar && (
            <motion.span className="ld-vink-vol" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={veerkracht}>
              <svg viewBox="0 0 24 24"><motion.path d="M5.5 12.5l4.2 4.2 8.8-9.4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.28, delay: 0.1 }} /></svg>
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <motion.span className="kit-beeld" initial={false} animate={klaar ? { scale: [1, 1.22, 1], rotate: [0, -7, 0] } : { scale: 1, rotate: 0 }} transition={{ duration: 0.45, ease: 'easeOut' }}>
        <OnderdeelPlaatje plaatje={regel.plaatje} />
      </motion.span>
      <span className="kit-aantal">{regel.aantal}×</span>
      <span className="kit-naam">{regel.naam}{regel.detail}</span>
    </button>
  )
}

export function OnderdelenDeel({ les, klaargelegd, onWissel, onKaart, actie }: {
  les: Les
  /** Sleutels van wat al klaarligt. Bewaard bij je voortgang. */
  klaargelegd: string[]
  onWissel(sleutel: string): void
  onKaart(sleutel: string): void
  actie?: ReactNode
}) {
  const kit = useMemo(() => kitVoor(les), [les])
  const aantal = kit.filter((k) => klaargelegd.includes(k.sleutel)).length
  const alles = aantal === kit.length
  const voet = (
    <>
      <span className="kit-baan" aria-hidden><i style={{ scale: `${aantal / kit.length} 1` }} /></span>
      <p className={`kit-teller${alles ? ' is-alles' : ''}`} aria-live="polite">
        {alles && <Icoon naam="vink" />}{alles ? t.onderdelen.allesKlaar : t.onderdelen.klaar(aantal, kit.length)}
      </p>
      {actie}
    </>
  )
  return (
    <Paneel voet={voet} kop={<h1>{t.onderdelen.titel}</h1>}>
      <p className="ld-lead">{t.onderdelen.lead}</p>
      <ul className="kit">
        {kit.map((k) => {
          const klaar = klaargelegd.includes(k.sleutel)
          return (
            <li key={k.sleutel} className={klaar ? 'is-klaar' : undefined}>
              <KitKnop regel={k} klaar={klaar} onWissel={() => onWissel(k.sleutel)} />
              {k.kaart && <Knop icoon="info" tip={t.onderdelen.meerOver(KAARTEN[k.kaart].naam)} aria-haspopup="dialog" onClick={() => onKaart(k.kaart!)} />}
            </li>
          )
        })}
      </ul>
    </Paneel>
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

/** Wat je ziet in "Hoe werkt het?": het idee, één van de stappen, of de vragen. */
export type IdeeKeuze = 'idee' | 'vragen' | `${number}`

/** Het idee achter de code in gewone taal, één stap tegelijk. Bij een stap lichten de regels op in de code. */
export function CodeIdee({ les, verdieping, keuze }: { les: Les; verdieping: boolean; keuze: IdeeKeuze }) {
  const idee = les.code.idee
  if (!idee) return null
  if (keuze === 'idee') return <p>{tekst(idee.kort, verdieping)}</p>
  if (keuze === 'vragen') {
    return (
      <>
        {idee.vragen?.map((v, i) => (
          <details key={v.vraag} name="idee-vraag" className="uitklap" open={i === 0}>
            <summary>{v.vraag}<Icoon naam="verder" /></summary>
            <p>{tekst(v, verdieping)}</p>
          </details>
        ))}
      </>
    )
  }
  const st = idee.stappen[Number(keuze)]
  return (
    <>
      <h3>{st.titel}<span>{t.code.regels(st.regels[0], st.regels.at(-1)!)}</span></h3>
      <p>{tekst(st, verdieping)}</p>
    </>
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
        {knoppen.some((k, i) => staat.waarden[i] !== k.waarde)
          ? <Knop icoon="opnieuw" onClick={staat.herstelWaarden}>{t.code.zoalsInBoek}</Knop>
          : <span className="ld-code-tip">{t.code.tikVoorUitleg}</span>}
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
