/**
 * Opzet A · Werkbank: de 3D-tafel is altijd het hart en vult het scherm. De andere delen schuiven er
 * als paneel naast (niet eroverheen), zodat je bij de uitleg, het schema en de code altijd ziet wat
 * er in de schakeling gebeurt. Bouwen heeft geen paneel: dan is de tafel met zijn bouwkaart alles.
 */
import { bordje, useBordje } from '../bordje/bordje'
import { Suspense, useEffect, useRef } from 'react'
import { ga } from '../route'
import { CodeDeel, DELEN, DeelIcoon, MissieDeel, OnderdelenDeel, SnappenDeel, VerderDeel, type DeelId } from './delen'
import { Bouwtafel, volgendDeel, type OpzetProps } from './opzet'
import './werkbank.css'

const VOLGENDE_LABEL: Partial<Record<DeelId, string>> = {
  missie: 'Wat heb je nodig?',
  onderdelen: 'Begin met bouwen',
  snappen: 'Naar de code',
  code: 'Zelf uitproberen',
}

export function Werkbank(p: OpzetProps) {
  const { staat, deel, naarDeel, verdieping } = p
  const { les } = staat
  const paneelOpen = deel !== 'bouwen'
  const aantal = les.bouwstappen.length
  const bouwStatus = staat.stap >= aantal ? '✓' : `${staat.stap + 1}/${aantal}`
  const paneelRef = useRef<HTMLDivElement>(null)

  // Ander deel: paneel weer bovenaan.
  useEffect(() => { paneelRef.current?.scrollTo({ top: 0 }) }, [deel])

  // Laptop: 1–6 springt naar een deel (de tafel gebruikt pijltjes, Enter, r en h).
  useEffect(() => {
    const op = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as HTMLElement).closest('input, select, textarea')) return
      const i = Number(e.key) - 1
      if (i >= 0 && i < DELEN.length) naarDeel(DELEN[i].id)
      if (e.key === 'Escape' && paneelOpen) naarDeel('bouwen')
    }
    addEventListener('keydown', op)
    return () => removeEventListener('keydown', op)
  }, [naarDeel, paneelOpen])

  const volgende = volgendDeel(deel)
  const actie = volgende && VOLGENDE_LABEL[deel] ? (
    <button className="knop-hoofd" onClick={() => naarDeel(volgende)}>{VOLGENDE_LABEL[deel]} <span aria-hidden>→</span></button>
  ) : undefined

  const paneel = (() => {
    switch (deel) {
      case 'missie': return <MissieDeel les={les} verdieping={verdieping} compact actie={actie} />
      case 'onderdelen': return <OnderdelenDeel les={les} begrepen={p.begrepen} compact onKaart={p.onKaart} actie={actie} />
      case 'snappen': return <SnappenDeel staat={staat} verdieping={verdieping} compact actie={actie} />
      case 'code': return <CodeDeel staat={staat} verdieping={verdieping} compact actie={actie} />
      case 'verder': return <VerderDeel les={les} compact volgende={p.volgende} onVolgende={p.onVolgende} onOverzicht={p.onOverzicht} />
      default: return null
    }
  })()
  const deelInfo = DELEN.find((d) => d.id === deel)!

  return (
    <div className={`wb wb--${deel}${paneelOpen ? ' wb--paneel' : ''}`}>
      <header className="wb-kop">
        <button className="wb-terug" onClick={() => ga({ naam: 'overzicht' })}>
          <span aria-hidden>←</span> Lessen
        </button>
        <div className="wb-titel">
          <span className="wb-nummer">{les.nummer}</span>
          <span className="wb-naam">{les.titel}</span>
        </div>
        <div className="wb-kop-rechts">
          <EspKnop code={staat.les.code.bron} />
          <button className={`wb-diepte${verdieping ? ' aan' : ''}`} aria-pressed={verdieping} onClick={() => p.zetVerdieping(!verdieping)}>
            <span className="wb-schakel" aria-hidden /> Verdieping
          </button>
        </div>
      </header>

      <div className="wb-romp">
        <nav className="wb-rail" aria-label="Delen van de les">
          {DELEN.map((d, i) => {
            const actief = d.id === deel
            return (
              <button key={d.id} className={`wb-rail-knop${actief ? ' actief' : ''}${p.bezocht.has(d.id) && !actief ? ' bezocht' : ''}`}
                aria-current={actief ? 'page' : undefined} onClick={() => naarDeel(d.id)} title={`${i + 1} · ${d.vraag}`}>
                <DeelIcoon id={d.id} />
                <span className="wb-rail-naam">{d.naam}</span>
                {d.id === 'bouwen' && <span className={`wb-rail-badge${staat.stap >= aantal ? ' klaar' : ''}`}>{bouwStatus}</span>}
              </button>
            )
          })}
        </nav>

        <main className="wb-tafelvak">
          <Suspense fallback={<div className="wb-laden">Bouwtafel laden…</div>}>
            <Bouwtafel staat={staat} verdieping={verdieping} onGebouwd={p.onGebouwd}
              naKlaar={{ label: 'Snap hoe het werkt', actie: () => naarDeel('snappen') }} />
          </Suspense>
          {paneelOpen && (
            <button className="wb-bouwpil" onClick={() => naarDeel('bouwen')}>
              <DeelIcoon id="bouwen" />
              {staat.stap >= aantal ? 'Naar de tafel' : `Verder bouwen ${staat.stap + 1}/${aantal}`}
            </button>
          )}
        </main>

        <aside className="wb-paneel" aria-label={deelInfo.naam} aria-hidden={!paneelOpen} inert={!paneelOpen}>
          <div className="wb-paneel-kop">
            <span className="wb-paneel-naam"><DeelIcoon id={deel} />{deelInfo.naam}</span>
            <button className="wb-sluit" onClick={() => naarDeel('bouwen')} aria-label="Paneel sluiten, terug naar de tafel">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <div className="wb-paneel-inhoud" ref={paneelRef}>
            {paneel}
          </div>
        </aside>
      </div>
    </div>
  )
}

/** In de kopbalk: verbinden, en daarna vanuit elk deel de code starten of stoppen. */
function EspKnop({ code }: { code: string }) {
  const b = useBordje()
  if (b.status === 'niet-ondersteund') return null
  if (b.status === 'los' || b.status === 'verbinden')
    return <button className="wb-esp" onClick={() => void bordje.verbind()} disabled={b.status === 'verbinden'}><i aria-hidden /> Verbind ESP32</button>
  if (b.status === 'draait')
    return <button className="wb-esp wb-esp--draait" onClick={() => void bordje.stop()} title="Stop de code op je ESP32"><i aria-hidden /> ■ Stop</button>
  return <button className="wb-esp wb-esp--aan" onClick={() => void bordje.run(code)} disabled={b.status === 'bezig'} title="Zet deze code op je ESP32 en start hem"><i aria-hidden /> ▶ Run op ESP32</button>
}
