/**
 * Voortgang en voorkeuren, lokaal in de browser. Mag leeg terugkomen (privévenster, geblokkeerde
 * opslag): alles werkt dan gewoon, alleen zonder te onthouden.
 */
import { useCallback, useState } from 'react'

const SLEUTEL = 'stroomlab.voortgang.v1'

export interface Voortgang {
  begrepen: string[]
  verdieping: boolean
  /** Geluidjes op de bouwtafel. */
  geluid: boolean
  /** Lessen die op de bouwtafel helemaal gebouwd zijn. */
  gebouwd: string[]
  /** Per les: welke delen je al bekeken hebt (missie, bouwen, code …). */
  delen: Record<string, string[]>
  /** Per les: wat je bij Onderdelen al klaargelegd hebt. */
  klaargelegd: Record<string, string[]>
  /** De les waar je het laatst mee bezig was, voor "Verder waar je was". */
  laatsteLes: string | null
}

const LEEG: Voortgang = { begrepen: [], verdieping: false, geluid: true, gebouwd: [], delen: {}, klaargelegd: {}, laatsteLes: null }

function lees(): Voortgang {
  try {
    const ruw = localStorage.getItem(SLEUTEL)
    return ruw ? { ...LEEG, ...JSON.parse(ruw) } : LEEG
  } catch {
    return LEEG
  }
}

export function useVoortgang() {
  const [voortgang, zet] = useState<Voortgang>(lees)
  const wijzig = useCallback((f: (v: Voortgang) => Voortgang) => {
    zet((oud) => {
      const nieuw = f(oud)
      try { localStorage.setItem(SLEUTEL, JSON.stringify(nieuw)) } catch { /* niet bewaren is prima */ }
      return nieuw
    })
  }, [])
  return { voortgang, wijzig }
}
