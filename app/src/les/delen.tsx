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
import { t } from '../taal'
import type { LesStaat } from './staat'
import './les.css'

// ── De zes delen ──────────────────────────────────────────────────────────────

export type DeelId = 'missie' | 'onderdelen' | 'bouwen' | 'snappen' | 'code' | 'verder'

const DEEL_IDS: DeelId[] = ['missie', 'onderdelen', 'bouwen', 'snappen', 'code', 'verder']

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

export function MissieDeel({ les, verdieping, compact, actie }: { les: Les; verdieping: boolean; compact?: boolean; actie?: ReactNode }) {
  return (
    <section className={`ld ld-missie${compact ? ' ld--compact' : ''}`}>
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

interface KitRegel { sleutel: string; naam: string; aantal: number; detail?: ReactNode; kaart?: string }

/** De boodschappenlijst van een les: alles wat je uit de doos pakt, met aantallen. */
export function kitVoor(les: Les): KitRegel[] {
  const regels: KitRegel[] = [
    { sleutel: 'esp32', naam: t.onderdelen.esp32, aantal: 1 },
    { sleutel: 'breadboard', naam: t.onderdelen.breadboard, aantal: 1 },
    { sleutel: 'usb', naam: t.onderdelen.usb, aantal: 1 },
  ]
  const groep = new Map<string, { regel: KitRegel; delen: Onderdeel[] }>()
  for (const o of les.onderdelen) {
    const [sleutel, naam, kaart] =
      o.type === 'led' ? [`led-${o.kleur}`, t.onderdelen.led(t.kleur[o.kleur]), 'led']
      : o.type === 'weerstand' ? [`r-${o.ohm}`, t.onderdelen.weerstand(formatOhm(o.ohm)), 'weerstand']
      : o.type === 'draad' ? ['draad', t.onderdelen.draden, undefined]
      : o.type === 'knop' ? ['knop', t.onderdelen.knop, undefined]
      : [`chip-${o.model}`, t.onderdelen.chip(CHIP_NAAM[o.model]), o.model]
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
          {kleuren.map((k, i) => <i key={i} style={{ background: DRAAD_KLEUR[k] }} title={t.kleur[k]} />)}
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
      <p className="ld-boven">{t.onderdelen.boven}</p>
      <h1 className="ld-titel">{t.onderdelen.titel}</h1>
      <p className="ld-lead">{t.onderdelen.lead}</p>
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
            <h2 className="ld-kop">{t.onderdelen.kenJeZe}</h2>
            <ul className="ld-kaartjes">
              {kaarten.map((s) => {
                const k = KAARTEN[s]
                return (
                  <li key={s}>
                    <button className="ld-kaartje" onClick={() => onKaart(s)}>
                      <strong>{k.naam}{begrepen.includes(s) && <span className="ld-badge">{t.onderdelen.begrepen}</span>}</strong>
                      <span>{k.beeldspraak}</span>
                      <span className="ld-kaartje-open">{t.onderdelen.kaartOpenen}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>
      <p className="ld-klaar-teller" aria-live="polite">{klaar.size === kit.length ? t.onderdelen.allesKlaar : t.onderdelen.klaar(klaar.size, kit.length)}</p>
      {actie && <div className="ld-actie">{actie}</div>}
    </section>
  )
}

// ── Snappen: het levend schema ───────────────────────────────────────────────

const GEEN: Markering = { netten: new Set(), onderdeel: null }

export function StroomKeuze({ staat }: { staat: LesStaat }) {
  return (
    <div className="segment ld-stroomkeuze" role="radiogroup" aria-label={t.snappen.stroom}>
      {(['uit', 'aan', 'code'] as const).map((m) => (
        <button key={m} role="radio" aria-checked={staat.modus === m} className={staat.modus === m ? 'actief' : ''} onClick={() => staat.zetModus(m)}>
          {t.snappen.modus[m]}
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
          {t.snappen.heelSchema}{staat.stap > 0 && t.snappen.bijStap(staat.stap + 1, les.bouwstappen.length)}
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
          <p className="ld-boven">{t.snappen.boven}</p>
          <h1 className="ld-titel">{t.snappen.titel}</h1>
        </div>
        <StroomKeuze staat={staat} />
      </div>
      <p className="ld-lead">{t.snappen.lead}</p>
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

export function Speelknoppen({ staat }: { staat: LesStaat }) {
  const knoppen = staat.les.code.speelknoppen ?? []
  if (!knoppen.length) return null
  const gewijzigd = knoppen.some((k, i) => staat.waarden[i] !== k.waarde)
  return (
    <div className="ld-blok ld-speel">
      <div className="ld-kop-rij">
        <h2 className="ld-kop">{t.code.probeerHet}</h2>
        {gewijzigd && <button className="knop-tekst" onClick={staat.herstelWaarden}>{t.code.zoalsInBoek}</button>}
      </div>
      <p className="ld-klein">{t.code.schuifUitleg}</p>
      {knoppen.map((k, i) => (
        <label key={k.regel} className="ld-schuif">
          <span className="ld-schuif-label">{k.label} <small>{t.code.regel(k.regel)}</small></span>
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
        <h2 className="ld-kop">{t.code.zetOpEsp}</h2>
        <ol className="ld-stappenlijst">
          <li>{t.code.thonny1}</li>
          <li>{t.code.thonny2}</li>
          <li>{t.code.thonny3(les.code.bestand)}</li>
        </ol>
        <p className="ld-klein">{t.code.directKanOok}</p>
      </>}
      <p className="ld-klein"><b>{t.code.zoHoortHet}</b> {tekst(les.verwachting, verdieping)}</p>
      {les.probleemoplossing.length > 0 && (
        <details className="ld-hulp">
          <summary>{t.code.werktHetNiet}</summary>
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
        <p className="ld-boven">{t.code.boven}</p>
        <h1 className="ld-titel">{t.code.titel}</h1>
        {!eigen && <CodeIdeeBlok les={les} verdieping={verdieping} gekozen={ideeStap} onKies={setIdeeStap} />}

        <div className="ld-versie">
          <div className="segment" role="radiogroup" aria-label={t.code.welkeCode}>
            <button role="radio" aria-checked={!eigen} className={!eigen ? 'actief' : ''} onClick={() => staat.zetVersie('boek')}>{t.code.uitHetBoek}</button>
            <button role="radio" aria-checked={eigen} className={eigen ? 'actief' : ''} onClick={() => staat.zetVersie('eigen')}>
              {t.code.jouwVersie}{gewijzigd.size > 0 && <span className="ld-versie-stip" aria-label={t.code.aangepast} />}
            </button>
          </div>
          <span className="ld-esp-ruimte" />
          {eigen
            ? <TerugNaarBoek aangepast={gewijzigd.size > 0} onTerug={staat.naarBoek} />
            : <button className="knop-rand ld-versie-actie" onClick={staat.maakEigen}><span aria-hidden>✎</span> {t.code.pasZelfAan}</button>}
        </div>

        {eigen ? (
          <>
            <div className="ld-code ld-code--eigen">
              <div className="ld-code-kop">
                <span className="ld-bestand">{t.code.jouwVersieBestand(les.code.bestand.replace(/\.py$/, ''))}</span>
                <span className="ld-code-tip">{gewijzigd.size === 0 ? t.code.typMaar : t.code.regelsAnders(gewijzigd.size)}</span>
              </div>
              <CodeEditor waarde={eigenCode} onWijzig={staat.zetEigen} gewijzigd={gewijzigd} fout={foutLijn} label={t.code.jouwVersieVan(les.code.bestand)} />
            </div>
            {foutLijn !== null && (
              <p className="ld-eigen-fout" role="status">{t.code.foutOpRegel(foutLijn)}</p>
            )}
            <p className="ld-klein ld-eigen-noot">{t.code.alleenOpEsp}</p>
          </>
        ) : (
          <>
            {idee && <h2 className="ld-kop ld-kop--code">{t.code.regelVoorRegel}</h2>}
            <CodeBeeld staat={staat} verdieping={verdieping} markeer={ideeStap !== null ? idee?.stappen[ideeStap]?.regels : undefined} />
            <Speelknoppen staat={staat} />
          </>
        )}

        <BordjeBlok code={staat.actieveCode} versieNaam={eigen ? t.code.versieNaam.eigen : t.code.versieNaam.boek} meteenMag={!eigen}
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
    const timer = setTimeout(() => setZeker(false), 4000)
    return () => clearTimeout(timer)
  }, [zeker])
  if (!aangepast) return <button className="knop-tekst ld-versie-actie" onClick={onTerug}><span aria-hidden>↺</span> {t.code.terugNaarBoek}</button>
  return zeker
    ? <button className="knop-rand ld-versie-actie ld-versie-zeker" onClick={onTerug}>{t.code.gooiWeg}</button>
    : <button className="knop-tekst ld-versie-actie" onClick={() => setZeker(true)}><span aria-hidden>↺</span> {t.code.terugNaarBoek}</button>
}

// ── Verder ────────────────────────────────────────────────────────────────────

export function VerderDeel({ les, compact, volgende, onVolgende, onOverzicht }: {
  les: Les; compact?: boolean; volgende?: Les; onVolgende(): void; onOverzicht(): void
}) {
  const [gedaan, setGedaan] = useState<Set<number>>(() => new Set())
  return (
    <section className={`ld ld-verder${compact ? ' ld--compact' : ''}`}>
      <p className="ld-boven">{t.verder.boven}</p>
      <h1 className="ld-titel">{t.verder.titel}</h1>
      <p className="ld-lead">{t.verder.lead}</p>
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
            })}>{gedaan.has(i) ? t.verder.gedaan : t.verder.gelukt}</button>
          </li>
        ))}
      </ul>
      <div className="ld-actie ld-actie--twee">
        <button className="knop-rand" onClick={onOverzicht}>{t.verder.alleLessen}</button>
        {volgende && <button className="knop-hoofd" onClick={onVolgende}>{t.verder.volgendeLes(volgende.nummer, volgende.titel)} <span aria-hidden>→</span></button>}
      </div>
    </section>
  )
}
