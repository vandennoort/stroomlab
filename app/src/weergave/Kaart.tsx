import { BorderBeam } from 'border-beam'
import { DistortionWave } from 'distortion-waves'
import { useEffect, useState } from 'react'
import { SPEELTUINEN, TEKENINGEN } from '../kaarten/demos'
import type { OnderdeelKaart, Vraag } from '../model/kaart'
import type { Les } from '../model/types'

const SOORT_NAAM: Record<OnderdeelKaart['soort'], string> = {
  lichtbron: 'Lichtbron', remmer: 'Stroomremmer', verbinder: 'Verbinder', sensor: 'Sensor',
  chip: 'Chip', beweger: 'Beweger', geluid: 'Geluid', bord: 'Bord',
}

interface Props {
  kaart: OnderdeelKaart
  lessen: Les[]
  verdieping: boolean
  begrepen: boolean
  onVerdieping: (aan: boolean) => void
  onBegrepen: () => void
  onTerug: () => void
  /** Tekst op de terugknop. */
  terugNaar?: string
}

export function Kaart({ kaart, lessen, verdieping, begrepen, onVerdieping, onBegrepen, onTerug, terugNaar = 'Verzameling' }: Props) {
  const Speeltuin = SPEELTUINEN[kaart.sleutel]
  const Tekening = TEKENINGEN[kaart.sleutel]
  const [punt, setPunt] = useState<string | null>(kaart.herkennen[0]?.id ?? null)
  const actiefPunt = kaart.herkennen.find((h) => h.id === punt)

  return (
    <article className="onderdeelkaart">
      <button className="terug" onClick={onTerug}><span aria-hidden>←</span> {terugNaar}</button>

      <header className="kaart-held">
        <div className="kaart-held-tekst">
          <p className="bovenschrift">{SOORT_NAAM[kaart.soort]}</p>
          <h1>
            {kaart.naam}
            {begrepen && (
              <BorderBeam size="sm" duration={3.2} strength={0.9}>
                <span className="begrepen-badge"><span aria-hidden>✓</span> Begrepen</span>
              </BorderBeam>
            )}
          </h1>
          <p className="beeldspraak">{kaart.beeldspraak}</p>
          <div className={`richting richting--${kaart.richting.heeft ? 'ja' : 'nee'}`}>
            <span className="richting-icoon" aria-hidden>{kaart.richting.heeft ? '→' : '↔'}</span>
            <div>
              <strong>{kaart.richting.heeft ? 'Heeft een richting' : 'Geen richting'}</strong>
              <span>{kaart.richting.uitleg}</span>
            </div>
          </div>
        </div>
        <div className="diepte" role="radiogroup" aria-label="Uitleg">
          <span className="diepte-label">Uitleg</span>
          <div className="segment">
            <button role="radio" aria-checked={!verdieping} className={!verdieping ? 'actief' : ''} onClick={() => onVerdieping(false)}>Simpel</button>
            <button role="radio" aria-checked={verdieping} className={verdieping ? 'actief' : ''} onClick={() => onVerdieping(true)}>Met verdieping</button>
          </div>
        </div>
      </header>

      <section className="kaart-sectie">
        <h2 className="sectie-kop"><span>01</span>In het kort</h2>
        <p className="lead">{kaart.inHetKort.simpel}</p>
        {verdieping && kaart.inHetKort.verdieping && <p className="verdieping-tekst">{kaart.inHetKort.verdieping}</p>}
      </section>

      {Speeltuin && (
        <section className="kaart-sectie">
          <h2 className="sectie-kop"><span>02</span>Speeltuin: {kaart.speeltuin.titel}</h2>
          <p className="sectie-intro">{kaart.speeltuin.opdracht}</p>
          <BorderBeam size="pulse-inner" duration={4} strength={0.5}>
            <div className="speeltuin-kader"><Speeltuin /></div>
          </BorderBeam>
        </section>
      )}

      {Tekening && (
        <section className="kaart-sectie">
          <h2 className="sectie-kop"><span>03</span>Zo herken je hem</h2>
          <div className="herkennen">
            <div className="herkennen-tekening"><Tekening punten={kaart.herkennen} actief={punt} onKies={setPunt} /></div>
            <ol className="herkennen-lijst">
              {kaart.herkennen.map((h, i) => (
                <li key={h.id}>
                  <button className={punt === h.id ? 'actief' : ''} onClick={() => setPunt(h.id)}>
                    <span className="nr">{i + 1}</span>
                    <span className="herken-tekst">
                      <strong>{h.label}</strong>
                      {actiefPunt?.id === h.id && <span>{h.uitleg}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <div className="kaart-duo">
        <section className="kaart-sectie">
          <h2 className="sectie-kop"><span>04</span>Let op</h2>
          <ul className="let-op">{kaart.letOp.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </section>

        <section className={`kaart-sectie verdieping-sectie${verdieping ? ' open' : ''}`}>
          <h2 className="sectie-kop">
            <span>05</span>Verdieping
            {!verdieping && <button className="link" onClick={() => onVerdieping(true)}>Toon</button>}
          </h2>
          {verdieping ? (
            <div className="verdieping-inhoud">
              {kaart.verdieping.formule && (
                <div className="formule">
                  <code>{kaart.verdieping.formule.uitdrukking}</code>
                  <span>{kaart.verdieping.formule.betekenis}</span>
                </div>
              )}
              {kaart.verdieping.tekst.map((t, i) => <p key={i}>{t}</p>)}
              {kaart.verdieping.tabel && (
                <table>
                  <thead><tr>{kaart.verdieping.tabel.kop.map((k) => <th key={k}>{k}</th>)}</tr></thead>
                  <tbody>{kaart.verdieping.tabel.rijen.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
                </table>
              )}
              {kaart.verdieping.tabel?.bron && <p className="bronvermelding">Bron: {kaart.verdieping.tabel.bron}</p>}
            </div>
          ) : (
            <p className="sectie-intro">Formules, de echte termen en de tabellen uit de handleiding.</p>
          )}
        </section>
      </div>

      <section className="kaart-sectie">
        <h2 className="sectie-kop"><span>06</span>Test jezelf</h2>
        <Quiz naam={kaart.naam} vragen={kaart.vragen} begrepen={begrepen} onKlaar={onBegrepen} />
      </section>

      <section className="kaart-sectie">
        <h2 className="sectie-kop"><span>07</span>Gebruikt in</h2>
        <ul className="gebruikt-in">
          {kaart.inHandleiding.map((nr) => {
            const les = lessen.find((l) => l.nummer === nr)
            return (
              <li key={nr} className={les ? 'uitgewerkt' : ''} title={les ? 'Uitgewerkt in Stroomlab' : 'Nog niet uitgewerkt'}>
                <span className="les-nr">{nr}</span>{les ? les.titel : 'Les uit de handleiding'}
              </li>
            )
          })}
        </ul>
      </section>
    </article>
  )
}

function Quiz({ naam, vragen, begrepen, onKlaar }: { naam: string; vragen: Vraag[]; begrepen: boolean; onKlaar: () => void }) {
  const leeg = () => vragen.map(() => null as number | null)
  const [antwoorden, setAntwoorden] = useState<(number | null)[]>(leeg)
  const [onthuld, setOnthuld] = useState(false)
  const goed = antwoorden.filter((a, i) => a === vragen[i].juist).length
  const alles = antwoorden.every((a) => a !== null)
  const allesGoed = goed === vragen.length

  const kies = (v: number, o: number) =>
    setAntwoorden((oud) => (oud[v] !== null ? oud : oud.map((a, i) => (i === v ? o : a))))

  // Alles goed: even het groene antwoord laten zien, dan rolt de golf vanaf dat antwoord over de quiz.
  useEffect(() => {
    if (!allesGoed) return
    onKlaar()
    const t = setTimeout(() => setOnthuld(true), 700)
    return () => clearTimeout(t)
  }, [allesGoed, onKlaar])

  const opnieuw = () => {
    setOnthuld(false)
    setAntwoorden(leeg())
  }

  const vragenlijst = (
    <div className="quiz">
      {vragen.map((v, vi) => {
        const gekozen = antwoorden[vi]
        return (
          <div key={vi} className="vraag">
            <p className="vraag-tekst"><span>{vi + 1}</span>{v.vraag}</p>
            <div className="opties">
              {v.opties.map((o, oi) => {
                const toestand = gekozen === null ? '' : oi === v.juist ? ' optie--juist' : oi === gekozen ? ' optie--fout' : ' optie--rest'
                return <button key={oi} className={`optie${toestand}`} onClick={() => kies(vi, oi)} disabled={gekozen !== null}>{o}</button>
              })}
            </div>
            {gekozen !== null && <p className={`waarom ${gekozen === v.juist ? 'waarom--goed' : 'waarom--fout'}`}>{gekozen === v.juist ? 'Goed! ' : 'Net niet. '}{v.waarom}</p>}
          </div>
        )
      })}
      {alles && !allesGoed && (
        <div className="quiz-uitslag">
          <span>{goed} van {vragen.length} goed.</span>
          <button className="link" onClick={opnieuw}>Opnieuw proberen</button>
        </div>
      )}
      {begrepen && !alles && <p className="sectie-intro">Je hebt dit onderdeel al begrepen. Oefenen mag altijd.</p>}
    </div>
  )

  const beloning = (
    <div className="beloning">
      <BorderBeam size="md" duration={3.6} active={onthuld}>
        <div className="beloning-kaart">
          <span className="beloning-vink" aria-hidden>✓</span>
          <p className="bovenschrift">Begrepen</p>
          <h3>{naam} zit in je verzameling</h3>
          <p>Alle vragen goed. In de verzameling staat dit onderdeel nu als begrepen.</p>
          <button className="knop-wissel" onClick={opnieuw}>Nog een keer oefenen</button>
        </div>
      </BorderBeam>
    </div>
  )

  return (
    <DistortionWave className="quiz-golf" type="center" revealed={onthuld} revealedContent={beloning}>
      {vragenlijst}
    </DistortionWave>
  )
}
