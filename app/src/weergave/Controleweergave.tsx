import { useCallback, useEffect, useMemo, useState } from 'react'
import { CHIP_NAAM } from '../hardware/chips'
import { ONDERDEEL_NAAM, formatOhm, kitSleutel } from '../hardware/onderdelen'
import { analyseer } from '../model/netten'
import { tikDuur, toestandVoor, uitvoerVan, type StroomModus } from '../model/simulatie'
import { Sensorpaneel } from '../les/Sensorpaneel'
import { heeftSensoren } from '../hardware/sensoren'
import type { Les, Onderdeel } from '../model/types'
import { KAARTEN } from '../kaarten'
import { maakSchema } from '../model/schema'
import { BreadboardSvg, type Markering } from './BreadboardSvg'
import { SchemaSvg } from './SchemaSvg'
import { t } from '../taal'

const BRONAFBEELDINGEN = import.meta.glob<string>('../../../source/esp32-starter-kit-latest/_images/*_bb.png', {
  eager: true, query: '?url', import: 'default',
})
function bronUrl(bestand: string) {
  return Object.entries(BRONAFBEELDINGEN).find(([pad]) => pad.endsWith(`/${bestand}`))?.[1]
}

/** De les tot en met een bepaalde bouwstap: alleen de onderdelen die dan al geplaatst zijn. */
function lesTotStap(les: Les, stap: number): Les {
  const stappen = les.bouwstappen.slice(0, stap + 1)
  const ids = new Set(stappen.flatMap((s) => s.plaats))
  return { ...les, bouwstappen: stappen, onderdelen: les.onderdelen.filter((o) => ids.has(o.id)) }
}

export function omschrijf(o: Onderdeel) {
  switch (o.type) {
    case 'led': return `LED, ${o.kleur}`
    case 'weerstand': return `Weerstand, ${formatOhm(o.ohm)}`
    case 'draad': return `Draad, ${o.kleur}`
    case 'knop': return 'Drukknop, 4 pootjes'
    case 'chip': return `Chip, ${CHIP_NAAM[o.model]}`
    case 'rgb-led': return 'RGB-LED, gemeenschappelijke kathode'
    case 'cijfer': return '7-segmentdisplay, gemeenschappelijke kathode'
    case 'module': return `Module, ${o.model}`
    case 'transistor': return 'Transistor, S8050 (NPN)'
    case 'zoemer': return `Zoemer, ${o.soort}`
    case 'sensor': return `Sensor, ${o.model}`
  }
}

/** Uitleg voor onderdelen die (nog) geen onderdelenkaart hebben. */
const BEELDSPRAAK_ZONDER_KAART: Partial<Record<Onderdeel['type'], string>> = {
  knop: t.schema.beeldspraakKnop, transistor: t.schema.beeldspraakTransistor, zoemer: t.schema.beeldspraakZoemer, sensor: t.schema.beeldspraakSensor,
}
const GEEN: Markering = { netten: new Set(), onderdeel: null }

export function Controleweergave({ les }: { les: Les }) {
  const laatste = les.bouwstappen.length - 1
  const [stap, setStap] = useState(laatste)
  const [modus, setModus] = useState<StroomModus>('aan')
  const [tik, setTik] = useState(0)
  const [ingedrukt, setIngedrukt] = useState<Set<string>>(() => new Set())
  const druk = useCallback((id: string, aan: boolean) => {
    setIngedrukt((oud) => {
      if (oud.has(id) === aan) return oud
      const nieuw = new Set(oud)
      if (aan) nieuw.add(id)
      else nieuw.delete(id)
      return nieuw
    })
  }, [])
  const [markering, setMarkering] = useState<Markering>(GEEN)
  const [sensoren, setSensoren] = useState<Map<string, number>>(() => new Map())

  const volledig = useMemo(() => analyseer(les), [les])
  const deel = useMemo(() => lesTotStap(les, stap), [les, stap])
  const deelAnalyse = useMemo(() => analyseer(deel), [deel])
  const nieuw = useMemo(() => new Set(stap === laatste ? [] : les.bouwstappen[stap].plaats), [les, stap, laatste])
  const kringGesloten = deelAnalyse.stroompaden.length > 0
  const schema = useMemo(() => maakSchema(volledig), [volledig])
  const [verdieping, setVerdieping] = useState(false)

  // De klok van "Zoals de code": knipperen of de volgende waarde voor de chip.
  useEffect(() => {
    if (modus !== 'code') return
    const duur = tikDuur(les, tik)
    if (duur === null) return
    const timer = setTimeout(() => setTik((n) => n + 1), duur)
    return () => clearTimeout(timer)
  }, [les, modus, tik])

  // Wat er nu echt stroomt, in deze bouwstap, met deze knoppen, in deze modus.
  const toestand = useMemo(() => toestandVoor(deel, modus, tik, ingedrukt, sensoren), [deel, modus, tik, ingedrukt, sensoren])
  const actueel = useMemo(() => analyseer(deel, toestand), [deel, toestand])
  const stroom = actueel.stroompaden.length > 0
  const heeftKnop = les.onderdelen.some((o) => o.type === 'knop')
  const bron = bronUrl(les.bronAfbeelding)
  const fouten = volledig.controles.filter((c) => c.niveau === 'fout').length
  const waarschuwingen = volledig.controles.filter((c) => c.niveau === 'waarschuwing').length

  return (
    <div className="controle">
      <section className="kaart kaart--bouw">
        <header className="kaart-kop">
          <div>
            <p className="bovenschrift">Uit het bouwbestand</p>
            <h2>Gegenereerd breadboard</h2>
          </div>
          <div className="segment" role="radiogroup" aria-label="Stroom">
            {(['uit', 'aan', 'code'] as const).map((m) => (
              <button key={m} role="radio" aria-checked={modus === m} className={modus === m ? 'actief' : ''} onClick={() => { setModus(m); setTik(0) }}>
                {m === 'uit' ? 'Stroom uit' : m === 'aan' ? 'Stroom aan' : 'Zoals de code'}
              </button>
            ))}
          </div>
        </header>
        <div className="canvas">
          <BreadboardSvg les={deel} analyse={actueel} nieuw={nieuw} stroom markering={markering} onMarkeer={setMarkering} ingedrukt={ingedrukt} onDruk={druk} />
          <div className={`kring-status${kringGesloten ? ' kring-status--dicht' : ''}`} aria-live="polite">
            <span className="stip" />
            {kringGesloten ? 'Kring gesloten' : 'Kring nog open'}
          </div>
        </div>
        {heeftSensoren(deel) && (
          <Sensorpaneel className="controle-sensoren donker" les={deel} sensoren={sensoren} zetSensor={(k, v) => setSensoren((oud) => new Map(oud).set(k, v))}
            uitvoer={uitvoerVan(deel, actueel, modus)} stroomAan={modus !== 'uit'} />
        )}
      </section>

      <section className="kaart kaart--bron">
        <header className="kaart-kop">
          <div>
            <p className="bovenschrift">Origineel uit de handleiding</p>
            <h2>{les.bronAfbeelding}</h2>
          </div>
        </header>
        <div className="canvas canvas--bron">
          {bron ? <img src={bron} alt="Originele bedradingstekening" /> : <p className="leeg">Afbeelding niet gevonden</p>}
        </div>
      </section>

      <section className="kaart kaart--schema">
        <header className="kaart-kop">
          <div>
            <p className="bovenschrift">Berekend uit dezelfde netten</p>
            <h2>Levend schema</h2>
          </div>
          <div className="segment" role="radiogroup" aria-label="Diepte">
            {([false, true] as const).map((v) => (
              <button key={String(v)} role="radio" aria-checked={verdieping === v} className={verdieping === v ? 'actief' : ''} onClick={() => setVerdieping(v)}>
                {v ? 'Verdieping' : 'Simpel'}
              </button>
            ))}
          </div>
        </header>
        <div className="canvas canvas--schema">
          <SchemaSvg schema={schema} deel={deel} deelAnalyse={deelAnalyse} actueel={actueel} verdieping={verdieping} markering={markering} onMarkeer={setMarkering} ingedrukt={ingedrukt} onDruk={druk} />
        </div>
        <SchemaUitleg les={deel} analyse={deelAnalyse} markering={markering} stroom={stroom} kringGesloten={kringGesloten} verdieping={verdieping} heeftKnop={heeftKnop} />
      </section>

      <section className="kaart">
        <header className="kaart-kop"><h3>Bouwstappen</h3><span className="teller">{stap + 1} / {les.bouwstappen.length}</span></header>
        <ol className="stappen">
          {les.bouwstappen.map((s, i) => (
            <li key={i}>
              <button className={`stap${i === stap ? ' stap--actief' : ''}${i < stap ? ' stap--klaar' : ''}`} onClick={() => setStap(i)}>
                <span className="stap-nr">{i < stap ? '✓' : i + 1}</span>
                <span className="stap-tekst">
                  <strong>{s.titel}</strong>
                  <span>{s.simpel}</span>
                  {i === stap && s.verdieping && <span className="verdieping">{s.verdieping}</span>}
                  {i === stap && s.valkuil && <span className="valkuil">{s.valkuil}</span>}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <section className="kaart">
        <header className="kaart-kop"><h3>Verbindingen</h3><span className="teller">{deelAnalyse.netten.length} netten</span></header>
        <ul className="netten" onMouseLeave={() => setMarkering(GEEN)}>
          {deelAnalyse.netten.map((n) => (
            <li key={n.id} className={markering.netten.has(n.id) ? 'actief' : ''} onMouseEnter={() => setMarkering({ netten: new Set([n.id]), onderdeel: null })}>
              <span className="net-naam">{n.naam}</span>
              <span className="net-leden">{n.aansluitingen.map((a) => <code key={a.sleutel}>{a.sleutel}</code>)}</span>
            </li>
          ))}
        </ul>
        <h4 className="tussenkop">Onderdelen</h4>
        <ul className="onderdelen" onMouseLeave={() => setMarkering(GEEN)}>
          {deel.onderdelen.map((o) => (
            <li key={o.id} className={markering.onderdeel === o.id ? 'actief' : ''} onMouseEnter={() => setMarkering({ netten: new Set((deelAnalyse.nettenVanOnderdeel.get(o.id) ?? []).map((n) => n.id)), onderdeel: o.id })}>
              <code>{o.id}</code><span>{omschrijf(o)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="kaart">
        <header className="kaart-kop">
          <h3>Controles</h3>
          <span className={`teller ${fouten ? 'teller--fout' : waarschuwingen ? 'teller--let-op' : 'teller--ok'}`}>
            {fouten ? `${fouten} fout${fouten > 1 ? 'en' : ''}` : waarschuwingen ? `${waarschuwingen} let op` : 'In orde'}
          </span>
        </header>
        <ul className="controles">
          {volledig.controles.map((c, i) => <li key={i} className={`controle-${c.niveau}`}>{c.bericht}</li>)}
        </ul>
        <h4 className="tussenkop">Stroompad</h4>
        {volledig.stroompaden.map((p) => (
          <ol key={p.sleutel} className="pad" onMouseLeave={() => setMarkering(GEEN)}>
            {p.stappen.map((s, i) => (
              <li key={i} className={s.soort === 'net' ? 'pad-net' : 'pad-onderdeel'}
                onMouseEnter={() => setMarkering(s.soort === 'net' ? { netten: new Set([s.net.id]), onderdeel: null } : { netten: new Set((volledig.nettenVanOnderdeel.get(s.onderdeel.id) ?? []).map((n) => n.id)), onderdeel: s.onderdeel.id })}>
                {s.soort === 'net' ? s.net.naam : `${ONDERDEEL_NAAM[s.onderdeel.type]} ${s.onderdeel.type === 'weerstand' ? formatOhm(s.onderdeel.ohm) : ''}`.trim()}
              </li>
            ))}
          </ol>
        ))}
      </section>
    </div>
  )
}

/** Eén regel onder het schema: wat wijs je aan, en waarom zit het daar? */
export function SchemaUitleg({ les, analyse, markering, stroom, kringGesloten, verdieping, heeftKnop }: {
  les: Les; analyse: ReturnType<typeof analyseer>; markering: Markering; stroom: boolean; kringGesloten: boolean; verdieping: boolean; heeftKnop: boolean
}) {
  const onderdeel = les.onderdelen.find((o) => o.id === markering.onderdeel)
  const net = !onderdeel && markering.netten.size === 1 ? analyse.netten.find((n) => markering.netten.has(n.id)) : undefined
  let kop: string
  let tekst: string
  if (onderdeel) {
    const kaart = KAARTEN[kitSleutel(onderdeel)]
    kop = `${ONDERDEEL_NAAM[onderdeel.type]} · ${omschrijf(onderdeel).split(', ')[1] ?? ''}`
    tekst = onderdeel.type === 'draad'
      ? t.schema.draad
      : kaart ? `${kaart.beeldspraak}.` : BEELDSPRAAK_ZONDER_KAART[onderdeel.type] ? `${BEELDSPRAAK_ZONDER_KAART[onderdeel.type]}.` : ''
  } else if (net) {
    kop = net.naam
    tekst = verdieping
      ? t.schema.netVerdieping([...net.strips].filter((s) => !s.startsWith('bord:')).join(', ') || t.schema.alleenBordPin)
      : t.schema.netSimpel
  } else if (!kringGesloten) {
    kop = t.schema.kringOpen
    tekst = t.schema.kringOpenTekst
  } else {
    kop = stroom ? t.schema.stroomLoopt : t.schema.kringGesloten
    tekst = stroom
      ? t.schema.stroomLooptTekst
      : heeftKnop
        ? t.schema.knopTekst
        : t.schema.rondTekst
  }
  return (
    <p className="schema-uitleg" aria-live="polite"><strong>{kop}</strong><span key={kop}>{tekst}</span></p>
  )
}
