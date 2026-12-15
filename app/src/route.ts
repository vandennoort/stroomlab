/**
 * Adressen in de app, via de hash (`#/les/2.1-hallo-led/code`). Dan doen de terugknop en de
 * veeg-terug op de iPad wat je verwacht, en kun je een les of een deel direct openen.
 */
import { useEffect, useState } from 'react'

export type Route =
  | { naam: 'overzicht' }
  | { naam: 'les'; id: string; deel: string | null }
  | { naam: 'onderdelen'; kaart: string | null }
  | { naam: 'werk'; id: string | null }
  /** Prototypes van de lespagina om te vergelijken: `#/proto/a/2.4-schuifregister`. */
  | { naam: 'proto'; variant: string; id: string | null }

export function leesRoute(hash = location.hash): Route {
  const [soort, a, b] = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent)
  if (soort === 'les' && a) return { naam: 'les', id: a, deel: b || null }
  if (soort === 'onderdelen') return { naam: 'onderdelen', kaart: a || null }
  if (soort === 'werk') return { naam: 'werk', id: a || null }
  if (soort === 'proto') return { naam: 'proto', variant: a || 'a', id: b || null }
  return { naam: 'overzicht' }
}

export function pad(r: Route): string {
  switch (r.naam) {
    case 'overzicht': return '#/'
    case 'les': return `#/les/${r.id}${r.deel ? `/${r.deel}` : ''}`
    case 'onderdelen': return `#/onderdelen${r.kaart ? `/${r.kaart}` : ''}`
    case 'werk': return `#/werk${r.id ? `/${r.id}` : ''}`
    case 'proto': return `#/proto/${r.variant}${r.id ? `/${r.id}` : ''}`
  }
}

/** Ga ergens heen. `vervang` voor wisselen binnen een les, zodat terug niet elk deel afloopt. */
export function ga(r: Route, vervang = false) {
  const nieuw = pad(r)
  if (location.hash === nieuw) return
  if (vervang) history.replaceState(null, '', nieuw)
  else history.pushState(null, '', nieuw)
  dispatchEvent(new HashChangeEvent('hashchange'))
}

export function useRoute(): Route {
  const [route, zet] = useState(() => leesRoute())
  useEffect(() => {
    const op = () => zet(leesRoute())
    addEventListener('hashchange', op)
    addEventListener('popstate', op)
    return () => { removeEventListener('hashchange', op); removeEventListener('popstate', op) }
  }, [])
  return route
}
