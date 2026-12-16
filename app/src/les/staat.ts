/**
 * De staat van één les, gedeeld door alle delen van de lespagina: bouwtafel, schema en code.
 * Zet je in de code de knippertijd korter, dan knippert de LED op de tafel en in het schema mee.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { tikDuur, type StroomModus } from '../model/simulatie'
import { metWaarden } from '../model/speelknoppen'
import type { BordPin, Les } from '../model/types'

export type CodeVersie = 'boek' | 'eigen'

const EIGEN_SLEUTEL = 'stroomlab.eigencode.v1'

/** Jouw versies van de code, per les, lokaal in de browser. Lukt bewaren niet, dan werkt alles gewoon. */
function leesEigen(lesId: string): string | null {
  try { return (JSON.parse(localStorage.getItem(EIGEN_SLEUTEL) ?? '{}') as Record<string, string>)[lesId] ?? null } catch { return null }
}
function bewaarEigen(lesId: string, code: string | null) {
  try {
    const alles = JSON.parse(localStorage.getItem(EIGEN_SLEUTEL) ?? '{}') as Record<string, string>
    if (code === null) delete alles[lesId]
    else alles[lesId] = code
    localStorage.setItem(EIGEN_SLEUTEL, JSON.stringify(alles))
  } catch { /* niet bewaren is prima */ }
}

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

  /** Je werkt aan jouw versie van de code: de tafel houdt zich dan stil. */
  schrijft: boolean

  modus: StroomModus
  zetModus(m: StroomModus): void
  tik: number
  ingedrukt: Set<string>
  druk(id: string, aan: boolean): void
  /** De stand van de sensoren (`id.sleutel` → waarde), zie hardware/sensoren.ts. */
  sensoren: Map<string, number>
  zetSensor(sleutel: string, waarde: number): void

  /** Bouwtafel: bij welke stap ben je, en in welke fase. `stap === aantal stappen` is klaar. */
  stap: number
  fase: BouwFase
  zetBouw(stap: number, fase: BouwFase): void

  waarden: number[]
  zetWaarde(i: number, v: number): void
  herstelWaarden(): void

  uitgelicht: Uitlichting | null
  zetUitgelicht(u: Uitlichting | null): void

  /** Welke code je ziet en draait: die uit het boek (met de schuifjes) of jouw eigen versie. */
  versie: CodeVersie
  zetVersie(v: CodeVersie): void
  /** Jouw versie, of `null` als je nog niets zelf hebt aangepast. */
  eigen: string | null
  zetEigen(code: string): void
  /** Maak jouw versie: een kopie van de code uit het boek, met de waarden van de schuifjes erin. */
  maakEigen(): void
  /** Gooi jouw versie weg en ga terug naar het boek. */
  naarBoek(): void
  /** De code die Run naar de ESP32 stuurt: wat je nu ziet. */
  actieveCode: string
}

/** `inCode`: staat het deel Code open? Dan gaat de stroom eraf zolang je aan jouw versie werkt. */
export function useLesStaat(basis: Les, inCode: boolean): LesStaat {
  const [modus, setModus] = useState<StroomModus>('code')
  const [tik, setTik] = useState(0)
  const [ingedrukt, setIngedrukt] = useState<Set<string>>(() => new Set())
  const [sensoren, setSensoren] = useState<Map<string, number>>(() => new Map())
  const [bouw, setBouw] = useState<{ stap: number; fase: BouwFase }>({ stap: 0, fase: 'tonen' })
  const [waarden, setWaarden] = useState<number[]>(() => (basis.code.speelknoppen ?? []).map((k) => k.waarde))
  const [uitgelicht, zetUitgelicht] = useState<Uitlichting | null>(null)
  const [eigen, setEigen] = useState<string | null>(() => leesEigen(basis.id))
  const [versie, zetVersieRuw] = useState<CodeVersie>(() => (leesEigen(basis.id) !== null ? 'eigen' : 'boek'))

  const les = useMemo(() => metWaarden(basis, waarden), [basis, waarden])

  // Schrijf je aan jouw versie, dan gaat de stroom van de schakeling: geen animaties die afleiden.
  // Daarna komt terug wat er stond, tenzij je hem intussen zelf weer aanzette.
  const schrijft = inCode && versie === 'eigen' && eigen !== null
  const [schreef, setSchreef] = useState(false)
  const [modusErvoor, setModusErvoor] = useState<StroomModus>('code')
  if (schrijft !== schreef) {
    setSchreef(schrijft)
    if (schrijft) { setModusErvoor(modus); setModus('uit') }
    else if (modus === 'uit') setModus(modusErvoor)
  }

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
  const zetSensor = useCallback((sleutel: string, waarde: number) => setSensoren((oud) => new Map(oud).set(sleutel, waarde)), [])
  const zetBouw = useCallback((stap: number, fase: BouwFase) => setBouw({ stap, fase }), [])
  const zetWaarde = useCallback((i: number, v: number) => setWaarden((oud) => oud.map((w, j) => (j === i ? v : w))), [])
  const herstelWaarden = useCallback(() => setWaarden((basis.code.speelknoppen ?? []).map((k) => k.waarde)), [basis])

  const zetEigen = useCallback((code: string) => { setEigen(code); bewaarEigen(basis.id, code) }, [basis.id])
  const maakEigen = useCallback(() => {
    setEigen((oud) => {
      const code = oud ?? les.code.bron
      bewaarEigen(basis.id, code)
      return code
    })
    zetVersieRuw('eigen')
  }, [basis.id, les.code.bron])
  const zetVersie = useCallback((v: CodeVersie) => (v === 'eigen' ? maakEigen() : zetVersieRuw('boek')), [maakEigen])
  const naarBoek = useCallback(() => { setEigen(null); bewaarEigen(basis.id, null); zetVersieRuw('boek') }, [basis.id])
  const actieveCode = versie === 'eigen' && eigen !== null ? eigen : les.code.bron

  return {
    les, basis, schrijft, modus, zetModus, tik, ingedrukt, druk, sensoren, zetSensor,
    stap: bouw.stap, fase: bouw.fase, zetBouw,
    waarden, zetWaarde, herstelWaarden, uitgelicht, zetUitgelicht,
    versie, zetVersie, eigen, zetEigen, maakEigen, naarBoek, actieveCode,
  }
}
