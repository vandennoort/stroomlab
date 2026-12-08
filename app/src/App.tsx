import { Suspense, lazy, useCallback, useState } from 'react'
import { KAARTEN, gebruiktIn } from './kaarten'
import { LESSEN } from './lessen'
import { useVoortgang } from './voortgang'
import { Controleweergave } from './weergave/Controleweergave'
import { Kaart } from './weergave/Kaart'
import { Verzameling } from './weergave/Verzameling'

const Bouwtafel = lazy(() => import('./bouwtafel/Bouwtafel'))

type Scherm = { naam: 'bouwtafel' } | { naam: 'onderdelen'; kaart: string | null } | { naam: 'controle' }

export default function App() {
  const [scherm, setScherm] = useState<Scherm>({ naam: 'bouwtafel' })
  const [lesId, setLesId] = useState(LESSEN[0].id)
  const { voortgang, wijzig } = useVoortgang()
  const les = LESSEN.find((l) => l.id === lesId)!
  const kaart = scherm.naam === 'onderdelen' && scherm.kaart ? KAARTEN[scherm.kaart] : undefined

  const kaartSleutel = kaart?.sleutel
  const markeerBegrepen = useCallback(() => {
    if (kaartSleutel) wijzig((v) => (v.begrepen.includes(kaartSleutel) ? v : { ...v, begrepen: [...v.begrepen, kaartSleutel] }))
  }, [kaartSleutel, wijzig])

  const naar = (s: Scherm) => {
    setScherm(s)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="pagina">
      <header className="balk">
        <div className="merk">
          <span className="merk-teken" aria-hidden />
          <span>Stroomlab</span>
        </div>
        <nav className="segment hoofdnav" aria-label="Hoofdmenu">
          <button className={scherm.naam === 'bouwtafel' ? 'actief' : ''} onClick={() => naar({ naam: 'bouwtafel' })}>Bouwtafel</button>
          <button className={scherm.naam === 'onderdelen' ? 'actief' : ''} onClick={() => naar({ naam: 'onderdelen', kaart: null })}>Onderdelen</button>
          <button className={scherm.naam === 'controle' ? 'actief' : ''} onClick={() => naar({ naam: 'controle' })}>Controleweergave</button>
        </nav>
        {scherm.naam !== 'onderdelen' ? (
          <label className="les-kiezer">
            <span className="sr-only">Les</span>
            <select value={lesId} onChange={(e) => setLesId(e.target.value)}>
              {LESSEN.map((l) => <option key={l.id} value={l.id}>{l.nummer} · {l.titel}{voortgang.gebouwd.includes(l.id) ? ' ✓' : ''}</option>)}
            </select>
          </label>
        ) : <span className="balk-ruimte" />}
      </header>

      <main className={scherm.naam === 'bouwtafel' ? 'main--breed' : undefined}>
        {scherm.naam === 'bouwtafel' && (
          <Suspense fallback={<div className="tafel tafel--laden">Bouwtafel laden…</div>}>
            <Bouwtafel
              key={les.id}
              les={les}
              verdieping={voortgang.verdieping}
              onVerdieping={(aan) => wijzig((v) => ({ ...v, verdieping: aan }))}
              onGebouwd={(id) => wijzig((v) => (v.gebouwd.includes(id) ? v : { ...v, gebouwd: [...v.gebouwd, id] }))}
            />
          </Suspense>
        )}

        {scherm.naam === 'controle' && (
          <>
            <div className="intro">
              <p className="bovenschrift">Les {les.nummer} · {les.hoofdstuk}</p>
              <h1>{les.titel}</h1>
              <p className="intro-tekst">
                Links het breadboard zoals het bouwbestand het beschrijft, rechts het origineel. Beweeg over een gaatje,
                draad of onderdeel om te zien wat er elektrisch mee verbonden is.
              </p>
            </div>
            <Controleweergave key={les.id} les={les} />
          </>
        )}

        {scherm.naam === 'onderdelen' && !kaart && (
          <Verzameling begrepen={voortgang.begrepen} onOpen={(t) => naar({ naam: 'onderdelen', kaart: t })} />
        )}

        {kaart && (
          <Kaart
            key={kaart.sleutel}
            kaart={kaart}
            lessen={gebruiktIn(kaart.type, LESSEN)}
            verdieping={voortgang.verdieping}
            begrepen={voortgang.begrepen.includes(kaart.sleutel)}
            onVerdieping={(aan) => wijzig((v) => ({ ...v, verdieping: aan }))}
            onBegrepen={markeerBegrepen}
            onTerug={() => naar({ naam: 'onderdelen', kaart: null })}
          />
        )}
      </main>
    </div>
  )
}
