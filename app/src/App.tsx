import { lazy, Suspense, useCallback, useEffect, useRef } from 'react'
import { KAARTEN, gebruiktIn } from './kaarten'
import { LESSEN } from './lessen'
import { ga, pad, useRoute, type Route } from './route'
import { t } from './taal'
import { useSchuifblok } from './ui/schuifblok'
import { useVoortgang } from './voortgang'
import { Controleweergave } from './weergave/Controleweergave'
import { Kaart } from './weergave/Kaart'
import { Lessenoverzicht } from './weergave/Lessenoverzicht'
import { Verzameling } from './weergave/Verzameling'

const Lespagina = lazy(() => import('./les/Lespagina').then((m) => ({ default: m.Lespagina })))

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

  // De les vult het hele scherm: eigen kopbalk, geen app-balk.
  if (route.naam === 'les') {
    const les = LESSEN.find((l) => l.id === route.id)
    if (les) return <Suspense fallback={null}><Lespagina key={les.id} les={les} deel={route.deel} voortgang={voortgang} wijzig={wijzig} /></Suspense>
  }

  const terugNaarLes = vorige.current?.naam === 'les' ? vorige.current : null
  const werkLes = route.naam === 'werk' ? LESSEN.find((l) => l.id === route.id) ?? LESSEN[0] : null

  return (
    <div className={`pagina${route.naam === 'werk' ? ' pagina--breed' : ''}`}>
      <header className="balk">
        <button className="merk merk-knop" onClick={() => ga({ naam: 'overzicht' })}>
          <span className="merk-teken" aria-hidden />
          <span>{t.app.naam}</span>
        </button>
        <Hoofdnav nu={route.naam === 'onderdelen' ? 'onderdelen' : route.naam === 'werk' ? null : 'overzicht'} />
        <span className="balk-ruimte" />
      </header>

      <main>
        {(route.naam === 'overzicht' || route.naam === 'les') && (
          <Lessenoverzicht voortgang={voortgang} onOpen={(id) => ga({ naam: 'les', id, deel: null })} onWerk={() => ga({ naam: 'werk', id: null })} />
        )}

        {werkLes && (
          <>
            <div className="intro">
              <p className="bovenschrift">{t.app.werkmenuBoven(werkLes.nummer)}</p>
              <h1>{t.app.controleweergave}</h1>
              <p className="intro-tekst">{t.app.controleUitleg}</p>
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
          <Verzameling begrepen={voortgang.begrepen} onOpen={(sleutel) => ga({ naam: 'onderdelen', kaart: sleutel })} />
        )}

        {kaart && (
          <Kaart
            key={kaart.sleutel}
            kaart={kaart}
            lessen={gebruiktIn(kaart.sleutel, LESSEN)}
            verdieping={voortgang.verdieping}
            begrepen={voortgang.begrepen.includes(kaart.sleutel)}
            onVerdieping={(aan) => wijzig((v) => ({ ...v, verdieping: aan }))}
            onBegrepen={markeerBegrepen}
            terugNaar={terugNaarLes ? t.app.terugNaarLes(LESSEN.find((l) => l.id === (terugNaarLes as { id: string }).id)?.nummer ?? '') : t.app.verzameling}
            onTerug={() => (terugNaarLes ? history.back() : ga({ naam: 'onderdelen', kaart: null }))}
          />
        )}
      </main>
    </div>
  )
}

/** Lessen of Onderdelen, met hetzelfde schuivende blok als de keuzes in de app. */
function Hoofdnav({ nu }: { nu: 'overzicht' | 'onderdelen' | null }) {
  const { houder, blok } = useSchuifblok<HTMLDivElement>(nu)
  const knop = (id: 'overzicht' | 'onderdelen', label: string, naar: Route) => (
    <button type="button" className="k k--stil" data-actief={nu === id} aria-current={nu === id ? 'page' : undefined} onClick={() => ga(naar)}>{label}</button>
  )
  return (
    <nav className="balkje" aria-label={t.app.hoofdmenu}>
      <div ref={houder} className="segm">
        <span ref={blok} className="segm-blok" aria-hidden />
        {knop('overzicht', t.app.lessen, { naam: 'overzicht' })}
        {knop('onderdelen', t.app.onderdelen, { naam: 'onderdelen', kaart: null })}
      </div>
    </nav>
  )
}
