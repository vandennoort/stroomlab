/**
 * Opzet B · Route: de les is een route van zes haltes. Een vaste haltebalk bovenin, en elk deel is
 * een eigen, rustig scherm met een indeling die bij dat deel past. Geen wizard: elke halte is altijd
 * met één tik bereikbaar, en onderaan staat steeds de logische volgende stap.
 */
import { Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { analyseer } from '../model/netten'
import { BreadboardSvg, type Markering } from '../weergave/BreadboardSvg'
import {
  CodeDeel, DELEN, DeelIcoon, MissieDeel, OnderdelenDeel, SchemaBeeld, SnappenDeel, VerderDeel, type DeelId,
} from './delen'
import { Bouwtafel, volgendDeel, type OpzetProps } from './opzet'
import type { LesStaat } from './staat'
import './route.css'

const GEEN: Markering = { netten: new Set(), onderdeel: null }

function vorigDeel(d: DeelId): DeelId | undefined {
  const i = DELEN.findIndex((x) => x.id === d)
  return i > 0 ? DELEN[i - 1].id : undefined
}

/** "Dit ga je maken": het complete breadboard, met de stroom erin. */
function Voorproef({ staat }: { staat: LesStaat }) {
  const { les } = staat
  const analyse = useMemo(() => analyseer(les), [les])
  return (
    <figure className="rt-voorproef">
      <div className="rt-voorproef-doek">
        <BreadboardSvg les={les} analyse={analyse} nieuw={new Set()} stroom markering={GEEN} onMarkeer={() => {}} />
      </div>
      <figcaption>Dit ga je bouwen</figcaption>
    </figure>
  )
}

function Haltebalk({ deel, bezocht, naarDeel }: Pick<OpzetProps, 'deel' | 'bezocht' | 'naarDeel'>) {
  const index = DELEN.findIndex((d) => d.id === deel)
  return (
    <nav className="rt-haltes" aria-label="Haltes van de les">
      <ol style={{ ['--voortgang-getal' as string]: index / (DELEN.length - 1) }}>
        {DELEN.map((d, i) => {
          const nu = d.id === deel
          const geweest = bezocht.has(d.id) && !nu
          return (
            <li key={d.id} className={`${nu ? 'is-nu' : ''}${geweest ? ' is-geweest' : ''}${i < index ? ' is-voorbij' : ''}`}>
              <button onClick={() => naarDeel(d.id)} aria-current={nu ? 'step' : undefined} title={d.vraag}>
                <span className="rt-halte-stip" aria-hidden>{geweest ? '✓' : i + 1}</span>
                <span className="rt-halte-naam">{d.naam}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function Route(p: OpzetProps) {
  const { staat, deel, naarDeel, verdieping } = p
  const { les } = staat
  const volgend = volgendDeel(deel)
  const vorig = vorigDeel(deel)
  const vak = useRef<HTMLElement>(null)

  // Elke halte begint bovenaan.
  useEffect(() => { vak.current?.scrollTo({ top: 0 }) }, [deel])

  // Toetsenbord (laptop): pijltjes wisselen van halte, behalve op de bouwtafel (die heeft eigen pijltjes).
  useEffect(() => {
    if (deel === 'bouwen') return
    const op = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select, button, summary')) return
      if (e.key === 'ArrowRight' && volgend) naarDeel(volgend)
      if (e.key === 'ArrowLeft' && vorig) naarDeel(vorig)
    }
    addEventListener('keydown', op)
    return () => removeEventListener('keydown', op)
  }, [deel, volgend, vorig, naarDeel])

  // Vegen op touch: links/rechts naar de volgende of vorige halte. Niet op de bouwtafel (daar draai
  // je de 3D-tafel mee) en niet als je begint in de code, een schuifje of het schema.
  const veeg = useRef<{ x: number; y: number; t: number } | null>(null)
  const start = (e: React.TouchEvent) => {
    const doel = e.target as HTMLElement
    veeg.current = deel === 'bouwen' || e.touches.length > 1 || doel.closest('input, .ld-code, .ld-schema-doek, .rt-voorproef, details')
      ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() }
  }
  const einde = (e: React.TouchEvent) => {
    const v = veeg.current
    veeg.current = null
    if (!v) return
    const dx = e.changedTouches[0].clientX - v.x
    const dy = e.changedTouches[0].clientY - v.y
    if (Math.abs(dx) < 90 || Math.abs(dx) < Math.abs(dy) * 2 || Date.now() - v.t > 700) return
    if (dx < 0 && volgend) naarDeel(volgend)
    if (dx > 0 && vorig) naarDeel(vorig)
  }

  const verderKnop = volgend && (
    <button className="knop-hoofd" onClick={() => naarDeel(volgend)}>
      Volgende: {DELEN.find((d) => d.id === volgend)!.naam} <span aria-hidden>→</span>
    </button>
  )

  let inhoud: ReactNode
  switch (deel) {
    case 'missie':
      inhoud = (
        <div className="rt-missie">
          <MissieDeel les={les} verdieping={verdieping} />
          <Voorproef staat={staat} />
        </div>
      )
      break
    case 'onderdelen':
      inhoud = <OnderdelenDeel les={les} begrepen={p.begrepen} onKaart={p.onKaart} />
      break
    case 'bouwen':
      inhoud = (
        <Suspense fallback={<div className="tafel tafel--laden">Bouwtafel laden…</div>}>
          <Bouwtafel staat={staat} verdieping={verdieping} onGebouwd={p.onGebouwd}
            naKlaar={{ label: 'Snappen hoe het werkt', actie: () => naarDeel('snappen') }} />
        </Suspense>
      )
      break
    case 'snappen':
      inhoud = <SnappenDeel staat={staat} verdieping={verdieping} />
      break
    case 'code':
      inhoud = <CodeDeel staat={staat} verdieping={verdieping} naast={<SchemaBeeld staat={staat} verdieping={verdieping} uitleg={false} />} />
      break
    case 'verder':
      inhoud = <VerderDeel les={les} volgende={p.volgende} onVolgende={p.onVolgende} onOverzicht={p.onOverzicht} />
      break
  }

  const huidige = DELEN.find((d) => d.id === deel)!

  return (
    <div className={`rt rt--${deel}`}>
      <header className="rt-kop">
        <div className="rt-kop-rij">
          <button className="rt-terug" onClick={p.onOverzicht}><span aria-hidden>←</span> Lessen</button>
          <div className="rt-les">
            <span className="rt-les-nr">Les {les.nummer}</span>
            <span className="rt-les-titel">{les.titel}</span>
          </div>
          <div className="rt-kop-acties">
            <button className={`rt-diepte${verdieping ? ' is-aan' : ''}`} aria-pressed={verdieping} onClick={() => p.zetVerdieping(!verdieping)}>
              <span className="rt-schakel" aria-hidden /> Verdieping
            </button>
            <div className="rt-wissel">{p.wissel}</div>
          </div>
        </div>
        <Haltebalk deel={deel} bezocht={p.bezocht} naarDeel={naarDeel} />
      </header>

      <main ref={vak} className="rt-vak" onTouchStart={start} onTouchEnd={einde}>
        <div key={deel} className="rt-scherm">
          {inhoud}
        </div>
      </main>

      {deel !== 'bouwen' && (
        <footer className="rt-voet">
          <div className="rt-voet-binnen">
            {vorig ? (
              <button className="knop-rand" onClick={() => naarDeel(vorig)}><span aria-hidden>←</span> {DELEN.find((d) => d.id === vorig)!.naam}</button>
            ) : <span />}
            <span className="rt-voet-waar"><DeelIcoon id={deel} /> {huidige.vraag}</span>
            {verderKnop ?? (p.volgende
              ? <button className="knop-hoofd" onClick={p.onVolgende}>Volgende les <span aria-hidden>→</span></button>
              : <button className="knop-hoofd" onClick={p.onOverzicht}>Alle lessen</button>)}
          </div>
        </footer>
      )}
    </div>
  )
}
