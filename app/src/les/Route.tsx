/** Opzet B · Route: zes haltes, elk deel een eigen rustig scherm, met een vaste haltebalk. */
import type { OpzetProps } from './opzet'

export function Route(p: OpzetProps) {
  return <div>Route {p.deel}</div>
}
