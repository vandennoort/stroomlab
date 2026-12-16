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
import { kantel } from './lessen/5.2-kantel'
import { obstakel } from './lessen/5.3-obstakel'
import { lijn } from './lessen/5.4-lijn'
import { beweging } from './lessen/5.5-beweging'
import { transistors } from './lessen/5.6-transistor'
import { licht } from './lessen/5.7-licht'
import { draaiknop } from './lessen/5.8-draaiknop'
import { grond } from './lessen/5.9-grond'
import { thermometer } from './lessen/5.10-thermometer'
import { joystick } from './lessen/5.11-joystick'
import { afstand } from './lessen/5.12-afstand'
import { dht11 } from './lessen/5.13-dht11'
import { afstandsbediening } from './lessen/5.14-afstandsbediening'
import { fruitpiano } from './lessen/6.1-fruitpiano'
import { stromendLicht } from './lessen/6.2-stromend-licht'
import { theremin } from './lessen/6.3-theremin'
import { parkeerhulp } from './lessen/6.4-parkeerhulp'
import { kleurverloop } from './lessen/6.5-kleurverloop'
import { dobbelsteen } from './lessen/6.6-dobbelsteen'
import { raadHetGetal } from './lessen/6.7-raad-het-getal'
import { plantenwachter } from './lessen/6.8-plantenwachter'
import { hoofdstukken, lessenlijst } from './overzicht'
import { nl as ui } from './ui'

export const nl: Taalpakket = {
  ui,
  lessen: [
    halloLed, ademendeLed, kleurenlicht, schuifregister, cijferdisplay, lcd, ledstrip, piep, melodie, ventilator, pomp, servo,
    drukknop, kantel, obstakel, lijn, beweging, transistors, licht, draaiknop, grond, thermometer, joystick, afstand, dht11, afstandsbediening,
    fruitpiano, stromendLicht, theremin, parkeerhulp, kleurverloop, dobbelsteen, raadHetGetal, plantenwachter,
  ],
  kaarten: { led: ledKaart, weerstand: weerstandKaart, '74hc595': schuifregisterKaart },
  kit,
  hoofdstukken,
  lessenlijst,
}
