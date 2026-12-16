/** Een genummerd, aanklikbaar herkenpunt in een tekening. */
import type { Herkenpunt } from '../../model/kaart'

export interface TekeningProps {
  punten: Herkenpunt[]
  actief: string | null
  onKies: (id: string) => void
}

export function Punt({ id, x, y, punten, actief, onKies }: TekeningProps & { id: string; x: number; y: number }) {
  const i = punten.findIndex((p) => p.id === id)
  if (i < 0) return null
  const aan = actief === id
  return (
    <g className={`herkenpunt${aan ? ' herkenpunt--actief' : ''}`} transform={`translate(${x},${y})`} onClick={() => onKies(id)} role="button" tabIndex={0} aria-label={punten[i].label}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onKies(id)}>
      <circle r="16" className="herkenpunt-golf" />
      <circle r="11" className="herkenpunt-stip" />
      <text y="4">{i + 1}</text>
    </g>
  )
}
