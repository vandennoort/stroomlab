import type { Taalpakket } from '../types'
import { esp32Kaart } from './kaarten/esp32'
import { breadboardKaart } from './kaarten/breadboard'
import { condensatorKaart } from './kaarten/condensator'
import { draadKaart } from './kaarten/draad'
import { transistorKaart } from './kaarten/transistor'
import { l293dKaart } from './kaarten/l293d'
import { rgbLedKaart } from './kaarten/rgb-led'
import { zevenSegmentKaart } from './kaarten/7-segment'
import { lcdKaart } from './kaarten/lcd'
import { ws2812Kaart } from './kaarten/ws2812'
import { zoemerKaart } from './kaarten/buzzer'
import { speakerKaart } from './kaarten/speaker'
import { motorKaart } from './kaarten/motor'
import { servoKaart } from './kaarten/servo'
import { pompKaart } from './kaarten/pomp'
import { knopKaart } from './kaarten/knop'
import { kantelKaart } from './kaarten/kantel'
import { potmeterKaart } from './kaarten/potmeter'
import { joystickKaart } from './kaarten/joystick'
import { irKaart } from './kaarten/ir'
import { ldrKaart } from './kaarten/ldr'
import { thermistorKaart } from './kaarten/thermistor'
import { dht11Kaart } from './kaarten/dht11'
import { pirKaart } from './kaarten/pir'
import { lijnKaart } from './kaarten/lijn'
import { grondKaart } from './kaarten/grond'
import { obstakelKaart } from './kaarten/obstakel'
import { ultrasoonKaart } from './kaarten/ultrasoon'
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
  kaarten: {
    led: ledKaart,
    weerstand: weerstandKaart,
    '74hc595': schuifregisterKaart,
    esp32: esp32Kaart,
    breadboard: breadboardKaart,
    condensator: condensatorKaart,
    draad: draadKaart,
    transistor: transistorKaart,
    'l293d': l293dKaart,
    'rgb-led': rgbLedKaart,
    '7-segment': zevenSegmentKaart,
    lcd: lcdKaart,
    ws2812: ws2812Kaart,
    buzzer: zoemerKaart,
    speaker: speakerKaart,
    motor: motorKaart,
    servo: servoKaart,
    pomp: pompKaart,
    knop: knopKaart,
    kantel: kantelKaart,
    potmeter: potmeterKaart,
    joystick: joystickKaart,
    ir: irKaart,
    ldr: ldrKaart,
    thermistor: thermistorKaart,
    dht11: dht11Kaart,
    pir: pirKaart,
    lijn: lijnKaart,
    grond: grondKaart,
    obstakel: obstakelKaart,
    ultrasoon: ultrasoonKaart,
  },
  kit,
  hoofdstukken,
  lessenlijst,
}
