import type { ComponentProps } from 'react'
import { Icoon, type IcoonNaam } from './Icoon'

type Soort = 'stil' | 'zacht' | 'hoofd'

/**
 * De knop van de app. `stil` heeft geen vlak (in een balk of de kopbalk), `zacht` een licht vlak,
 * `hoofd` is de ene knop waar het op dit moment om gaat. Zonder tekst is hij vierkant, en is de tip
 * ook de naam voor schermlezers.
 */
export function Knop({ icoon, soort = 'stil', aan, tip, toets, className, children, ...rest }: {
  icoon?: IcoonNaam
  soort?: Soort
  /** Een knop die aan of uit staat. Weglaten voor een gewone knop. */
  aan?: boolean
  tip?: string
  /** Sneltoets, alleen om te tonen. */
  toets?: string
} & ComponentProps<'button'>) {
  const kaal = children === undefined || children === null || children === false
  return (
    <button type="button" aria-pressed={aan} aria-label={kaal ? tip : undefined} data-tip={tip} data-toets={toets}
      className={`k k--${soort}${kaal ? ' k--icoon' : ''}${aan ? ' k--aan' : ''}${className ? ` ${className}` : ''}`} {...rest}>
      {icoon && <Icoon naam={icoon} />}
      {children}
    </button>
  )
}
