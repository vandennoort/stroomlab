/**
 * De vier stappen van een les, met een draad ertussen. De draad loopt vol met wat je gedaan hebt: naar
 * een stap die je gezien hebt, en van Bouwen naar Code met elke bouwstap een stukje verder.
 * Bovenin de kopbalk, of op een smal scherm als balk onderaan.
 */
import { Fragment } from 'react'
import { t } from '../taal'
import { Icoon } from '../ui/Icoon'
import { useSchuifblok } from '../ui/schuifblok'
import { DELEN, type DeelId } from './delen'

export function Draad({ deel, gezien, bouwStap, bouwTotaal, gebouwd, onKies, onder }: {
  deel: DeelId
  /** Welke stappen je al bekeken hebt. */
  gezien: string[]
  /** Hoeveel bouwstappen erin zitten. */
  bouwStap: number
  bouwTotaal: number
  gebouwd: boolean
  onKies(d: DeelId): void
  /** Als balk onderaan (smal scherm). */
  onder?: boolean
}) {
  const { houder, blok } = useSchuifblok<HTMLElement>(deel)
  const vol = (naar: DeelId) =>
    naar === 'code' ? (gebouwd ? 1 : bouwStap / bouwTotaal) : gezien.includes(naar) || deel === naar ? 1 : 0
  return (
    <nav ref={houder} className={`draad${onder ? ' draad--onder' : ''}`} aria-label={t.lespagina.stappen}>
      <span ref={blok} className="segm-blok" aria-hidden />
      {DELEN.map((d, i) => {
        const actief = d.id === deel
        const bezig = d.id === 'bouwen' && bouwStap > 0 && bouwStap < bouwTotaal
        return (
          <Fragment key={d.id}>
            {i > 0 && <span className="draad-lijn" aria-hidden><i style={{ scale: `${vol(d.id)} 1` }} /></span>}
            <button type="button" className={`k k--stil${gezien.includes(d.id) ? ' is-gezien' : ''}`} data-actief={actief} aria-current={actief ? 'step' : undefined}
              aria-label={bezig ? t.lespagina.bouwenBezig(bouwStap + 1, bouwTotaal) : undefined}
              data-tip={d.vraag} data-toets={i + 1} onClick={() => onKies(d.id)}>
              <Icoon naam={d.id} />
              <span>{d.naam}</span>
            </button>
          </Fragment>
        )
      })}
    </nav>
  )
}
