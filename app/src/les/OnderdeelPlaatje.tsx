/**
 * Kleine tekening van een onderdeel, zodat je ziet wat je uit de doos moet pakken. Altijd op een
 * licht vlakje: zwarte chips en borden vallen anders weg op een donkere achtergrond.
 */
import type { ReactNode } from 'react'
import { kleurcode } from '../hardware/onderdelen'
import { LED_KLEUR_HEX } from '../model/elektriciteit'
import type { Draad, LedKleur } from '../model/types'
import { DRAAD_KLEUR, RING_HEX } from '../weergave/kleuren'
import { KIT_TEKENINGEN } from '../weergave/kitTekeningen'

export type Plaatje =
  | { soort: 'esp32' | 'breadboard' | 'usb' | 'knop' }
  | { soort: 'led'; kleur: LedKleur }
  | { soort: 'weerstand'; ohm: number }
  | { soort: 'draad'; kleuren: Draad['kleur'][] }
  | { soort: 'chip'; opdruk: string }
  /** Een tekening uit de kit (zie weergave/kitTekeningen.tsx), op sleutel. */
  | { soort: 'kit'; sleutel: string }

const METAAL = '#9aa0a8'
const reeks = (n: number) => Array.from({ length: n }, (_, i) => i)

export function OnderdeelPlaatje({ plaatje, groot }: { plaatje: Plaatje; groot?: boolean }) {
  return <PlaatjeVlak groot={groot}><Tekening p={plaatje} /></PlaatjeVlak>
}

/** Het lichte vlakje; de tekening erin is 64 bij 48. */
export function PlaatjeVlak({ groot, children }: { groot?: boolean; children: ReactNode }) {
  return <span className={`ld-plaatje${groot ? ' ld-plaatje--groot' : ''}`} aria-hidden><svg viewBox="0 0 64 48">{children}</svg></span>
}

/** De tekening zelf, 64 bij 48, zonder vlakje. */
export function Tekening({ p }: { p: Plaatje }) {
  switch (p.soort) {
    case 'kit': return <>{KIT_TEKENINGEN[p.sleutel]}</>
    case 'esp32': return (
      <>
        <rect x="5" y="9" width="54" height="30" rx="3" fill="#1b1d22" />
        {reeks(12).map((i) => <g key={i} fill="#d9b44a"><rect x={9 + i * 4} y="11.5" width="2" height="2" /><rect x={9 + i * 4} y="34.5" width="2" height="2" /></g>)}
        <rect x="24" y="17" width="26" height="14" rx="1.5" fill="#c9cdd3" />
        <text x="36" y="26.2" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#4b4f57">ESP32</text>
        <path d="M52,18 h4 v3 h-4 v3 h4 v3 h-4 v3 h4" fill="none" stroke="#d9b44a" strokeWidth="1" />
        <rect x="2" y="19" width="9" height="10" rx="1.5" fill="#aeb4bc" />
        <circle cx="16" cy="21" r="1.4" fill="#ff4d4d" />
      </>
    )
    case 'breadboard': return (
      <>
        <rect x="3" y="7" width="58" height="34" rx="2.5" fill="#fbfaf7" stroke="#cfccc3" />
        <path d="M6,10.5 H58 M6,34.5 H58" stroke="#2f6fd9" strokeWidth="0.8" />
        <path d="M6,14.5 H58 M6,38.5 H58" stroke="#d92d2d" strokeWidth="0.8" />
        <rect x="4" y="23.2" width="56" height="1.8" fill="#dcd9d1" />
        {reeks(13).map((k) => [17, 19.4, 21.8, 26.6, 29, 31.4].map((y) => <rect key={`${k}-${y}`} x={7.2 + k * 4} y={y - 0.7} width="1.5" height="1.5" fill="#3a3a40" />))}
      </>
    )
    case 'usb': return (
      <>
        <path d="M17,24 C28,24 24,9 34,9 S40,39 48,30 V27" fill="none" stroke="#2b2d33" strokeWidth="3" strokeLinecap="round" />
        <rect x="7" y="18" width="12" height="12" rx="2" fill="#2b2d33" />
        <rect x="1" y="20" width="7" height="8" rx="0.8" fill="#b9bec6" /><path d="M3,22.5 h2 M3,25.5 h2" stroke="#5b5f68" strokeWidth="1.2" />
        <rect x="43" y="17" width="10" height="11" rx="2" fill="#2b2d33" /><rect x="45" y="12" width="6" height="6" rx="1" fill="#b9bec6" />
      </>
    )
    case 'led': {
      const kleur = LED_KLEUR_HEX[p.kleur]
      return (
        <>
          <path d="M28,29 V41 M36,29 V33 L38,35 V46" fill="none" stroke={METAAL} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M22,27 V13 A10,10 0 0 1 42,13 V27 Z" fill={kleur} fillOpacity="0.88" stroke="rgb(0 0 0 / 0.22)" strokeWidth="0.8" />
          <path d="M27,27 V19 L31.5,17 V27 M36,27 V18" fill="rgb(0 0 0 / 0.2)" stroke="rgb(0 0 0 / 0.3)" strokeWidth="1" />
          <rect x="20" y="26" width="24" height="4" rx="1.4" fill={kleur} stroke="rgb(0 0 0 / 0.22)" strokeWidth="0.8" />
          <path d="M25.5,14 A7,7 0 0 1 30,7" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )
    }
    case 'weerstand': return (
      <>
        <path d="M1,24 H63" stroke={METAAL} strokeWidth="1.8" />
        <path d="M14,18 Q14,15 17,15 H21 Q23,15 24.5,17 H39.5 Q41,15 43,15 H47 Q50,15 50,18 V30 Q50,33 47,33 H43 Q41,33 39.5,31 H24.5 Q23,33 21,33 H17 Q14,33 14,30 Z" fill="#8db3df" stroke="rgb(0 0 0 / 0.22)" strokeWidth="0.8" />
        {kleurcode(p.ohm).map((r, i) => {
          const rand = i === 0 || i === 4
          return <rect key={i} x={[17, 25.5, 29.5, 33.5, 44][i]} y={rand ? 15 : 17} width="2.6" height={rand ? 18 : 14} fill={RING_HEX[r]} />
        })}
        <path d="M18,19 Q32,20 46,19" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.4" strokeLinecap="round" />
      </>
    )
    case 'draad': {
      const kleuren = [...new Set(p.kleuren)].slice(0, 4)
      return (
        <>
          {kleuren.map((k, i) => (
            <g key={k} transform={`translate(${i * 3 - 4},${i * 5 - 5})`}>
              <path d="M10,32 C10,8 54,8 54,32" fill="none" stroke="rgb(0 0 0 / 0.18)" strokeWidth="3.4" />
              <path d="M10,32 C10,8 54,8 54,32" fill="none" stroke={DRAAD_KLEUR[k]} strokeWidth="2.6" />
              <rect x="8" y="29" width="4" height="7" rx="0.8" fill="#202125" /><rect x="52" y="29" width="4" height="7" rx="0.8" fill="#202125" />
              <path d="M10,36 v4 M54,36 v4" stroke={METAAL} strokeWidth="1.2" />
            </g>
          ))}
        </>
      )
    }
    case 'knop': return (
      <>
        <path d="M14,14 h-5 v6 M14,34 h-5 v6 M50,14 h5 v6 M50,34 h5 v6" fill="none" stroke={METAAL} strokeWidth="2" strokeLinecap="round" />
        <rect x="14" y="7" width="36" height="34" rx="3" fill="#202125" />
        <rect x="16.5" y="9.5" width="31" height="29" rx="1.5" fill="#c9cdd3" />
        <circle cx="32" cy="24" r="10" fill="#26272c" /><circle cx="32" cy="23" r="7.6" fill="#3b3d44" />
        {[[20, 13], [44, 13], [20, 35], [44, 35]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.4" fill="#6b7079" />)}
      </>
    )
    case 'chip': return (
      <>
        {reeks(8).map((i) => <g key={i} fill={METAAL}><rect x={8.4 + i * 6.2} y="9" width="3" height="7" rx="0.6" /><rect x={8.4 + i * 6.2} y="32" width="3" height="7" rx="0.6" /></g>)}
        <rect x="4" y="14" width="56" height="20" rx="2" fill="#26272c" />
        <path d="M4,20.5 A3.5,3.5 0 0 1 4,27.5" fill="#0f1012" />
        <circle cx="8.5" cy="31" r="1" fill="#7a7d85" />
        <text x="33" y="26.4" textAnchor="middle" fontSize="7" fontWeight="600" fill="#d3d6dc" fontFamily="'JetBrains Mono', monospace">{p.opdruk}</text>
      </>
    )
  }
}
