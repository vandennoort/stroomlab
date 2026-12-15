import type { Taalpakket } from '../types'
import { schuifregisterKaart } from './kaarten/74hc595'
import { ledKaart } from './kaarten/led'
import { weerstandKaart } from './kaarten/weerstand'
import { kit } from './kit'
import { halloLed } from './lessen/2.1-hallo-led'
import { schuifregister } from './lessen/2.4-schuifregister'
import { drukknop } from './lessen/5.1-drukknop'
import { hoofdstukken, lessenlijst } from './overzicht'
import { nl as ui } from './ui'

export const nl: Taalpakket = {
  ui,
  lessen: [halloLed, schuifregister, drukknop],
  kaarten: { led: ledKaart, weerstand: weerstandKaart, '74hc595': schuifregisterKaart },
  kit,
  hoofdstukken,
  lessenlijst,
}
