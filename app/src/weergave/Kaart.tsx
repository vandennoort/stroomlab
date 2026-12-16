import { BorderBeam } from 'border-beam'
import { DistortionWave } from 'distortion-waves'
import { useEffect, useState } from 'react'
import { SPEELTUINEN, TEKENINGEN } from '../kaarten/demos'
import type { OnderdeelKaart, Vraag } from '../model/kaart'
import type { Les } from '../model/types'
import { t } from '../taal'
import { Icoon } from '../ui/Icoon'
import { Knop } from '../ui/Knop'
import { Segment } from '../ui/Segment'
import { KitPlaatje } from './KitPlaatje'

interface Props {
  kaart: OnderdeelKaart
  lessen: Les[]
  verdieping: boolean
  begrepen: boolean
  onVerdieping: (aan: boolean) => void
  onBegrepen: () => void
  /** Weglaten in een overlay: die heeft een eigen sluitknop. */
  onTerug?: () => void
  /** Tekst op de terugknop. */
  terugNaar?: string
}

export function Kaart({ kaart, lessen, verdieping, begrepen, onVerdieping, onBegrepen, onTerug, terugNaar = t.app.verzameling }: Props) {
  const Speeltuin = SPEELTUINEN[kaart.sleutel]
  const Tekening = TEKENINGEN[kaart.sleutel]
  const [punt, setPunt] = useState<string | null>(kaart.herkennen[0]?.id ?? null)
  const actiefPunt = kaart.herkennen.find((h) => h.id === punt)

  return (
    <article className="onderdeelkaart">
      {onTerug && <Knop className="kaart-terug" icoon="terug" onClick={onTerug}>{terugNaar}</Knop>}

      <header className="kaart-held">
        <KitPlaatje sleutel={kaart.sleutel} groot />
        <div className="kaart-held-tekst">
          <h1>
            {kaart.naam}
            {begrepen && (
              <BorderBeam size="sm" duration={3.2} strength={0.9}>
                <span className="begrepen-badge"><Icoon naam="vink" />{t.kaart.begrepen}</span>
              </BorderBeam>
            )}
          </h1>
          <p className="beeldspraak">{kaart.beeldspraak}</p>
        </div>
        <div className="balkje diepte">
          <Segment naam={t.kaart.uitleg} waarde={verdieping ? 'verdieping' : 'simpel'} onKies={(v) => onVerdieping(v === 'verdieping')} opties={[
            { id: 'simpel', label: t.kaart.simpel },
            { id: 'verdieping', label: t.kaart.metVerdieping },
          ]} />
        </div>
      </header>

      <div className={`richting richting--${kaart.richting.heeft ? 'ja' : 'nee'}`}>
        <span className="richting-icoon"><Icoon naam={kaart.richting.heeft ? 'richting' : 'beide'} /></span>
        <p><strong>{kaart.richting.heeft ? t.kaart.heeftRichting : t.kaart.geenRichting}</strong>{kaart.richting.uitleg}</p>
      </div>

      <section className="kaart-sectie">
        <h2 className="sectie-kop">{t.kaart.inHetKort}</h2>
        <p className="lead">{kaart.inHetKort.simpel}</p>
        {verdieping && kaart.inHetKort.verdieping && <p className="verdieping-tekst">{kaart.inHetKort.verdieping}</p>}
      </section>

      {Speeltuin && (
        <section className="kaart-sectie">
          <h2 className="sectie-kop">{t.kaart.speeltuin(kaart.speeltuin.titel)}</h2>
          <p className="sectie-intro">{kaart.speeltuin.opdracht}</p>
          <BorderBeam size="pulse-inner" duration={4} strength={0.5}>
            <div className="speeltuin-kader"><Speeltuin /></div>
          </BorderBeam>
        </section>
      )}

      {Tekening && (
        <section className="kaart-sectie">
          <h2 className="sectie-kop">{t.kaart.herkennen}</h2>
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
          <h2 className="sectie-kop">{t.kaart.letOp}</h2>
          <ul className="let-op">{kaart.letOp.map((regel, i) => <li key={i}>{regel}</li>)}</ul>
        </section>

        <section className={`kaart-sectie verdieping-sectie${verdieping ? ' open' : ''}`}>
          <h2 className="sectie-kop">
            {t.kaart.verdieping}
            {!verdieping && <button className="link" onClick={() => onVerdieping(true)}>{t.kaart.toon}</button>}
          </h2>
          {verdieping ? (
            <div className="verdieping-inhoud">
              {kaart.verdieping.formule && (
                <div className="formule">
                  <code>{kaart.verdieping.formule.uitdrukking}</code>
                  <span>{kaart.verdieping.formule.betekenis}</span>
                </div>
              )}
              {kaart.verdieping.tekst.map((alinea, i) => <p key={i}>{alinea}</p>)}
              {kaart.verdieping.tabel && (
                <table>
                  <thead><tr>{kaart.verdieping.tabel.kop.map((k) => <th key={k}>{k}</th>)}</tr></thead>
                  <tbody>{kaart.verdieping.tabel.rijen.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
                </table>
              )}
              {kaart.verdieping.tabel?.bron && <p className="bronvermelding">{t.kaart.bron(kaart.verdieping.tabel.bron)}</p>}
            </div>
          ) : (
            <p className="sectie-intro">{t.kaart.verdiepingUitleg}</p>
          )}
        </section>
      </div>

      <section className="kaart-sectie">
        <h2 className="sectie-kop">{t.kaart.testJezelf}</h2>
        <Quiz naam={kaart.naam} vragen={kaart.vragen} begrepen={begrepen} onKlaar={onBegrepen} />
      </section>

      <section className="kaart-sectie">
        <h2 className="sectie-kop">{t.kaart.gebruiktIn}</h2>
        {kaart.inHandleiding.length === 0 && <p className="sectie-intro">{t.kaart.nergensGebruikt}</p>}
        <ul className="gebruikt-in">
          {kaart.inHandleiding.map((nr) => {
            const les = lessen.find((l) => l.nummer === nr)
            return (
              <li key={nr} className={les ? 'uitgewerkt' : ''} title={les ? t.kaart.uitgewerkt : t.kaart.nietUitgewerkt}>
                <span className="les-nr">{nr}</span>{les ? les.titel : t.kaart.lesUitHandleiding}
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
    const timer = setTimeout(() => setOnthuld(true), 700)
    return () => clearTimeout(timer)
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
            {gekozen !== null && <p className={`waarom ${gekozen === v.juist ? 'waarom--goed' : 'waarom--fout'}`}>{gekozen === v.juist ? t.kaart.goed : t.kaart.netNiet}{v.waarom}</p>}
          </div>
        )
      })}
      {alles && !allesGoed && (
        <div className="quiz-uitslag">
          <span>{t.kaart.uitslag(goed, vragen.length)}</span>
          <button className="link" onClick={opnieuw}>{t.kaart.opnieuwProberen}</button>
        </div>
      )}
      {begrepen && !alles && <p className="sectie-intro">{t.kaart.alBegrepen}</p>}
    </div>
  )

  const beloning = (
    <div className="beloning">
      <BorderBeam size="md" duration={3.6} active={onthuld}>
        <div className="beloning-kaart">
          <span className="beloning-vink"><Icoon naam="vink" /></span>
          <p className="bovenschrift">{t.kaart.begrepen}</p>
          <h3>{t.kaart.inVerzameling(naam)}</h3>
          <p>{t.kaart.allesGoed}</p>
          <Knop soort="zacht" icoon="opnieuw" onClick={opnieuw}>{t.kaart.nogEenKeer}</Knop>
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
