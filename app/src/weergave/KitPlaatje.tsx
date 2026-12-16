/**
 * Het plaatje van elk onderdeel uit de kit, voor het overzicht en de onderdeelkaart. Onderdelen die ook
 * in lessen zitten, gebruiken dezelfde tekening als de lijst bij Onderdelen.
 */
import { PlaatjeVlak, Tekening, type Plaatje } from '../les/OnderdeelPlaatje'
import { KIT_TEKENINGEN } from './kitTekeningen'

const BEKEND: Record<string, Plaatje> = {
  esp32: { soort: 'esp32' },
  breadboard: { soort: 'breadboard' },
  weerstand: { soort: 'weerstand', ohm: 220 },
  draad: { soort: 'draad', kleuren: ['rood', 'geel', 'blauw', 'zwart'] },
  '74hc595': { soort: 'chip', opdruk: '74HC595' },
  l293d: { soort: 'chip', opdruk: 'L293D' },
  led: { soort: 'led', kleur: 'rood' },
  knop: { soort: 'knop' },
}

/** De tekening van een onderdeel, 64 bij 48. `sleutel`: die van de kit (zie taal/nl/kit.ts). */
export function KitTekening({ sleutel }: { sleutel: string }) {
  const bekend = BEKEND[sleutel]
  return bekend ? <Tekening p={bekend} /> : <>{KIT_TEKENINGEN[sleutel]}</>
}

export function KitPlaatje({ sleutel, groot }: { sleutel: string; groot?: boolean }) {
  return <PlaatjeVlak groot={groot}><KitTekening sleutel={sleutel} /></PlaatjeVlak>
}
