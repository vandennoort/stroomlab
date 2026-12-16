import type { ComponentType } from 'react'
import { BreadboardSpeeltuin, CondensatorSpeeltuin, DraadSpeeltuin, Esp32Speeltuin, L293dSpeeltuin, TransistorSpeeltuin } from './BasisSpeeltuinen'
import { MotorSpeeltuin, PompSpeeltuin, ServoSpeeltuin, SpeakerSpeeltuin, ZoemerSpeeltuin } from './BeweegSpeeltuinen'
import { KIT_TEKENINGEN_MET_PUNTEN } from './KitTekening'
import { LedSpeeltuin } from './LedSpeeltuin'
import { LcdSpeeltuin, RgbSpeeltuin, SegmentSpeeltuin, StripSpeeltuin } from './LichtSpeeltuinen'
import type { TekeningProps } from './Punt'
import { SchuifregisterSpeeltuin } from './SchuifregisterSpeeltuin'
import {
  DhtSpeeltuin, GrondSpeeltuin, IrSpeeltuin, JoystickSpeeltuin, KantelSpeeltuin, KnopSpeeltuin, LdrSpeeltuin, LijnSpeeltuin,
  ObstakelSpeeltuin, PirSpeeltuin, PotmeterSpeeltuin, ThermistorSpeeltuin, UltrasoonSpeeltuin,
} from './SensorSpeeltuinen'
import { ChipTekening, L293dTekening, LedTekening, WeerstandTekening } from './Tekeningen'
import { WeerstandSpeeltuin } from './WeerstandSpeeltuin'

/** Per kit-sleutel. */
export const SPEELTUINEN: Record<string, ComponentType> = {
  esp32: Esp32Speeltuin,
  breadboard: BreadboardSpeeltuin,
  weerstand: WeerstandSpeeltuin,
  condensator: CondensatorSpeeltuin,
  draad: DraadSpeeltuin,
  transistor: TransistorSpeeltuin,
  '74hc595': SchuifregisterSpeeltuin,
  l293d: L293dSpeeltuin,
  led: LedSpeeltuin,
  'rgb-led': RgbSpeeltuin,
  '7-segment': SegmentSpeeltuin,
  lcd: LcdSpeeltuin,
  ws2812: StripSpeeltuin,
  buzzer: ZoemerSpeeltuin,
  speaker: SpeakerSpeeltuin,
  motor: MotorSpeeltuin,
  servo: ServoSpeeltuin,
  pomp: PompSpeeltuin,
  knop: KnopSpeeltuin,
  kantel: KantelSpeeltuin,
  potmeter: PotmeterSpeeltuin,
  joystick: JoystickSpeeltuin,
  ir: IrSpeeltuin,
  ldr: LdrSpeeltuin,
  thermistor: ThermistorSpeeltuin,
  dht11: DhtSpeeltuin,
  pir: PirSpeeltuin,
  lijn: LijnSpeeltuin,
  grond: GrondSpeeltuin,
  obstakel: ObstakelSpeeltuin,
  ultrasoon: UltrasoonSpeeltuin,
}

export const TEKENINGEN: Record<string, ComponentType<TekeningProps>> = {
  ...KIT_TEKENINGEN_MET_PUNTEN,
  led: LedTekening,
  weerstand: WeerstandTekening,
  '74hc595': ChipTekening,
  l293d: L293dTekening,
}
