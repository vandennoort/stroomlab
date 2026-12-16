/**
 * Grote tekeningen van onderdelen met aanklikbare herkenpunten.
 * De id's van de punten moeten overeenkomen met `herkennen` in de kaart.
 */
import { kleurcode } from '../../hardware/onderdelen'
import { t } from '../../taal'
import { RING_HEX } from '../../weergave/kleuren'
import { Punt, type TekeningProps as Props } from './Punt'

export function LedTekening(p: Props) {
  const nadruk = (id: string) => (p.actief === id ? ' tekening-nadruk' : '')
  return (
    <svg viewBox="0 0 300 340" className="tekening" role="img" aria-label={t.speeltuin.tekening.led}>
      <defs>
        <linearGradient id="led-kop-verloop" x1="0" x2="1">
          <stop offset="0" stopColor="#ff6b6b" stopOpacity="0.9" />
          <stop offset="0.45" stopColor="#ff3b3b" stopOpacity="0.75" />
          <stop offset="1" stopColor="#c81e1e" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {/* Poten: kathode links (kort), anode rechts (lang, met knik) */}
      <path d="M128,178 V262" className={`tekening-poot${nadruk('kathode')}`} strokeWidth="5" />
      <path d="M172,178 V220 L180,232 V318" className={`tekening-poot${nadruk('anode')}`} strokeWidth="5" fill="none" />
      {/* Kraag met platte kant links */}
      <path d="M100,168 H212 A6,6 0 0 1 212,180 H100 Z" className={`tekening-kraag${nadruk('plat')}`} />
      {/* Kop */}
      <path d="M100,168 V95 A50,50 0 0 1 200,95 V168 Z" fill="url(#led-kop-verloop)" className="tekening-ledkop" />
      {/* Binnenkant: groot aambeeld (kathode), klein paaltje (anode) */}
      <g className={`tekening-binnen${nadruk('binnen')}`}>
        <path d="M122,168 V128 L146,120 V168" />
        <path d="M168,168 V122" strokeWidth="3" />
        <path d="M146,121 Q158,108 168,122" fill="none" strokeWidth="1.5" />
      </g>
      <path d="M115,92 A38,38 0 0 1 140,62" className="tekening-glans" />
      <text x="190" y="262" className="tekening-teken">+</text>
      <text x="108" y="256" className="tekening-teken">−</text>
      <Punt id="anode" x={218} y={300} {...p} />
      <Punt id="kathode" x={92} y={238} {...p} />
      <Punt id="plat" x={72} y={174} {...p} />
      <Punt id="binnen" x={232} y={118} {...p} />
    </svg>
  )
}

export function WeerstandTekening(p: Props) {
  const ringen = kleurcode(220)
  const xs = [146, 174, 202, 230, 318]
  return (
    <svg viewBox="0 0 460 190" className="tekening" role="img" aria-label={t.speeltuin.tekening.weerstand}>
      <line x1="16" x2="444" y1="100" y2="100" className="tekening-poot" strokeWidth="5" />
      <path d="M104,70 Q104,62 116,62 H132 Q140,62 146,68 H316 Q322,62 330,62 H346 Q358,62 358,70 V130 Q358,138 346,138 H330 Q322,138 316,132 H146 Q140,138 132,138 H116 Q104,138 104,130 Z" className="weerstand-lijf weerstand-lijf--groot" />
      {ringen.map((r, i) => (
        <rect key={i} x={xs[i] - 7} y={i === 0 || i === 4 ? 64 : 68} width="14" height={i === 0 || i === 4 ? 72 : 64} fill={RING_HEX[r]}
          className={`ring${p.actief === `ring${i + 1}` ? ' tekening-nadruk' : ''}`} />
      ))}
      <path d="M244,150 H304" className={`tekening-maat${p.actief === 'gat' ? ' tekening-nadruk' : ''}`} />
      <path d="M118,80 Q200,72 300,78" className="tekening-glans" />
      <Punt id="ring1" x={146} y={36} {...p} />
      <Punt id="ring2" x={174} y={36} {...p} />
      <Punt id="ring3" x={202} y={36} {...p} />
      <Punt id="ring4" x={230} y={36} {...p} />
      <Punt id="gat" x={274} y={168} {...p} />
      <Punt id="ring5" x={318} y={36} {...p} />
    </svg>
  )
}

interface ChipPin { nr: number; naam: string; groep: string }

/** Pinout van de 74HC595 (DIP-16), van links naar rechts met de inkeping links. */
const HC595: [ChipPin[], ChipPin[]] = [
  [
    { nr: 16, naam: 'VCC', groep: 'voeding' }, { nr: 15, naam: 'Q0', groep: 'uitgangen' }, { nr: 14, naam: 'DS', groep: 'ds' },
    { nr: 13, naam: 'OE', groep: 'stuur' }, { nr: 12, naam: 'STcp', groep: 'stcp' }, { nr: 11, naam: 'SHcp', groep: 'shcp' },
    { nr: 10, naam: 'MR', groep: 'stuur' }, { nr: 9, naam: "Q7′", groep: 'q7s' },
  ],
  [
    ...[1, 2, 3, 4, 5, 6, 7].map((nr) => ({ nr, naam: `Q${nr}`, groep: 'uitgangen' })),
    { nr: 8, naam: 'GND', groep: 'voeding' },
  ],
]

/** Pinout van de L293D (DIP-16). */
const L293D: [ChipPin[], ChipPin[]] = [
  [
    { nr: 16, naam: 'VCC1', groep: 'vcc1' }, { nr: 15, naam: '4A', groep: 'in' }, { nr: 14, naam: '4Y', groep: 'uit' }, { nr: 13, naam: 'GND', groep: 'gnd' },
    { nr: 12, naam: 'GND', groep: 'gnd' }, { nr: 11, naam: '3Y', groep: 'uit' }, { nr: 10, naam: '3A', groep: 'in' }, { nr: 9, naam: '3,4EN', groep: 'en' },
  ],
  [
    { nr: 1, naam: '1,2EN', groep: 'en' }, { nr: 2, naam: '1A', groep: 'in' }, { nr: 3, naam: '1Y', groep: 'uit' }, { nr: 4, naam: 'GND', groep: 'gnd' },
    { nr: 5, naam: 'GND', groep: 'gnd' }, { nr: 6, naam: '2Y', groep: 'uit' }, { nr: 7, naam: '2A', groep: 'in' }, { nr: 8, naam: 'VCC2', groep: 'vcc2' },
  ],
]

const pinX = (i: number) => 110 + i * 40

function Dip16({ pinnen, opdruk, label, plekken, ...p }: Props & { pinnen: [ChipPin[], ChipPin[]]; opdruk: string; label: string; plekken: Record<string, [number, number]> }) {
  const aan = (groep: string, nr: number) => p.actief === groep || (p.actief === 'inkeping' && nr === 1)
  const pin = (boven: boolean) => (pinDef: ChipPin, i: number) => {
    const x = pinX(i)
    const nadruk = aan(pinDef.groep, pinDef.nr)
    return (
      <g key={pinDef.nr} className={`chip-pin${nadruk ? ' chip-pin--nadruk' : ''}`}>
        <rect x={x - 7} y={boven ? 92 : 228} width="14" height="30" rx="2" />
        <text x={x} y={boven ? 82 : 274} className="chip-naam">{pinDef.naam}</text>
      </g>
    )
  }
  return (
    <svg viewBox="0 0 480 340" className="tekening" role="img" aria-label={label}>
      {pinnen[0].map(pin(true))}
      {pinnen[1].map(pin(false))}
      <rect x="78" y="118" width="344" height="114" rx="8" className="chip-lijf" />
      <path d="M78,154 A21,21 0 0 1 78,196" className={`chip-inkeping${p.actief === 'inkeping' ? ' tekening-nadruk' : ''}`} />
      <circle cx="92" cy="222" r="3.5" className={`chip-stip${p.actief === 'inkeping' ? ' chip-stip--nadruk' : ''}`} />
      <text x="250" y="182" className="chip-opdruk">{opdruk}</text>
      {pinnen.map((rij, r) => rij.map((d, i) => (
        <text key={d.nr} x={pinX(i)} y={r === 0 ? 140 : 218} className="chip-nr">{d.nr}</text>
      )))}
      {Object.entries(plekken).map(([id, [x, y]]) => <Punt key={id} id={id} x={x} y={y} {...p} />)}
    </svg>
  )
}

export function ChipTekening(p: Props) {
  return (
    <Dip16 {...p} pinnen={HC595} opdruk="74HC595" label={t.speeltuin.tekening.chip} plekken={{
      inkeping: [40, 175], voeding: [pinX(0), 40], ds: [pinX(2), 40], stuur: [pinX(3), 40], stcp: [pinX(4), 40], shcp: [pinX(5), 40],
      q7s: [pinX(7), 40], uitgangen: [pinX(3.5), 308],
    }} />
  )
}

export function L293dTekening(p: Props) {
  return (
    <Dip16 {...p} pinnen={L293D} opdruk="L293D" label={t.speeltuin.tekening.kit('L293D')} plekken={{
      inkeping: [40, 175], vcc1: [pinX(0), 40], gnd: [pinX(3.5), 40], en: [pinX(0), 308], in: [pinX(1), 308], uit: [pinX(2), 308], vcc2: [pinX(7), 308],
    }} />
  )
}
