import type { KeyboardEvent, ReactNode } from 'react'
import { Icoon, type IcoonNaam } from './Icoon'
import { useSchuifblok } from './schuifblok'

export interface Optie<T extends string> {
  id: T
  label: string
  icoon?: IcoonNaam
  /** Alleen het icoon tonen; het label wordt de tip. */
  kaal?: boolean
  tip?: string
  toets?: string
  extra?: ReactNode
}

/** Eén keuze uit een paar. Pijltjes wisselen, en het blok schuift mee. `null`: niets gekozen. */
export function Segment<T extends string>({ naam, waarde, opties, onKies, className }: {
  /** Naam voor schermlezers. */
  naam: string
  waarde: T | null
  opties: Optie<T>[]
  onKies(id: T): void
  className?: string
}) {
  const { houder, blok } = useSchuifblok<HTMLDivElement>(waarde)
  const i = opties.findIndex((o) => o.id === waarde)
  const toets = (e: KeyboardEvent<HTMLDivElement>) => {
    const stap = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!stap) return
    e.preventDefault()
    e.stopPropagation()
    const knoppen = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')]
    const nu = knoppen.indexOf(document.activeElement as HTMLButtonElement)
    const doel = (nu + stap + opties.length) % opties.length
    knoppen[doel].focus()
    onKies(opties[doel].id)
  }
  return (
    <div ref={houder} className={`segm${className ? ` ${className}` : ''}`} role="radiogroup" aria-label={naam} onKeyDown={toets}>
      <span ref={blok} className="segm-blok" aria-hidden />
      {opties.map((o, j) => (
        <button key={o.id} type="button" role="radio" aria-checked={o.id === waarde} tabIndex={j === Math.max(0, i) ? 0 : -1} data-actief={o.id === waarde}
          className={`k k--stil${o.kaal ? ' k--icoon' : ''}`} aria-label={o.label}
          data-tip={o.tip ?? (o.kaal ? o.label : undefined)} data-toets={o.toets} onClick={() => onKies(o.id)}>
          {o.icoon && <Icoon naam={o.icoon} />}
          {!o.kaal && <span className="k-label">{o.label}</span>}
          {o.extra}
        </button>
      ))}
    </div>
  )
}
