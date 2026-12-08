/**
 * De staat van één les, gedeeld door alle delen van de lespagina: bouwtafel, schema en code.
 * Zet je in de code de knippertijd korter, dan knippert de LED op de tafel en in het schema mee.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { tikDuur, type StroomModus } from '../model/simulatie'
import { metWaarden } from '../model/speelknoppen'
import type { BordPin, Les } from '../model/types'

export type BouwFase = 'tonen' | 'vallen' | 'controle'

/** Wat er oplicht omdat je naar een coderegel kijkt. */
export interface Uitlichting {
  pinnen: BordPin[]
  stroompad: boolean
}

export interface LesStaat {
  /** De les zoals hij nu is: met de waarden van de speelknoppen verwerkt. */
  les: Les
  /** De les zoals in het bouwbestand. */
  basis: Les

  modus: StroomModus
  zetModus(m: StroomModus): void
  tik: number
  ingedrukt: Set<string>
  druk(id: string, aan: boolean): void

  /** Bouwtafel: bij welke stap ben je, en in welke fase. `stap === aantal stappen` is klaar. */
  stap: number
  fase: BouwFase
  zetBouw(stap: number, fase: BouwFase): void

  waarden: number[]
  zetWaarde(i: number, v: number): void
  herstelWaarden(): void

  uitgelicht: Uitlichting | null
  zetUitgelicht(u: Uitlichting | null): void
}

export function useLesStaat(basis: Les): LesStaat {
  const [modus, setModus] = useState<StroomModus>('code')
  const [tik, setTik] = useState(0)
  const [ingedrukt, setIngedrukt] = useState<Set<string>>(() => new Set())
  const [bouw, setBouw] = useState<{ stap: number; fase: BouwFase }>({ stap: 0, fase: 'tonen' })
  const [waarden, setWaarden] = useState<number[]>(() => (basis.code.speelknoppen ?? []).map((k) => k.waarde))
  const [uitgelicht, zetUitgelicht] = useState<Uitlichting | null>(null)

  const les = useMemo(() => metWaarden(basis, waarden), [basis, waarden])

  // De klok van "Zoals de code": knipperen, of de volgende waarde voor de chip.
  useEffect(() => {
    if (modus !== 'code') return
    const duur = tikDuur(les, tik)
    if (duur === null) return
    const t = setTimeout(() => setTik((n) => n + 1), duur)
    return () => clearTimeout(t)
  }, [les, modus, tik])

  const zetModus = useCallback((m: StroomModus) => { setModus(m); setTik(0) }, [])
  const druk = useCallback((id: string, aan: boolean) => {
    setIngedrukt((oud) => {
      if (oud.has(id) === aan) return oud
      const nieuw = new Set(oud)
      if (aan) nieuw.add(id)
      else nieuw.delete(id)
      return nieuw
    })
  }, [])
  const zetBouw = useCallback((stap: number, fase: BouwFase) => setBouw({ stap, fase }), [])
  const zetWaarde = useCallback((i: number, v: number) => setWaarden((oud) => oud.map((w, j) => (j === i ? v : w))), [])
  const herstelWaarden = useCallback(() => setWaarden((basis.code.speelknoppen ?? []).map((k) => k.waarde)), [basis])

  return {
    les, basis, modus, zetModus, tik, ingedrukt, druk,
    stap: bouw.stap, fase: bouw.fase, zetBouw,
    waarden, zetWaarde, herstelWaarden, uitgelicht, zetUitgelicht,
  }
}
