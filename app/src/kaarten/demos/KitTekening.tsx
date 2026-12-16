/**
 * Herkenpunten op de tekening uit de kit: dezelfde tekening als in het overzicht, maar groot. Een
 * punt staat in eenheden van de tekening (64 bij 48). De id's horen bij `herkennen` in de kaart.
 */
import type { ComponentType } from 'react'
import { t, taalpakket } from '../../taal'
import { KitTekening } from '../../weergave/KitPlaatje'
import { Punt, type TekeningProps } from './Punt'

const SCHAAL = 7

export const PUNTEN: Record<string, Record<string, [number, number]>> = {
  esp32: { usb: [5, 24], chip: [30, 30.5], antenne: [54, 24], voeding: [10, 41.5], invoer: [50, 6.5] },
  breadboard: { plus: [14, 14.5], min: [24, 10.5], kolom: [39.8, 19.4], kanaal: [52, 24] },
  condensator: { streep: [37.5, 21], plus: [24, 43], min: [40, 41], opdruk: [28, 19] },
  draad: { pin: [6, 34], huls: [61, 36], kleur: [33, 6] },
  transistor: { opdruk: [32, 12], e: [21, 42], b: [32, 42], c: [43, 42] },
  'rgb-led': { rood: [20.5, 38], gnd: [26, 45], groen: [35, 45], blauw: [43.5, 38] },
  '7-segment': { segment: [32, 12], punt: [42, 35], com: [32, 45] },
  lcd: { scherm: [32, 24], rand: [12, 10], contrast: [57, 37] },
  ws2812: { din: [3, 24], led: [24.6, 24], voeding: [4, 12.5], do: [61, 24] },
  buzzer: { plus: [42, 11], lang: [41, 43], kort: [23, 42], onder: [32, 34] },
  speaker: { module: [8.5, 12], chip: [8.5, 23.5], vlies: [38, 24], draden: [18, 31] },
  motor: { as: [55, 24], huis: [27, 24], draden: [4, 38] },
  servo: { arm: [28, 11], huis: [24, 28], draden: [6, 41] },
  pomp: { in: [52, 25.5], uit: [48, 9], draden: [5, 36] },
  knop: { dop: [32, 24], links: [10, 27], rechts: [54, 27] },
  kantel: { huis: [32, 15], voet: [32, 30], poten: [32, 43] },
  potmeter: { knop: [32, 22], buiten: [21, 44], loper: [32, 45] },
  joystick: { hendel: [32, 22], voeding: [8, 13], assen: [8, 25], sw: [8, 36] },
  ir: { lens: [32, 18], out: [22, 42], gnd: [32, 43], vcc: [42, 42] },
  ldr: { baan: [32, 20], poten: [32, 41] },
  thermistor: { kop: [32, 13], poten: [32, 38] },
  dht11: { rooster: [32, 18], vcc: [21, 45], data: [28.5, 45], leeg: [36, 45], gnd: [43.5, 45] },
  pir: { kap: [32, 17], print: [15, 36], pinnen: [32, 45] },
  lijn: { zender: [25, 16], ontvanger: [39, 16], potmeter: [28.5, 29.5], pinnen: [32, 43] },
  grond: { meet: [26, 35], lijn: [39, 22], stekker: [32, 8] },
  obstakel: { zender: [25.5, 8], ontvanger: [38.5, 8], potmeter: [32, 26], lampje: [43, 33], pinnen: [32, 44] },
  ultrasoon: { zender: [16.5, 23], ontvanger: [47.5, 23], pinnen: [32, 43] },
}

function maak(sleutel: string): ComponentType<TekeningProps> {
  const naam = taalpakket.kit.find((k) => k.sleutel === sleutel)?.naam ?? sleutel
  return function KitTekeningMetPunten(p: TekeningProps) {
    return (
      <svg viewBox={`0 0 ${64 * SCHAAL} ${48 * SCHAAL}`} className="tekening" role="img" aria-label={t.speeltuin.tekening.kit(naam)}>
        <rect width={64 * SCHAAL} height={48 * SCHAAL} rx="16" fill="#eceae4" />
        <g transform={`scale(${SCHAAL})`}><KitTekening sleutel={sleutel} /></g>
        {Object.entries(PUNTEN[sleutel]).map(([id, [x, y]]) => <Punt key={id} id={id} x={x * SCHAAL} y={y * SCHAAL} {...p} />)}
      </svg>
    )
  }
}

export const KIT_TEKENINGEN_MET_PUNTEN: Record<string, ComponentType<TekeningProps>> =
  Object.fromEntries(Object.keys(PUNTEN).map((sleutel) => [sleutel, maak(sleutel)]))
