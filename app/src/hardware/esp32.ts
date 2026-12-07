/**
 * ESP32-WROOM-32E op het SunFounder camera-uitbreidingsbord.
 * De pinvolgorde van de headers is afgelezen van de bedradingstekeningen in de bron
 * (bv. `_images/2.1_hello_led_bb.png`): J3 bovenaan, J6 onderaan.
 */

export const HEADER_J3 = [
  '5V', 'GND', 'IO13', 'IO12', 'IO14', 'IO27', 'IO26',
  'IO25', 'IO33', 'IO32', 'IO35', 'IO34', 'IO39', 'IO36',
] as const

export const HEADER_J6 = [
  '3V3', 'GND', 'IO15', 'IO2', 'IO0', 'IO4', 'IO5',
  'IO18', 'IO19', 'IO21', 'RXD', 'TXD', 'IO22', 'IO23',
] as const

export type Esp32Pin = (typeof HEADER_J3)[number] | (typeof HEADER_J6)[number]

export type PinSoort = 'gnd' | '3v3' | '5v' | 'gpio' | 'alleen-invoer' | 'serieel'

export function pinSoort(pin: Esp32Pin): PinSoort {
  if (pin === 'GND') return 'gnd'
  if (pin === '3V3') return '3v3'
  if (pin === '5V') return '5v'
  if (pin === 'RXD' || pin === 'TXD') return 'serieel'
  // IO34–IO39 kunnen alleen lezen, geen stroom leveren.
  if (pin === 'IO34' || pin === 'IO35' || pin === 'IO36' || pin === 'IO39') return 'alleen-invoer'
  return 'gpio'
}

const ALLE_PINNEN = new Set<string>([...HEADER_J3, ...HEADER_J6])

export function isEsp32Pin(naam: string): naam is Esp32Pin {
  return ALLE_PINNEN.has(naam)
}
