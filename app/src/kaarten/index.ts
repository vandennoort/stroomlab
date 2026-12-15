import type { KitOnderdeel, OnderdeelKaart } from '../model/kaart'
import type { Les, OnderdeelType } from '../model/types'
import { schuifregisterKaart } from './74hc595'
import { ledKaart } from './led'
import { weerstandKaart } from './weerstand'

/** Kaarten per kit-sleutel. */
export const KAARTEN: Record<string, OnderdeelKaart> = {
  led: ledKaart,
  weerstand: weerstandKaart,
  '74hc595': schuifregisterKaart,
}

/** Alle onderdelen uit de kit (volgorde van de handleiding, "Learn about the Components"). */
export const KIT: KitOnderdeel[] = [
  { sleutel: 'esp32', naam: 'ESP32-bord', soort: 'bord' },
  { sleutel: 'breadboard', naam: 'Breadboard', soort: 'verbinder' },
  { sleutel: 'weerstand', naam: 'Weerstand', soort: 'remmer', type: 'weerstand' },
  { sleutel: 'condensator', naam: 'Condensator', soort: 'remmer' },
  { sleutel: 'draad', naam: 'Verbindingsdraden', soort: 'verbinder', type: 'draad' },
  { sleutel: 'transistor', naam: 'Transistor', soort: 'chip' },
  { sleutel: '74hc595', naam: '74HC595', soort: 'chip', type: 'chip' },
  { sleutel: 'l293d', naam: 'L293D', soort: 'chip' },
  { sleutel: 'led', naam: 'LED', soort: 'lichtbron', type: 'led' },
  { sleutel: 'rgb-led', naam: 'RGB-LED', soort: 'lichtbron' },
  { sleutel: '7-segment', naam: '7-segmentdisplay', soort: 'lichtbron' },
  { sleutel: 'lcd', naam: 'LCD1602-scherm', soort: 'lichtbron' },
  { sleutel: 'ws2812', naam: 'Ledstrip (WS2812)', soort: 'lichtbron' },
  { sleutel: 'buzzer', naam: 'Zoemer', soort: 'geluid' },
  { sleutel: 'speaker', naam: 'Audiomodule en speaker', soort: 'geluid' },
  { sleutel: 'motor', naam: 'Motor', soort: 'beweger' },
  { sleutel: 'servo', naam: 'Servo', soort: 'beweger' },
  { sleutel: 'pomp', naam: 'Waterpomp', soort: 'beweger' },
  { sleutel: 'knop', naam: 'Drukknop', soort: 'sensor', type: 'knop' },
  { sleutel: 'kantel', naam: 'Kantelschakelaar', soort: 'sensor' },
  { sleutel: 'potmeter', naam: 'Draaiknop (potmeter)', soort: 'sensor' },
  { sleutel: 'joystick', naam: 'Joystick', soort: 'sensor' },
  { sleutel: 'ir', naam: 'IR-ontvanger', soort: 'sensor' },
  { sleutel: 'ldr', naam: 'Lichtsensor (LDR)', soort: 'sensor' },
  { sleutel: 'thermistor', naam: 'Thermistor', soort: 'sensor' },
  { sleutel: 'dht11', naam: 'Temperatuur en vocht (DHT11)', soort: 'sensor' },
  { sleutel: 'pir', naam: 'Bewegingssensor (PIR)', soort: 'sensor' },
  { sleutel: 'lijn', naam: 'Lijnvolger', soort: 'sensor' },
  { sleutel: 'grond', naam: 'Bodemvochtsensor', soort: 'sensor' },
  { sleutel: 'obstakel', naam: 'Obstakelsensor', soort: 'sensor' },
  { sleutel: 'ultrasoon', naam: 'Afstandssensor (ultrasoon)', soort: 'sensor' },
]

/** In welke lessen komt een onderdeeltype voor? Afgeleid uit de bouwbestanden. */
export function gebruiktIn(type: OnderdeelType | undefined, lessen: Les[]): Les[] {
  if (!type) return []
  return lessen.filter((l) => l.onderdelen.some((o) => o.type === type))
}
