/** Bouwstenen voor de speeltuinen: het kader met tekening, bediening en uitkomst, en wat er vaak in terugkomt. */
import type { PointerEvent, ReactNode } from 'react'
import { t } from '../../taal'
import { Knop } from '../../ui/Knop'
import { Segment, type Optie } from '../../ui/Segment'
import { KitTekening } from '../../weergave/KitPlaatje'
import { stroomDuur } from '../../model/elektriciteit'

export type Toon = 'aan' | 'onder' | 'dicht' | 'gevaar'

/** `meting`: het grote getal links in de uitkomst, met eventueel een eenheid. */
export function Speeltuin({ label, children, bediening, meting, eenheid, toon = 'onder', tekst }: {
  label: string
  children: ReactNode
  bediening?: ReactNode
  meting: string
  eenheid?: string
  toon?: Toon
  tekst: string
}) {
  return (
    <div className="speeltuin">
      <svg viewBox="0 0 540 220" className="speeltuin-svg" role="group" aria-label={label}>{children}</svg>
      {bediening && <div className="speeltuin-bediening">{bediening}</div>}
      <div className={`speeltuin-status speeltuin-status--${toon}`} aria-live="polite">
        <span className="meting"><strong>{meting}</strong>{eenheid && ` ${eenheid}`}</span>
        <p>{tekst}</p>
      </div>
    </div>
  )
}

export function Schuif({ label, toont, waarde, zet, min, max, stap = 1, schaal }: {
  label: string
  /** De waarde zoals je hem leest, met eenheid. */
  toont: string
  waarde: number
  zet(v: number): void
  min: number
  max: number
  stap?: number
  schaal?: [string, string]
}) {
  return (
    <label className="schuif">
      <span className="schuif-kop"><span>{label}</span><strong>{toont}</strong></span>
      <input type="range" min={min} max={max} step={stap} value={waarde} aria-valuetext={toont} onChange={(e) => zet(Number(e.target.value))} />
      {schaal && <span className="schuif-schaal"><span>{schaal[0]}</span><span>{schaal[1]}</span></span>}
    </label>
  )
}

/** Een rij keuzes en knoppen naast elkaar. */
export function Rij({ children }: { children: ReactNode }) {
  return <div className="sr-knoppen">{children}</div>
}

/** Een keuze met het label ervoor. */
export function Keuze<T extends string>({ naam, waarde, opties, zet }: { naam: string; waarde: T; opties: Optie<NoInfer<T>>[]; zet(v: NoInfer<T>): void }) {
  return <div className="sp-keuze"><span className="sr-label">{naam}</span><Segment naam={naam} waarde={waarde} opties={opties} onKies={zet} /></div>
}

/** Aan of uit, als keuze. */
export function AanUit({ naam, aan, zet, woorden = [t.speeltuin.aan, t.speeltuin.uit] }: { naam: string; aan: boolean; zet(v: boolean): void; woorden?: [string, string] }) {
  return <Keuze naam={naam} waarde={aan ? 'ja' : 'nee'} zet={(v) => zet(v === 'ja')} opties={[{ id: 'ja', label: woorden[0] }, { id: 'nee', label: woorden[1] }]} />
}

/** Een knop die alleen werkt zolang je hem vasthoudt, met de muis, vinger of spatiebalk. */
export function Houd({ aan, zet, children }: { aan: boolean; zet(v: boolean): void; children: ReactNode }) {
  const los = () => zet(false)
  return (
    <Knop soort="hoofd" aan={aan} style={{ touchAction: 'none' }} onPointerDown={() => zet(true)} onPointerUp={los} onPointerLeave={los} onPointerCancel={los} onBlur={los}
      onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); zet(true) } }} onKeyUp={los}>{children}</Knop>
  )
}

/** De tekening van een onderdeel uit de kit, op een licht vlakje. `b`: breedte; de hoogte volgt. */
export function Onderdeel({ sleutel, x, y, b = 120, draai }: { sleutel: string; x: number; y: number; b?: number; draai?: number }) {
  const h = (b * 48) / 64
  return (
    <g transform={`translate(${x},${y})`}>
      <rect width={b} height={h} rx="10" fill="#eceae4" />
      <g transform={`scale(${b / 64})${draai ? ` rotate(${draai} 32 24)` : ''}`}><KitTekening sleutel={sleutel} /></g>
    </g>
  )
}

/** Blokje met een pinnaam en wat erop staat. */
export function Pin({ x, y, naam, waarde, b = 72, aan }: { x: number; y: number; naam: string; waarde?: string; b?: number; aan?: boolean }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <rect width={b} height="48" rx="10" className={`kring-blok${aan ? ' sp-blok--aan' : ''}`} />
      <text x={b / 2} y={waarde ? 20 : 29} className="kring-blok-tekst">{naam}</text>
      {waarde && <text x={b / 2} y="38" className="kring-blok-waarde">{waarde}</text>}
    </g>
  )
}

/** Een draad, met lopende stroom als `mA` boven 0 is. */
export function Kring({ pad, mA = 0 }: { pad: string; mA?: number }) {
  return (
    <>
      <path d={pad} className="kring-draad" />
      {mA > 0 && <path d={pad} className="kring-stroom" style={{ animationDuration: `${stroomDuur(mA)}s` }} />}
    </>
  )
}

export function Label({ x, y, children, links }: { x: number; y: number; children: ReactNode; links?: boolean }) {
  return <text x={x} y={y} className="kring-label" style={links ? { textAnchor: 'start' } : undefined}>{children}</text>
}

/** Meter van 0 tot 1, met een grens als die ertoe doet. */
export function Meter({ x, y, b, deel, naam, waarde, grens }: { x: number; y: number; b: number; deel: number; naam: string; waarde: string; grens?: number }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <text x="0" y="-8" className="kring-label" style={{ textAnchor: 'start' }}>{naam}</text>
      <text x={b} y="-8" className="kring-blok-waarde" style={{ textAnchor: 'end' }}>{waarde}</text>
      <rect width={b} height="12" rx="6" className="sp-baan" />
      <rect width={Math.max(0, Math.min(1, deel)) * b} height="12" rx="6" className="sp-vulling" />
      {grens !== undefined && <line x1={grens * b} x2={grens * b} y1="-4" y2="16" className="sp-grens" />}
    </g>
  )
}

/** Digitaal signaal als lijn: `stukken` zijn [hoog, breedte]. */
export function golf(stukken: [boolean, number][], x: number, onder: number, hoogte: number): string {
  let d = `M${x},${onder}`
  for (const [hoog, b] of stukken) { x += b; d += ` V${hoog ? onder - hoogte : onder} H${x}` }
  return `${d} V${onder}`
}

/** Plek van de aanwijzer in eenheden van de tekening. */
export function plekIn(e: PointerEvent<SVGElement>): { x: number; y: number } {
  const svg = e.currentTarget.ownerSVGElement ?? (e.currentTarget as unknown as SVGSVGElement)
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
  return { x: p.x, y: p.y }
}

export const getal = t.getal
/** Wat de ESP32 leest bij deze spanning: 0–4095. */
export const adc = (volt: number) => Math.round((Math.max(0, Math.min(3.3, volt)) / 3.3) * 4095)
export const ohmTekst = (ohm: number) => (ohm >= 1000 ? `${getal(ohm / 1000, ohm >= 100_000 ? 0 : 1)} kΩ` : `${Math.round(ohm)} Ω`)
