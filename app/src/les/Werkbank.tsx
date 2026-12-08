/** Opzet A · Werkbank: de 3D-tafel is altijd het hart; de andere delen schuiven er als paneel naast. */
import type { OpzetProps } from './opzet'

export function Werkbank(p: OpzetProps) {
  return <div>Werkbank {p.deel}</div>
}
