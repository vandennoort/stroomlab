import { lazy, Suspense, useCallback, useEffect, useRef } from 'react'
import { KAARTEN, gebruiktIn } from './kaarten'
import { Lespagina } from './les/Lespagina'
import { LESSEN } from './lessen'
import { ga, pad, useRoute, type Route } from './route'
import { useVoortgang } from './voortgang'
import { Controleweergave } from './weergave/Controleweergave'
import { Kaart } from './weergave/Kaart'
import { Lessenoverzicht } from './weergave/Lessenoverzicht'
import { Verzameling } from './weergave/Verzameling'

const Proto = lazy(() => import('./proto/Proto'))

export default function App() {
  const route = useRoute()
  const { voortgang, wijzig } = useVoortgang()

  // Waar kwam je vandaan? Een kaart die je vanuit een les opent, gaat terug naar die les.
  const vorige = useRef<Route | null>(null)
  const huidige = useRef<Route>(route)
  useEffect(() => {
    if (pad(route) !== pad(huidige.current)) { vorige.current = huidige.current; huidige.current = route }
    window.scrollTo({ top: 0 })
  }, [route])

  const kaart = route.naam === 'onderdelen' && route.kaart ? KAARTEN[route.kaart] : undefined
  const kaartSleutel = kaart?.sleutel
  const markeerBegrepen = useCallback(() => {
    if (kaartSleutel) wijzig((v) => (v.begrepen.includes(kaartSleutel) ? v : { ...v, begrepen: [...v.begrepen, kaartSleutel] }))
  }, [kaartSleutel, wijzig])

  // Prototypes van de lespagina (ontwerpronde 8).
  if (route.naam === 'proto') {
    const les = LESSEN.find((l) => l.id === route.id) ?? LESSEN.find((l) => l.id === '2.4-schuifregister') ?? LESSEN[0]
    return <Suspense fallback={null}><Proto key={les.id} variant={route.variant} les={les} /></Suspense>
  }

  // De les vult het hele scherm: eigen kopbalk, geen app-balk.
  if (route.naam === 'les') {
    const les = LESSEN.find((l) => l.id === route.id)
    if (les) return <Lespagina key={les.id} les={les} deel={route.deel} voortgang={voortgang} wijzig={wijzig} />
  }

  const terugNaarLes = vorige.current?.naam === 'les' ? vorige.current : null
  const werkLes = route.naam === 'werk' ? LESSEN.find((l) => l.id === route.id) ?? LESSEN[0] : null

  return (
    <div className="pagina">
      <header className="balk">
        <button className="merk merk-knop" onClick={() => ga({ naam: 'overzicht' })}>
          <span className="merk-teken" aria-hidden />
          <span>Stroomlab</span>
        </button>
        <nav className="segment hoofdnav" aria-label="Hoofdmenu">
          <button className={route.naam === 'overzicht' || route.naam === 'les' ? 'actief' : ''} onClick={() => ga({ naam: 'overzicht' })}>Lessen</button>
          <button className={route.naam === 'onderdelen' ? 'actief' : ''} onClick={() => ga({ naam: 'onderdelen', kaart: null })}>Onderdelen</button>
        </nav>
        <span className="balk-ruimte" />
      </header>

      <main>
        {(route.naam === 'overzicht' || route.naam === 'les') && (
          <Lessenoverzicht voortgang={voortgang} onOpen={(id) => ga({ naam: 'les', id, deel: null })} onWerk={() => ga({ naam: 'werk', id: null })} />
        )}

        {werkLes && (
          <>
            <div className="intro">
              <p className="bovenschrift">Werkmenu · les {werkLes.nummer}</p>
              <h1>Controleweergave</h1>
              <p className="intro-tekst">
                Voor het invoeren van lessen: links het breadboard zoals het bouwbestand het beschrijft, rechts het origineel.
              </p>
              <div className="segment werk-lessen">
                {LESSEN.map((l) => (
                  <button key={l.id} className={l.id === werkLes.id ? 'actief' : ''} onClick={() => ga({ naam: 'werk', id: l.id }, true)}>{l.nummer}</button>
                ))}
              </div>
            </div>
            <Controleweergave key={werkLes.id} les={werkLes} />
          </>
        )}

        {route.naam === 'onderdelen' && !kaart && (
          <Verzameling begrepen={voortgang.begrepen} onOpen={(t) => ga({ naam: 'onderdelen', kaart: t })} />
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
            terugNaar={terugNaarLes ? `Terug naar les ${LESSEN.find((l) => l.id === (terugNaarLes as { id: string }).id)?.nummer ?? ''}` : 'Verzameling'}
            onTerug={() => (terugNaarLes ? history.back() : ga({ naam: 'onderdelen', kaart: null }))}
          />
        )}
      </main>
    </div>
  )
}
