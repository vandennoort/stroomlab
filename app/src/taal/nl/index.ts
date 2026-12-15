import type { Taalpakket } from '../types'
import { schuifregisterKaart } from './kaarten/74hc595'
import { ledKaart } from './kaarten/led'
import { weerstandKaart } from './kaarten/weerstand'
import { kit } from './kit'
import { halloLed } from './lessen/2.1-hallo-led'
import { ademendeLed } from './lessen/2.2-ademende-led'
import { kleurenlicht } from './lessen/2.3-kleurenlicht'
import { schuifregister } from './lessen/2.4-schuifregister'
import { cijferdisplay } from './lessen/2.5-cijferdisplay'
import { lcd } from './lessen/2.6-lcd'
import { ledstrip } from './lessen/2.7-ledstrip'
import { piep } from './lessen/3.1-piep'
import { melodie } from './lessen/3.2-melodie'
import { ventilator } from './lessen/4.1-ventilator'
import { pomp } from './lessen/4.2-pomp'
import { servo } from './lessen/4.3-servo'
import { drukknop } from './lessen/5.1-drukknop'
import { hoofdstukken, lessenlijst } from './overzicht'
import { nl as ui } from './ui'

export const nl: Taalpakket = {
  ui,
  lessen: [halloLed, ademendeLed, kleurenlicht, schuifregister, cijferdisplay, lcd, ledstrip, piep, melodie, ventilator, pomp, servo, drukknop],
  kaarten: { led: ledKaart, weerstand: weerstandKaart, '74hc595': schuifregisterKaart },
  kit,
  hoofdstukken,
  lessenlijst,
}
