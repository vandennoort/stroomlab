/**
 * De delen van een les, zoals de Werkbank ze toont.
 * Elk deel kan ruim (een eigen scherm) of compact (een paneel naast de bouwtafel).
 */
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { CHIP_NAAM } from '../hardware/chips'
import { BordjeBlok } from './BordjeBlok'
import { CodeEditor } from './CodeEditor'
import { useBordje } from '../bordje/bordje'
import { foutRegel, gewijzigdeRegels } from '../model/eigenCode'
import { formatOhm } from '../hardware/onderdelen'
import { KAARTEN } from '../kaarten'
import { analyseer } from '../model/netten'
import { maakSchema } from '../model/schema'
import { pythonGetal } from '../model/speelknoppen'
import { toestandVoor } from '../model/simulatie'
import type { CodeAnnotatie, Les, Onderdeel } from '../model/types'
import { DRAAD_KLEUR } from '../weergave/kleuren'
import type { Markering } from '../weergave/BreadboardSvg'
import { SchemaSvg } from '../weergave/SchemaSvg'
import { SchemaUitleg } from '../weergave/Controleweergave'
import type { LesStaat } from './staat'
import './les.css'

// ── De zes delen ──────────────────────────────────────────────────────────────

export type DeelId = 'missie' | 'onderdelen' | 'bouwen' | 'snappen' | 'code' | 'verder'

export const DELEN: { id: DeelId; naam: string; vraag: string }[] = [
  { id: 'missie', naam: 'Missie', vraag: 'Wat ga je maken?' },
  { id: 'onderdelen', naam: 'Onderdelen', vraag: 'Wat heb je nodig?' },
  { id: 'bouwen', naam: 'Bouwen', vraag: 'Stap voor stap op je breadboard' },
  { id: 'snappen', naam: 'Snappen', vraag: 'Hoe loopt de stroom?' },
  { id: 'code', naam: 'Code', vraag: 'De code voor de ESP32' },
  { id: 'verder', naam: 'Verder', vraag: 'Zelf uitproberen' },
]

export function isDeel(x: string | null): x is DeelId {
  return !!x && DELEN.some((d) => d.id === x)
}

/** Klein icoon per deel, in dezelfde lijnstijl als de verzameling. */
export function DeelIcoon({ id }: { id: DeelId }) {
  const paden: Record<DeelId, string> = {
    missie: 'M5 21V4m0 0h11l-2 4 2 4H5',
    onderdelen: 'M4 7h16v12H4zM9 7V4h6v3M4 12h16',
    bouwen: 'M3 17h18M5 17V9h14v8M8 9V6M12 9V6M16 9V6',
    snappen: 'M3 12h4l2-5 4 10 2-5h6',
    code: 'M9 7l-5 5 5 5M15 7l5 5-5 5',
    verder: 'M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z',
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

const HOOFDSTUK_NAAM: Record<Les['hoofdstuk'], string> = {
  licht: 'Licht en beeld', geluid: 'Geluid', beweging: 'Beweging', sensoren: 'Sensoren', projecten: 'Projecten',
}

export function MissieDeel({ les, verdieping, compact, actie }: { les: Les; verdieping: boolean; compact?: boolean; actie?: ReactNode }) {
  return (
    <section className={`ld ld-missie${compact ? ' ld--compact' : ''}`}>
      <p className="ld-boven">{HOOFDSTUK_NAAM[les.hoofdstuk]} · les {les.nummer} · ± {les.duurMinuten} minuten</p>
      <h1 className="ld-titel">{les.titel}</h1>
      <p className="ld-lead">{tekst(les.missie, verdieping)}</p>
      <div className="ld-missie-raster">
        <div className="ld-blok">
          <h2 className="ld-kop">Dit leer je</h2>
          <ul className="ld-doelen">
            {les.leerdoelen.map((d) => <li key={d}>{d}</li>)}
          </ul>
        </div>
        <div className="ld-blok ld-blok--resultaat">
          <h2 className="ld-kop">Aan het eind</h2>
          <p>{tekst(les.verwachting, verdieping)}</p>
        </div>
      </div>
      {actie && <div className="ld-actie">{actie}</div>}
    </section>
  )
}

// ── Onderdelen: wat leg je klaar? ───────────────────────────────────────────

interface KitRegel { sleutel: string; naam: string; aantal: number; detail?: ReactNode; kaart?: string }

/** De boodschappenlijst van een les: alles wat je uit de doos pakt, met aantallen. */
export function kitVoor(les: Les): KitRegel[] {
  const regels: KitRegel[] = [
    { sleutel: 'esp32', naam: 'ESP32 op het uitbreidingsbord', aantal: 1 },
    { sleutel: 'breadboard', naam: 'Breadboard', aantal: 1 },
    { sleutel: 'usb', naam: 'USB-kabel', aantal: 1 },
  ]
  const groep = new Map<string, { regel: KitRegel; delen: Onderdeel[] }>()
  for (const o of les.onderdelen) {
    const [sleutel, naam, kaart] =
      o.type === 'led' ? [`led-${o.kleur}`, `LED, ${o.kleur}`, 'led']
      : o.type === 'weerstand' ? [`r-${o.ohm}`, `Weerstand ${formatOhm(o.ohm)}`, 'weerstand']
      : o.type === 'draad' ? ['draad', 'Verbindingsdraden', undefined]
      : o.type === 'knop' ? ['knop', 'Drukknop', undefined]
      : [`chip-${o.model}`, `Chip ${CHIP_NAAM[o.model]}`, o.model]
    const g = groep.get(sleutel) ?? { regel: { sleutel, naam, aantal: 0, kaart: kaart && KAARTEN[kaart] ? kaart : undefined }, delen: [] }
    g.regel.aantal++
    g.delen.push(o)
    groep.set(sleutel, g)
  }
  for (const { regel, delen } of groep.values()) {
    if (regel.sleutel === 'draad') {
      const kleuren = delen.map((d) => (d.type === 'draad' ? d.kleur : 'zwart'))
      regel.detail = (
        <span className="ld-draadkleuren">
          {kleuren.map((k, i) => <i key={i} style={{ background: DRAAD_KLEUR[k] }} title={k} />)}
        </span>
      )
    }
    regels.push(regel)
  }
  return regels
}

export function OnderdelenDeel({ les, begrepen, compact, onKaart, actie }: {
  les: Les; begrepen: string[]; compact?: boolean; onKaart(sleutel: string): void; actie?: ReactNode
}) {
  const kit = useMemo(() => kitVoor(les), [les])
  const [klaar, setKlaar] = useState<Set<string>>(() => new Set())
  const wissel = (s: string) => setKlaar((oud) => {
    const nieuw = new Set(oud)
    if (nieuw.has(s)) nieuw.delete(s)
    else nieuw.add(s)
    return nieuw
  })
  const kaarten = [...new Set(kit.flatMap((k) => (k.kaart ? [k.kaart] : [])))]
  return (
    <section className={`ld ld-onderdelen${compact ? ' ld--compact' : ''}`}>
      <p className="ld-boven">Onderdelen</p>
      <h1 className="ld-titel">Leg alles klaar</h1>
      <p className="ld-lead">Pak deze dingen uit de doos en leg ze naast het breadboard. Tik aan wat je hebt.</p>
      <div className="ld-onderdelen-raster">
        <ul className="ld-kit">
          {kit.map((k) => (
            <li key={k.sleutel}>
              <button className={`ld-kit-regel${klaar.has(k.sleutel) ? ' is-klaar' : ''}`} aria-pressed={klaar.has(k.sleutel)} onClick={() => wissel(k.sleutel)}>
                <span className="ld-vink" aria-hidden>{klaar.has(k.sleutel) ? '✓' : ''}</span>
                <span className="ld-kit-aantal">{k.aantal}×</span>
                <span className="ld-kit-naam">{k.naam}{k.detail}</span>
              </button>
            </li>
          ))}
        </ul>
        {kaarten.length > 0 && (
          <div className="ld-blok">
            <h2 className="ld-kop">Ken je ze al?</h2>
            <ul className="ld-kaartjes">
              {kaarten.map((s) => {
                const k = KAARTEN[s]
                return (
                  <li key={s}>
                    <button className="ld-kaartje" onClick={() => onKaart(s)}>
                      <strong>{k.naam}{begrepen.includes(s) && <span className="ld-badge">Begrepen</span>}</strong>
                      <span>{k.beeldspraak}</span>
                      <span className="ld-kaartje-open">Kaart openen →</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>
      <p className="ld-klaar-teller" aria-live="polite">{klaar.size === kit.length ? 'Alles ligt klaar. Je kunt gaan bouwen.' : `${klaar.size} van ${kit.length} klaar`}</p>
      {actie && <div className="ld-actie">{actie}</div>}
    </section>
  )
}

// ── Snappen: het levend schema ───────────────────────────────────────────────

const GEEN: Markering = { netten: new Set(), onderdeel: null }

export function StroomKeuze({ staat }: { staat: LesStaat }) {
  return (
    <div className="segment ld-stroomkeuze" role="radiogroup" aria-label="Stroom">
      {(['uit', 'aan', 'code'] as const).map((m) => (
        <button key={m} role="radio" aria-checked={staat.modus === m} className={staat.modus === m ? 'actief' : ''} onClick={() => staat.zetModus(m)}>
          {m === 'uit' ? 'Uit' : m === 'aan' ? 'Aan' : 'Zoals de code'}
        </button>
      ))}
    </div>
  )
}

/** Het schema van de hele les, met de gedeelde stroom, knoppen en wat de code uitlicht. */
export function SchemaBeeld({ staat, verdieping, uitleg = true }: { staat: LesStaat; verdieping: boolean; uitleg?: boolean }) {
  const { les } = staat
  const structuur = useMemo(() => analyseer(les), [les])
  const schema = useMemo(() => maakSchema(structuur), [structuur])
  const toestand = useMemo(() => toestandVoor(les, staat.modus, staat.tik, staat.ingedrukt), [les, staat.modus, staat.tik, staat.ingedrukt])
  const actueel = useMemo(() => analyseer(les, toestand), [les, toestand])
  const [hover, setHover] = useState<Markering>(GEEN)

  // Kijk je in de code naar een regel, dan licht hier hetzelfde op.
  const vanCode = useMemo<Markering>(() => {
    const u = staat.uitgelicht
    if (!u) return GEEN
    const netten = new Set<number>()
    for (const n of structuur.netten) if (u.pinnen.some((p) => n.bordPinnen.includes(p.slice(6) as never))) netten.add(n.id)
    if (u.stroompad) for (const pad of structuur.stroompaden) for (const s of pad.stappen) if (s.soort === 'net') netten.add(s.net.id)
    return { netten, onderdeel: null }
  }, [staat.uitgelicht, structuur])
  const markering = hover.netten.size || hover.onderdeel ? hover : vanCode

  // Het schema toont altijd de complete schakeling; de bouwtafel alleen wat er al in zit.
  const nogBezig = staat.stap < les.bouwstappen.length

  return (
    <div className="ld-schema">
      {nogBezig && (
        <p className="ld-schema-af">
          Dit is het <b>hele</b> schema, zoals het wordt als alles erin zit.{staat.stap > 0 && ` Op de bouwtafel ben je bij stap ${staat.stap + 1} van ${les.bouwstappen.length}.`}
        </p>
      )}
      <div className="ld-schema-doek">
        <SchemaSvg schema={schema} deel={les} deelAnalyse={structuur} actueel={actueel} verdieping={verdieping}
          markering={markering} onMarkeer={setHover} ingedrukt={staat.ingedrukt} onDruk={staat.druk} />
      </div>
      {uitleg && (
        <SchemaUitleg les={les} analyse={structuur} markering={markering} stroom={actueel.stroompaden.length > 0}
          kringGesloten={structuur.stroompaden.length > 0} verdieping={verdieping} heeftKnop={les.onderdelen.some((o) => o.type === 'knop')} />
      )}
    </div>
  )
}

export function SnappenDeel({ staat, verdieping, compact, actie }: { staat: LesStaat; verdieping: boolean; compact?: boolean; actie?: ReactNode }) {
  return (
    <section className={`ld ld-snappen${compact ? ' ld--compact' : ''}`}>
      <div className="ld-kop-rij">
        <div>
          <p className="ld-boven">Snappen</p>
          <h1 className="ld-titel">Zo loopt de stroom</h1>
        </div>
        <StroomKeuze staat={staat} />
      </div>
      <p className="ld-lead">
        Het schema laat zien <em>waarom</em> het werkt, los van waar de draden zitten. De stroom gaat van de pin, door de
        onderdelen, terug naar GND. Tik een onderdeel of verbinding aan om te zien wat het is.
      </p>
      <SchemaBeeld staat={staat} verdieping={verdieping} />
      {actie && <div className="ld-actie">{actie}</div>}
    </section>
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
    const [t, com, str, getal, woord] = m
    if (com) delen.push(<span key={i++} className="py-com">{t}</span>)
    else if (str) delen.push(<span key={i++} className="py-str">{t}</span>)
    else if (getal) {
      const speel = !speelGedaan && speelbaar === t
      if (speel) speelGedaan = true
      delen.push(<span key={i++} className={speel ? 'py-getal py-speel' : 'py-getal'}>{t}</span>)
    } else if (woord && SLEUTELWOORDEN.test(woord)) delen.push(<span key={i++} className="py-sw">{t}</span>)
    else delen.push(t)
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
      <h2 className="ld-kop">Eerst het idee</h2>
      <p className="ld-idee-kort">{tekst(idee.kort, verdieping)}</p>
      <ol className="ld-idee-stappen">
        {idee.stappen.map((st, i) => (
          <li key={st.titel}>
            <button className={gekozen === i ? 'is-gekozen' : ''} aria-pressed={gekozen === i} onClick={() => onKies(gekozen === i ? null : i)}>
              <span className="ld-idee-nr" aria-hidden>{i + 1}</span>
              <span className="ld-idee-tekst">
                <strong>{st.titel}</strong>
                <span>{tekst(st, verdieping)}</span>
                <small>{gekozen === i ? 'Licht op in de code' : `Toon in de code · regel ${st.regels[0]}${st.regels.length > 1 ? `–${st.regels[st.regels.length - 1]}` : ''}`}</small>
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
        <span className="ld-code-tip">Tik op een regel voor uitleg</span>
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
                      Licht op: {gekozen.koppeling.map((k) => (k === 'stroompad' ? 'de stroomkring' : k.slice(6))).join(', ')}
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

export function Speelknoppen({ staat }: { staat: LesStaat }) {
  const knoppen = staat.les.code.speelknoppen ?? []
  if (!knoppen.length) return null
  const gewijzigd = knoppen.some((k, i) => staat.waarden[i] !== k.waarde)
  return (
    <div className="ld-blok ld-speel">
      <div className="ld-kop-rij">
        <h2 className="ld-kop">Probeer het</h2>
        {gewijzigd && <button className="knop-tekst" onClick={staat.herstelWaarden}>Zoals in het boek</button>}
      </div>
      <p className="ld-klein">Schuif en kijk wat er gebeurt. De code verandert mee, en de LED ook.</p>
      {knoppen.map((k, i) => (
        <label key={k.regel} className="ld-schuif">
          <span className="ld-schuif-label">{k.label} <small>regel {k.regel}</small></span>
          <input type="range" min={k.bereik[0]} max={k.bereik[1]} step={k.stap ?? 0.1} value={staat.waarden[i]}
            onChange={(e) => staat.zetWaarde(i, Number(e.target.value))} />
          <output>{pythonGetal(staat.waarden[i])}</output>
        </label>
      ))}
    </div>
  )
}

export function OpHetBordje({ les, verdieping, zonderStappen }: { les: Les; verdieping: boolean; zonderStappen?: boolean }) {
  return (
    <div className="ld-blok ld-bordje">
      {!zonderStappen && <>
        <h2 className="ld-kop">Zet de code op je ESP32</h2>
        <ol className="ld-stappenlijst">
          <li>Sluit de ESP32 met de USB-kabel aan op de computer.</li>
          <li>Open <b>Thonny</b> en kies rechtsonder <b>MicroPython (ESP32)</b>.</li>
          <li>Open <code>{les.code.bestand}</code> (of plak de code hierboven) en druk op <b>Run ▶</b>.</li>
        </ol>
        <p className="ld-klein">Direct vanuit Stroomlab kan ook: open deze pagina in Chrome, Edge of Brave op de laptop.</p>
      </>}
      <p className="ld-klein"><b>Zo hoort het te werken:</b> {tekst(les.verwachting, verdieping)}</p>
      {les.probleemoplossing.length > 0 && (
        <details className="ld-hulp">
          <summary>Werkt het niet?</summary>
          {les.probleemoplossing.map((p) => (
            <div key={p.symptoom}>
              <p><b>{p.symptoom}</b></p>
              <ul>{p.controleer.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
          ))}
        </details>
      )}
    </div>
  )
}

export function CodeDeel({ staat, verdieping, compact, actie }: {
  staat: LesStaat; verdieping: boolean; compact?: boolean; actie?: ReactNode
}) {
  const [ideeStap, setIdeeStap] = useState<number | null>(null)
  const { les, basis } = staat
  const idee = les.code.idee
  const eigen = staat.versie === 'eigen' && staat.eigen !== null
  const eigenCode = staat.eigen ?? ''

  // Wat is er anders dan in het boek? (Ook een waarde die je van de schuifjes meenam.)
  const gewijzigd = useMemo(() => (staat.eigen !== null ? gewijzigdeRegels(basis.code.bron, staat.eigen) : new Set<number>()), [basis.code.bron, staat.eigen])

  // Gaf de ESP32 een fout op jouw code? Dan die regel markeren, tot je weer iets verandert.
  const b = useBordje()
  const laatste = b.uitvoer.at(-1)
  const foutTekst = laatste?.soort === 'fout' ? laatste.tekst : null
  // Onthoud bij welke code de fout hoorde; alleen opnieuw bij een nieuwe fout, niet bij elke toets.
  const [foutBij, setFoutBij] = useState<{ tekst: string; code: string } | null>(null)
  const [vorigeFout, setVorigeFout] = useState(foutTekst)
  if (foutTekst !== vorigeFout) {
    setVorigeFout(foutTekst)
    setFoutBij(foutTekst && eigen ? { tekst: foutTekst, code: eigenCode } : null)
  }
  const foutLijn = foutBij && eigen && foutBij.code === eigenCode ? foutRegel(foutBij.tekst) : null

  return (
    <section className={`ld ld-codedeel${compact ? ' ld--compact' : ''}`}>
      <div className="ld-codedeel-hoofd">
        <p className="ld-boven">Code</p>
        <h1 className="ld-titel">De code</h1>
        {!eigen && <CodeIdeeBlok les={les} verdieping={verdieping} gekozen={ideeStap} onKies={setIdeeStap} />}

        <div className="ld-versie">
          <div className="segment" role="radiogroup" aria-label="Welke code">
            <button role="radio" aria-checked={!eigen} className={!eigen ? 'actief' : ''} onClick={() => staat.zetVersie('boek')}>Uit het boek</button>
            <button role="radio" aria-checked={eigen} className={eigen ? 'actief' : ''} onClick={() => staat.zetVersie('eigen')}>
              Jouw versie{gewijzigd.size > 0 && <span className="ld-versie-stip" aria-label=" (aangepast)" />}
            </button>
          </div>
          <span className="ld-esp-ruimte" />
          {eigen
            ? <TerugNaarBoek aangepast={gewijzigd.size > 0} onTerug={staat.naarBoek} />
            : <button className="knop-rand ld-versie-actie" onClick={staat.maakEigen}><span aria-hidden>✎</span> Pas zelf aan</button>}
        </div>

        {eigen ? (
          <>
            <div className="ld-code ld-code--eigen">
              <div className="ld-code-kop">
                <span className="ld-bestand">{les.code.bestand.replace(/\.py$/, '')} · jouw versie</span>
                <span className="ld-code-tip">{gewijzigd.size === 0 ? 'Typ maar: dit is jouw kopie' : `${gewijzigd.size} ${gewijzigd.size === 1 ? 'regel' : 'regels'} anders dan in het boek`}</span>
              </div>
              <CodeEditor waarde={eigenCode} onWijzig={staat.zetEigen} gewijzigd={gewijzigd} fout={foutLijn} label={`Jouw versie van ${les.code.bestand}`} />
            </div>
            {foutLijn !== null && (
              <p className="ld-eigen-fout" role="status">De ESP32 kan <b>regel {foutLijn}</b> niet uitvoeren. Kijk bij <i>Uitvoer van de ESP32</i> wat er misging.</p>
            )}
            <p className="ld-klein ld-eigen-noot">
              Jouw versie draait alleen op je echte ESP32. Het schema en de bouwtafel volgen de code uit het boek.
            </p>
          </>
        ) : (
          <>
            {idee && <h2 className="ld-kop ld-kop--code">Dan regel voor regel</h2>}
            <CodeBeeld staat={staat} verdieping={verdieping} markeer={ideeStap !== null ? idee?.stappen[ideeStap]?.regels : undefined} />
            <Speelknoppen staat={staat} />
          </>
        )}

        <BordjeBlok code={staat.actieveCode} versieNaam={eigen ? 'jouw versie' : 'uit het boek'} meteenMag={!eigen}
          terugval={<OpHetBordje les={les} verdieping={verdieping} />}
          onder={<OpHetBordje les={les} verdieping={verdieping} zonderStappen />} />
        {actie && <div className="ld-actie">{actie}</div>}
      </div>
    </section>
  )
}

/** Terug naar het boek gooit jouw versie weg: eerst vragen of dat de bedoeling is. */
function TerugNaarBoek({ aangepast, onTerug }: { aangepast: boolean; onTerug(): void }) {
  const [zeker, setZeker] = useState(false)
  useEffect(() => {
    if (!zeker) return
    const t = setTimeout(() => setZeker(false), 4000)
    return () => clearTimeout(t)
  }, [zeker])
  if (!aangepast) return <button className="knop-tekst ld-versie-actie" onClick={onTerug}><span aria-hidden>↺</span> Terug naar het boek</button>
  return zeker
    ? <button className="knop-rand ld-versie-actie ld-versie-zeker" onClick={onTerug}>Ja, gooi mijn versie weg</button>
    : <button className="knop-tekst ld-versie-actie" onClick={() => setZeker(true)}><span aria-hidden>↺</span> Terug naar het boek</button>
}

// ── Verder ────────────────────────────────────────────────────────────────────

export function VerderDeel({ les, compact, volgende, onVolgende, onOverzicht }: {
  les: Les; compact?: boolean; volgende?: Les; onVolgende(): void; onOverzicht(): void
}) {
  const [gedaan, setGedaan] = useState<Set<number>>(() => new Set())
  return (
    <section className={`ld ld-verder${compact ? ' ld--compact' : ''}`}>
      <p className="ld-boven">Verder</p>
      <h1 className="ld-titel">Zelf uitproberen</h1>
      <p className="ld-lead">Het werkt. Nu ben jij aan de beurt: kies een uitdaging en pas de code of de schakeling aan.</p>
      <ul className="ld-uitdagingen">
        {les.uitdagingen.map((u, i) => (
          <li key={u.titel} className={gedaan.has(i) ? 'is-gedaan' : ''}>
            <span className="ld-uitdaging-nr" aria-hidden>{gedaan.has(i) ? '✓' : i + 1}</span>
            <div>
              <h2>{u.titel}</h2>
              <p>{u.opdracht}</p>
            </div>
            <button className="knop-tekst" aria-pressed={gedaan.has(i)} onClick={() => setGedaan((o) => {
              const n = new Set(o)
              if (n.has(i)) n.delete(i)
              else n.add(i)
              return n
            })}>{gedaan.has(i) ? 'Gedaan' : 'Gelukt?'}</button>
          </li>
        ))}
      </ul>
      <div className="ld-actie ld-actie--twee">
        <button className="knop-rand" onClick={onOverzicht}>Alle lessen</button>
        {volgende && <button className="knop-hoofd" onClick={onVolgende}>Volgende les: {volgende.nummer} {volgende.titel} <span aria-hidden>→</span></button>}
      </div>
    </section>
  )
}
