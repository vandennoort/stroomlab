/**
 * De lespagina: alles van één les op één plek. De 3D-tafel is het hart (de Werkbank); de andere
 * delen schuiven er als paneel naast. De staat (stroom, knoppen, bouwstap, speelknoppen) is gedeeld.
 */
import { useCallback, useEffect } from 'react'
import { volgendeLes } from '../lessen/overzicht'
import type { Les } from '../model/types'
import { ga } from '../route'
import type { Voortgang } from '../voortgang'
import { isDeel, type DeelId } from './delen'
import { useLesStaat } from './staat'
import { Werkbank } from './Werkbank'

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

  return (
    <Werkbank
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
    />
  )
}
