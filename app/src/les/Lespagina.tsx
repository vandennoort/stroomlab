/**
 * De lespagina: alles van één les op één plek. Twee opzetten om te vergelijken:
 *  - Werkbank: de 3D-tafel is altijd het hart, de andere delen schuiven er als paneel naast.
 *  - Route:    zes haltes, elk deel een eigen rustig scherm, met een vaste haltebalk.
 * De staat (stroom, knoppen, bouwstap, speelknoppen) is gedeeld, dus wisselen kost niets.
 */
import { useCallback, useEffect, type ComponentType } from 'react'
import { volgendeLes } from '../lessen/overzicht'
import type { Les } from '../model/types'
import { ga } from '../route'
import type { Voortgang } from '../voortgang'
import { isDeel, type DeelId } from './delen'
import type { OpzetProps } from './opzet'
import { useLesStaat } from './staat'
import { Route } from './Route'
import { Werkbank } from './Werkbank'

const OPZETTEN: Record<Voortgang['opzet'], ComponentType<OpzetProps>> = { werkbank: Werkbank, route: Route }

export function Lespagina({ les, deel: deelUitRoute, voortgang, wijzig }: {
  les: Les
  deel: string | null
  voortgang: Voortgang
  wijzig(f: (v: Voortgang) => Voortgang): void
}) {
  const staat = useLesStaat(les)
  const deel: DeelId = isDeel(deelUitRoute) ? deelUitRoute : 'missie'
  const bezocht = new Set((voortgang.delen[les.id] ?? []).filter(isDeel))

  // Onthoud waar je was: deze les, en dit deel als bekeken.
  useEffect(() => {
    wijzig((v) => {
      const al = v.delen[les.id] ?? []
      if (v.laatsteLes === les.id && al.includes(deel)) return v
      return { ...v, laatsteLes: les.id, delen: { ...v.delen, [les.id]: al.includes(deel) ? al : [...al, deel] } }
    })
  }, [les.id, deel, wijzig])

  const naarDeel = useCallback((d: DeelId) => ga({ naam: 'les', id: les.id, deel: d === 'missie' ? null : d }, true), [les.id])
  const volgende = volgendeLes(les.id)
  const Opzet = OPZETTEN[voortgang.opzet]

  const wissel = (
    <div className="segment opzet-wissel" role="radiogroup" aria-label="Opzet van de lespagina">
      {(['werkbank', 'route'] as const).map((o) => (
        <button key={o} role="radio" aria-checked={voortgang.opzet === o} className={voortgang.opzet === o ? 'actief' : ''}
          onClick={() => wijzig((v) => ({ ...v, opzet: o }))}>
          {o === 'werkbank' ? 'A · Werkbank' : 'B · Route'}
        </button>
      ))}
    </div>
  )

  return (
    <Opzet
      staat={staat}
      deel={deel}
      naarDeel={naarDeel}
      bezocht={bezocht}
      verdieping={voortgang.verdieping}
      zetVerdieping={(aan) => wijzig((v) => ({ ...v, verdieping: aan }))}
      begrepen={voortgang.begrepen}
      gebouwd={voortgang.gebouwd.includes(les.id)}
      onGebouwd={() => wijzig((v) => (v.gebouwd.includes(les.id) ? v : { ...v, gebouwd: [...v.gebouwd, les.id] }))}
      onKaart={(s) => ga({ naam: 'onderdelen', kaart: s })}
      onOverzicht={() => ga({ naam: 'overzicht' })}
      volgende={volgende}
      onVolgende={() => volgende && ga({ naam: 'les', id: volgende.id, deel: null })}
      wissel={wissel}
    />
  )
}
