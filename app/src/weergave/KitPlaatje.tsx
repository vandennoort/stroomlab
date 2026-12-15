/**
 * Het plaatje van elk onderdeel uit de kit, voor het overzicht en de onderdeelkaart. Onderdelen die ook
 * in lessen zitten, gebruiken dezelfde tekening als de lijst bij Onderdelen.
 */
import type { ReactNode } from 'react'
import { OnderdeelPlaatje, PlaatjeVlak, type Plaatje } from '../les/OnderdeelPlaatje'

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

const METAAL = '#9aa0a8'
const ZWART = '#26272c'
const PRINT = '#1f5fa8'
const reeks = (n: number) => Array.from({ length: n }, (_, i) => i)

/** Aansluitpennen onder een module. */
function Pennen({ x, y, n, stap = 4 }: { x: number; y: number; n: number; stap?: number }) {
  return <path d={reeks(n).map((i) => `M${x + i * stap},${y} v7`).join(' ')} stroke={METAAL} strokeWidth="1.6" strokeLinecap="round" />
}

/** Een los printplaatje, zoals de meeste sensormodules. */
function Print({ x, y, b, h, kleur = PRINT }: { x: number; y: number; b: number; h: number; kleur?: string }) {
  return (
    <>
      <rect x={x} y={y} width={b} height={h} rx="2" fill={kleur} />
      <circle cx={x + 3.5} cy={y + 3.5} r="1.3" fill="#eceae4" /><circle cx={x + b - 3.5} cy={y + 3.5} r="1.3" fill="#eceae4" />
    </>
  )
}

const TEKENINGEN: Record<string, ReactNode> = {
  condensator: (
    <>
      <path d="M28,34 V46 M36,34 V43" stroke={METAAL} strokeWidth="1.8" strokeLinecap="round" />
      <rect x="22" y="5" width="20" height="30" rx="2.5" fill="#2b3350" />
      <rect x="35" y="8" width="5" height="25" fill="#c9cdd8" /><path d="M36.3,15 h2.4 M36.3,21 h2.4 M36.3,27 h2.4" stroke="#2b3350" strokeWidth="1.2" />
      <path d="M22.5,7.5 Q32,10 41.5,7.5" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.2" />
    </>
  ),
  transistor: (
    <>
      <path d="M26,29 V45 M32,29 V45 M38,29 V45" stroke={METAAL} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20,30 V16 A12,11 0 0 1 44,16 V30 Z" fill={ZWART} /><rect x="22" y="13" width="20" height="16" rx="1" fill="#33353c" />
      <text x="32" y="23.5" textAnchor="middle" fontSize="5.6" fontWeight="600" fill="#d3d6dc" fontFamily="'JetBrains Mono', monospace">S8050</text>
    </>
  ),
  'rgb-led': (
    <>
      <path d="M25,30 V41 M29.7,30 V46 M34.3,30 V41 M39,30 V39" stroke={METAAL} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M22,27 V13 A10,10 0 0 1 42,13 V27 Z" fill="#fbfbff" stroke="rgb(0 0 0 / 0.25)" strokeWidth="0.8" />
      <circle cx="28" cy="20" r="3.4" fill="#ff5252" fillOpacity="0.85" /><circle cx="36" cy="20" r="3.4" fill="#3d8bff" fillOpacity="0.85" /><circle cx="32" cy="14" r="3.4" fill="#2fc46b" fillOpacity="0.85" />
      <rect x="20" y="26" width="24" height="4" rx="1.4" fill="#eef0f6" stroke="rgb(0 0 0 / 0.25)" strokeWidth="0.8" />
    </>
  ),
  '7-segment': (
    <>
      <path d="M22,3 v5 M27,3 v5 M32,3 v5 M37,3 v5 M42,3 v5 M22,40 v5 M27,40 v5 M32,40 v5 M37,40 v5 M42,40 v5" stroke={METAAL} strokeWidth="1.6" />
      <rect x="18" y="6" width="28" height="36" rx="2" fill={ZWART} />
      <path d="M27,12 h9 M26,14 l-1,8 M37,14 l-1,8 M25.5,24 h9 M24.5,26 l-1,8 M35.5,26 l-1,8 M24,36 h9" stroke="#ff4d4d" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="40.5" cy="36" r="1.5" fill="#6b3033" />
    </>
  ),
  lcd: (
    <>
      <rect x="3" y="9" width="58" height="30" rx="2" fill="#1f7a4d" /><rect x="7" y="13" width="50" height="22" rx="1.5" fill={ZWART} />
      <rect x="10" y="16.5" width="44" height="15" rx="1" fill="#2f6fe0" />
      {[0, 1].map((r) => reeks(10).map((k) => <rect key={`${r}${k}`} x={12 + k * 4.1} y={18.5 + r * 6} width="3.1" height="4.8" fill="#fff" fillOpacity={(k + r * 3) % 4 === 3 ? 0.18 : 0.75} />))}
      <path d="M9,11 h30" stroke="#d9b44a" strokeWidth="1.4" strokeDasharray="1.4 2" />
    </>
  ),
  ws2812: (
    <>
      <rect x="1" y="15" width="62" height="18" rx="1.5" fill="#f6f6f4" stroke="#cfccc3" />
      {['#ff5252', '#ffb020', '#2fc46b', '#3d8bff'].map((k, i) => (
        <g key={k}><rect x={5 + i * 14.6} y="19" width="10" height="10" rx="1.5" fill="#fff" stroke="#bdbab0" strokeWidth="0.8" /><circle cx={10 + i * 14.6} cy="24" r="3.6" fill={k} /></g>
      ))}
      <path d="M1,18.5 h2 M1,24 h2 M1,29.5 h2 M61,18.5 h2 M61,24 h2 M61,29.5 h2" stroke="#c98a3a" strokeWidth="2" />
    </>
  ),
  buzzer: (
    <>
      <path d="M26,36 V45 M38,36 V43" stroke={METAAL} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16,14 V33 A16,5 0 0 0 48,33 V14 Z" fill={ZWART} /><ellipse cx="32" cy="14" rx="16" ry="6.5" fill="#3b3d44" /><ellipse cx="32" cy="14" rx="3.2" ry="1.5" fill="#0f1012" />
      <path d="M40,10.5 h4 M42,8.8 v3.4" stroke="#d3d6dc" strokeWidth="1" />
    </>
  ),
  speaker: (
    <>
      <circle cx="38" cy="24" r="19" fill={ZWART} /><circle cx="38" cy="24" r="15.5" fill="#4a4d55" /><circle cx="38" cy="24" r="12" fill="#33353c" /><circle cx="38" cy="24" r="5.5" fill="#6b7079" />
      <rect x="2" y="15" width="13" height="18" rx="1.5" fill={PRINT} /><rect x="5" y="20" width="7" height="7" rx="1" fill={ZWART} />
      <path d="M15,20 h6 M15,28 h6" stroke="#d92d2d" strokeWidth="1.6" />
    </>
  ),
  motor: (
    <>
      <rect x="44" y="22.4" width="15" height="3.2" rx="1" fill="#c9cdd3" /><rect x="40" y="18" width="5" height="12" rx="1" fill="#e7e4da" />
      <rect x="13" y="11" width="28" height="26" rx="4" fill="#b9bec6" /><path d="M14,16 h26" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" /><rect x="9" y="14" width="5" height="20" rx="1.5" fill={ZWART} />
      <path d="M9,19 C3,19 5,9 1,8" fill="none" stroke="#d92d2d" strokeWidth="2" strokeLinecap="round" /><path d="M9,29 C3,29 5,39 1,40" fill="none" stroke={ZWART} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  servo: (
    <>
      <rect x="8" y="25" width="48" height="4.5" rx="1" fill="#2763c9" /><rect x="15" y="17" width="34" height="26" rx="2" fill="#2f74e6" />
      <circle cx="40" cy="15" r="5" fill="#2763c9" /><path d="M23,9 L41,12 A3,3 0 0 1 41,17 L23,13 A2,2 0 0 1 23,9Z" fill="#f6f6f4" stroke="#bdbab0" strokeWidth="0.8" />
      <circle cx="40.5" cy="14.5" r="1.3" fill={METAAL} /><path d="M15,38 H4" stroke="#c96a1c" strokeWidth="2.6" /><path d="M15,41 H4" stroke="#7a4a25" strokeWidth="1.6" />
      <rect x="21" y="32" width="20" height="6" rx="1" fill="#fff" fillOpacity="0.85" />
    </>
  ),
  pomp: (
    <>
      <rect x="12" y="13" width="27" height="25" rx="6" fill="#f2f1ec" stroke="#bdbab0" /><rect x="38" y="16" width="8" height="19" rx="2" fill="#dcd9d1" stroke="#bdbab0" />
      <path d="M24,13 V4" stroke="#c6d9e8" strokeWidth="6" /><path d="M46,25.5 h9" stroke="#c6d9e8" strokeWidth="6" /><path d="M58,22 c3,4 3,6 0,7 c-3,-1 -3,-3 0,-7" fill="#3d8bff" />
      <path d="M12,21 C6,21 7,12 2,11" fill="none" stroke="#d92d2d" strokeWidth="1.8" strokeLinecap="round" /><path d="M12,30 C6,30 7,38 2,39" fill="none" stroke={ZWART} strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  kantel: (
    <>
      <path d="M29,33 V46 M35,33 V44" stroke={METAAL} strokeWidth="1.6" strokeLinecap="round" />
      <rect x="25" y="5" width="14" height="29" rx="3" fill="#c9cdd3" /><path d="M28,8 V30" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.8" /><rect x="25" y="28" width="14" height="6" rx="1" fill={ZWART} />
      <path d="M16,12 A20,20 0 0 0 15,28 M48,12 A20,20 0 0 1 49,28" fill="none" stroke="#8d9097" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="2 2.6" />
    </>
  ),
  potmeter: (
    <>
      <path d="M24,38 v8 M32,38 v8 M40,38 v8" stroke={METAAL} strokeWidth="1.8" strokeLinecap="round" />
      <rect x="16" y="8" width="32" height="31" rx="3" fill="#2f74e6" /><circle cx="32" cy="22" r="11.5" fill="#f2f1ec" stroke="#bdbab0" />
      <circle cx="32" cy="22" r="8.5" fill="#fff" stroke="#d6d3ca" strokeWidth="0.8" /><path d="M32,22 L37.5,16.5" stroke={ZWART} strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  joystick: (
    <>
      <Print x={12} y={6} b={40} h={36} kleur={ZWART} /><rect x="17" y="10" width="30" height="28" rx="2" fill="#4a4d55" />
      <circle cx="32" cy="24" r="12.5" fill="#17181b" /><circle cx="32" cy="23" r="9.5" fill="#33353c" /><circle cx="32" cy="22" r="5.5" fill="#4a4d55" />
      <path d="M6,15 h6 M6,20 h6 M6,25 h6 M6,30 h6 M6,35 h6" stroke={METAAL} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  ir: (
    <>
      <path d="M26,31 V45 M32,31 V45 M38,31 V45" stroke={METAAL} strokeWidth="1.8" strokeLinecap="round" />
      <rect x="20" y="7" width="24" height="25" rx="2.5" fill={ZWART} /><circle cx="32" cy="18" r="8" fill="#3b3d44" /><path d="M27,15 A6,6 0 0 1 32,12" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  ldr: (
    <>
      <path d="M27,33 V46 M37,33 V46" stroke={METAAL} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M22,8 H42 A14,14 0 0 1 42,32 H22 A14,14 0 0 1 22,8Z" fill="#efe3c8" stroke="#b89d66" />
      <path d="M22,14 H40 A2,2 0 0 1 40,18 H24 A2,2 0 0 0 24,22 H40 A2,2 0 0 1 40,26 H22" fill="none" stroke="#c2512f" strokeWidth="1.9" />
    </>
  ),
  thermistor: (
    <>
      <path d="M29,18 C29,30 25,30 25,46 M35,18 C35,30 39,30 39,46" fill="none" stroke={METAAL} strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="32" cy="13" rx="7" ry="9" fill={ZWART} /><path d="M28.5,10 A5,6 0 0 1 32,6.5" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  dht11: (
    <>
      <Pennen x={24} y={39} n={4} stap={5.3} />
      <rect x="18" y="4" width="28" height="36" rx="2.5" fill="#37a6e6" />
      {reeks(5).map((r) => reeks(3).map((k) => <rect key={`${r}${k}`} x={22 + k * 7.2} y={9 + r * 5.8} width="5.4" height="2.8" rx="0.8" fill="#1c6fa3" />))}
    </>
  ),
  pir: (
    <>
      <Pennen x={28} y={39} n={3} /><rect x="10" y="30" width="44" height="10" rx="1.5" fill="#1f7a4d" />
      <path d="M15,31 A17,23 0 0 1 49,31 Z" fill="#fbfaf7" stroke="#cfccc3" />
      <path d="M32,8.2 V31 M23,11 Q26,20 25,31 M41,11 Q38,20 39,31 M17,21 Q32,16 47,21" fill="none" stroke="#d6d3ca" strokeWidth="1" />
    </>
  ),
  lijn: (
    <>
      <Print x={17} y={4} b={30} h={33} /><Pennen x={27} y={37} n={3} stap={5} />
      <rect x="22" y="12" width="20" height="9" rx="1.5" fill={ZWART} /><circle cx="27" cy="16.5" r="2.7" fill="#b9dcff" /><circle cx="37" cy="16.5" r="2.7" fill="#4a4d55" />
      <rect x="25" y="26" width="7" height="7" rx="1" fill="#2f74e6" /><circle cx="28.5" cy="29.5" r="1.8" fill="#f2f1ec" /><circle cx="39" cy="29.5" r="1.5" fill="#ff4d4d" />
    </>
  ),
  grond: (
    <>
      <path d="M27,2 v6 M32,2 v6 M37,2 v6" stroke={METAAL} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M22,7 H42 V22 L39,44 L36,46 L34,22 H30 L28,46 L25,44 L22,22Z" fill="#1c1d21" /><path d="M25.5,24 L27,41 M38.5,24 L37,41" stroke="#d9b44a" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="27" y="11" width="10" height="6" rx="1" fill="#4a4d55" />
    </>
  ),
  obstakel: (
    <>
      <Print x={17} y={12} b={30} h={27} /><Pennen x={27} y={39} n={3} stap={5} />
      <path d="M22,14 V7 A3.5,3.5 0 0 1 29,7 V14Z" fill="#eef4fb" stroke="#9fb4c9" strokeWidth="0.8" /><path d="M35,14 V7 A3.5,3.5 0 0 1 42,7 V14Z" fill={ZWART} />
      <rect x="28" y="22" width="8" height="8" rx="1" fill="#2f74e6" /><circle cx="32" cy="26" r="2.1" fill="#f2f1ec" /><circle cx="41" cy="32" r="1.5" fill="#2fc46b" />
    </>
  ),
  ultrasoon: (
    <>
      <rect x="3" y="11" width="58" height="26" rx="2" fill={PRINT} /><Pennen x={26} y={37} n={4} />
      {[16.5, 47.5].map((x) => <g key={x}><circle cx={x} cy="23" r="10.5" fill="#c9cdd3" /><circle cx={x} cy="23" r="8" fill="#3b3d44" /><circle cx={x} cy="23" r="3.2" fill="#6b7079" /></g>)}
      <rect x="29" y="13.5" width="6" height="3.6" rx="1.6" fill="#e8ebef" />
    </>
  ),
}

/** `sleutel`: die van de kit (zie taal/nl/kit.ts). */
export function KitPlaatje({ sleutel, groot }: { sleutel: string; groot?: boolean }) {
  const bekend = BEKEND[sleutel]
  return bekend ? <OnderdeelPlaatje plaatje={bekend} groot={groot} /> : <PlaatjeVlak groot={groot}>{TEKENINGEN[sleutel]}</PlaatjeVlak>
}
