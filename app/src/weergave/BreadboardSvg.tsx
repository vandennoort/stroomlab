import { DRAAD_KLEUR } from './kleuren'
import { t } from '../taal'
import { useMemo, type ReactNode } from 'react'
import { KOLOMMEN, RAILS, RIJEN_BOVEN, RIJEN_ONDER, railGatBestaat, stripVan } from '../hardware/breadboard'
import { HEADER_J3, HEADER_J6, type Esp32Pin } from '../hardware/esp32'
import { aansluitingenVan, gebruiktBreadboard, kleurcode } from '../hardware/onderdelen'
import { RING_HEX } from './kleuren'
import type { Analyse, Net } from '../model/netten'
import { CHIP_NAAM, chipGaatjes } from '../hardware/chips'
import { SEGMENTEN, cijferGaatjes } from '../hardware/cijfer'
import { FRUIT_NOTEN, MODULES, STRIP_PIXELS, isMotor } from '../hardware/modules'
import { draairichting, helderheden } from '../model/elektriciteit'
import type { Aansluitpunt, Chip, Cijferdisplay, Draad, Knop, Led, Les, Module, ModuleBeeld, Onderdeel, RgbLed, Sensor, Transistor, Weerstand, Zoemer } from '../model/types'
import { SENSOREN, sensorWaarde } from '../hardware/sensoren'
import {
  BORD_HOOGTE, BORD_Y, BREADBOARD_HOOGTE, HEADER_START_KOLOM, indelingVan, J3_Y, J6_Y, KANAAL_Y, P,
  headerPositie, moduleHoek, positie, railY, rijY, type Indeling,
} from './geometrie'

const LED_KLEUR: Record<Led['kleur'], string> = {
  rood: '#ff3b3b', geel: '#ffd60a', groen: '#2fd27a', blauw: '#3d8bff', wit: '#f4f4f8',
}

export interface Markering {
  /** Net dat oplicht (hover op net, gaatje of onderdeel). */
  netten: Set<number>
  onderdeel: string | null
}

interface Props {
  les: Les
  analyse: Analyse
  /** Onderdelen die in deze bouwstap net zijn geplaatst. */
  nieuw: Set<string>
  stroom: boolean
  markering: Markering
  onMarkeer: (m: Markering) => void
  /** Knoppen die nu ingedrukt zijn, en wat er gebeurt als je er een indrukt of loslaat. */
  ingedrukt?: Set<string>
  onDruk?: (id: string, aan: boolean) => void
}

export function BreadboardSvg({ les, analyse, nieuw, stroom, markering, onMarkeer, ingedrukt = new Set(), onDruk }: Props) {
  const bk = les.bordKolom ?? HEADER_START_KOLOM
  const ind = useMemo(() => indelingVan(les), [les])
  const pos = (p: Aansluitpunt) => positie(p, ind)
  // Welk deel van het breadboard tonen we? Alles wat gebruikt wordt plus de header, met wat marge.
  const [kMin, kMax] = useMemo(() => {
    const ks = les.onderdelen.filter((o) => o.type !== 'module').flatMap(aansluitingenVan).map((a) => positie(a.punt, bk)?.kolom ?? bk)
    ks.push(bk, bk + HEADER_J3.length - 1)
    return [Math.max(1, Math.min(...ks) - 5), Math.min(KOLOMMEN, Math.max(...ks) + 5)]
  }, [les, bk])

  const x = (kolom: number) => (kolom - kMin + 1.8) * P
  const y = (v: number) => (v + 1.2) * P
  // Modules liggen rechts naast het bord: de tekening wordt breder (en soms hoger), het breadboard niet.
  const modules = les.onderdelen.filter((o): o is Module => o.type === 'module')
  const bbBreedte = (kMax - kMin + 3.2) * P
  const breedte = Math.max(bbBreedte, ...modules.map((m) => x(moduleHoek(m.model, ind).kolom + MODULES[m.model].breedte) + P))
  const hoogte = Math.max(y(BORD_Y + BORD_HOOGTE), ...modules.map((m) => y(moduleHoek(m.model, ind).y + MODULES[m.model].hoogte))) + P * 0.6
  // LEDs bovenin (poot in de bovenste rail) steken boven het breadboard uit: daar ruimte voor maken.
  const ledTop = Math.min(0, ...les.onderdelen.flatMap((o) => {
    if (o.type !== 'led') return []
    const ys = [pos(o.pootjes.anode), pos(o.pootjes.kathode)].map((q) => (q ? y(q.y) : Infinity))
    return [Math.min(...ys) - P * 2.9]
  }))
  // Zonder breadboard (alleen modules aan de ESP32): alleen het bord en de modules, strak bijgesneden.
  const metBreadboard = useMemo(() => gebruiktBreadboard(les), [les])
  const links = metBreadboard ? 0 : x(bk) - P * 2.8
  const top = metBreadboard ? ledTop : Math.min(y(BORD_Y), ...modules.map((m) => y(moduleHoek(m.model, ind).y))) - P * 0.8

  const bezet = useMemo(() => new Set(les.onderdelen.flatMap(aansluitingenVan).map((a) => a.punt)), [les])
  const stroomNetten = useMemo(
    () => new Set(stroom ? analyse.stroompaden.flatMap((p) => p.stappen.filter((s) => s.soort === 'net').map((s) => s.net.id)) : []),
    [analyse, stroom],
  )
  const stroomOnderdelen = useMemo(
    () => new Set(stroom ? analyse.stroompaden.flatMap((p) => p.stappen.filter((s) => s.soort === 'onderdeel').map((s) => s.onderdeel.id)) : []),
    [analyse, stroom],
  )
  const draadRichting = useMemo(() => berekenDraadRichting(analyse), [analyse])
  const helder = useMemo(() => (stroom ? helderheden(analyse.stroompaden) : new Map<string, number>()), [analyse, stroom])

  const netVanStrip = (strip: string): Net | undefined => analyse.netten.find((n) => n.strips.has(strip))
  const markeerPunt = (punt: Aansluitpunt) => {
    const net = netVanStrip(stripVan(punt))
    onMarkeer({ netten: new Set(net ? [net.id] : []), onderdeel: null })
  }
  const markeerOnderdeel = (o: Onderdeel) =>
    onMarkeer({ netten: new Set((analyse.nettenVanOnderdeel.get(o.id) ?? []).map((n) => n.id)), onderdeel: o.id })
  const wis = () => onMarkeer({ netten: new Set(), onderdeel: null })

  const gatKlasse = (punt: Aansluitpunt) => {
    const net = bezet.has(punt) || markering.netten.size ? netVanStrip(stripVan(punt)) : undefined
    const k = ['gat']
    if (bezet.has(punt)) k.push('gat--bezet')
    if (net && markering.netten.has(net.id)) k.push('gat--actief')
    return k.join(' ')
  }

  const kolommen = Array.from({ length: kMax - kMin + 1 }, (_, i) => kMin + i)
  const isGedimd = (o: Onderdeel) => markering.onderdeel !== null && markering.onderdeel !== o.id

  return (
    <svg className="bb" viewBox={`${links} ${top} ${breedte - links} ${hoogte - top}`} role="img" aria-label={`Breadboard voor les ${les.nummer}`} onMouseLeave={wis}>
      <defs>
        <filter id="gloed" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id="led-glans" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* ── Breadboard ── */}
      {metBreadboard && <>
      <rect className="bb-plaat" x={P * 0.3} y={y(-0.6)} width={bbBreedte - P * 0.6} height={BREADBOARD_HOOGTE * P + P * 0.4} rx={P * 0.5} />
      <rect className="bb-kanaal" x={P * 0.3} y={y(KANAAL_Y) - P * 0.35} width={bbBreedte - P * 0.6} height={P * 0.7} />
      {(['boven', 'onder'] as const).map((kant) => (
        <g key={kant}>
          <line className="rail-lijn rail-lijn--min" x1={P} x2={bbBreedte - P} y1={y(railY(`${kant}-`)) - P * 0.55} y2={y(railY(`${kant}-`)) - P * 0.55} />
          <line className="rail-lijn rail-lijn--plus" x1={P} x2={bbBreedte - P} y1={y(railY(`${kant}+`)) + P * 0.55} y2={y(railY(`${kant}+`)) + P * 0.55} />
        </g>
      ))}

      {kolommen.map((k) => (
        <g key={k}>
          {k % 5 === 0 && (
            <>
              <text className="bb-label" x={x(k)} y={y(rijY('a') - 1.05)}>{k}</text>
              <text className="bb-label" x={x(k)} y={y(rijY('j') + 1.35)}>{k}</text>
            </>
          )}
          {[...RIJEN_BOVEN, ...RIJEN_ONDER].map((r) => {
            const punt = `${r}${k}` as Aansluitpunt
            return <rect key={r} className={gatKlasse(punt)} x={x(k) - P * 0.17} y={y(rijY(r)) - P * 0.17} width={P * 0.34} height={P * 0.34} rx={P * 0.06} onMouseEnter={() => markeerPunt(punt)} />
          })}
          {railGatBestaat(k) &&
            RAILS.map((rail) => {
              const punt = `${rail}:${k}` as Aansluitpunt
              return <rect key={rail} className={gatKlasse(punt)} x={x(k) - P * 0.17} y={y(railY(rail)) - P * 0.17} width={P * 0.34} height={P * 0.34} rx={P * 0.06} onMouseEnter={() => markeerPunt(punt)} />
            })}
        </g>
      ))}
      {RIJEN_BOVEN.concat(RIJEN_ONDER).map((r) => (
        <text key={r} className="bb-label bb-label--rij" x={x(kMin) - P * 0.75} y={y(rijY(r)) + P * 0.18}>{r}</text>
      ))}
      </>}

      {/* ── Uitbreidingsbord ── */}
      <rect className="bord" x={x(bk) - P * 2.2} y={y(BORD_Y)} width={P * (HEADER_J3.length + 3.4)} height={BORD_HOOGTE * P} rx={P * 0.6} />
      <text className="bord-naam" x={x(bk + 6.5)} y={y(BORD_Y + BORD_HOOGTE / 2) + P * 0.25}>ESP32 · uitbreidingsbord</text>
      {([[HEADER_J3, J3_Y, -1], [HEADER_J6, J6_Y, 1]] as const).map(([header, hy, labelKant]) =>
        header.map((pin, i) => {
          const actief = analyse.netten.some((n) => n.bordPinnen.includes(pin as Esp32Pin) && markering.netten.has(n.id))
          // Een pin als GND staat op beide headers; "bezet" alleen waar de draad echt zit.
          const gebruikt = bezet.has(`esp32:${pin}` as Aansluitpunt) && headerPositie(pin as Esp32Pin, bk).y === hy
          return (
            <g key={`${hy}-${pin}`} onMouseEnter={() => markeerPunt(`esp32:${pin}` as Aansluitpunt)}>
              <rect className={`header-pin${gebruikt ? ' header-pin--bezet' : ''}${actief ? ' header-pin--actief' : ''}`} x={x(bk + i) - P * 0.3} y={y(hy) - P * 0.3} width={P * 0.6} height={P * 0.6} rx={P * 0.1} />
              <text className={`header-label${actief || gebruikt ? ' header-label--nadruk' : ''}`} transform={`translate(${x(bk + i) + P * 0.15}, ${y(hy) + labelKant * P * 0.6}) rotate(-90)`} textAnchor={labelKant < 0 ? 'start' : 'end'}>{pin}</text>
            </g>
          )
        }),
      )}

      {/* ── Onderdelen: eerst draden, dan componenten erbovenop ── */}
      {[...les.onderdelen].sort((a, b) => (a.type === 'draad' ? 0 : 1) - (b.type === 'draad' ? 0 : 1)).map((o) => {
        const klasse = ['onderdeel', nieuw.has(o.id) && 'onderdeel--nieuw', isGedimd(o) && 'onderdeel--gedimd', stroomOnderdelen.has(o.id) && 'onderdeel--stroom'].filter(Boolean).join(' ')
        const props = { className: klasse, onMouseEnter: () => markeerOnderdeel(o), pos }
        switch (o.type) {
          case 'draad': {
            const inStroom = stroomNetten.has(analyse.netVan.get(`${o.id}.van`)?.id ?? -1)
            return <DraadVorm key={o.id} d={o} x={x} y={y} stroom={inStroom} omgekeerd={draadRichting.get(o.id) === 'terug'} {...props} />
          }
          case 'weerstand':
            return <WeerstandVorm key={o.id} w={o} x={x} y={y} {...props} />
          case 'led':
            return <LedVorm key={o.id} led={o} x={x} y={y} aan={stroomOnderdelen.has(o.id)} licht={helder.get(o.id) ?? 0} {...props} />
          case 'knop':
            return <KnopVorm key={o.id} knop={o} x={x} y={y} ingedrukt={ingedrukt.has(o.id)} onDruk={onDruk} {...props} />
          case 'chip':
            return <ChipVorm key={o.id} chip={o} x={x} y={y} {...props} />
          case 'rgb-led':
            return <RgbVorm key={o.id} led={o} x={x} y={y} helder={helder} {...props} />
          case 'cijfer':
            return <CijferVorm key={o.id} c={o} x={x} y={y} helder={helder} {...props} />
          case 'module':
            return <ModuleVorm key={o.id} m={o} x={x} y={y} ind={ind} aan={(helder.get(o.id) ?? 0) > 0} draai={draairichting(helder, o.id)} beeld={analyse.toestand.beeld.get(o.id)} sensoren={analyse.toestand.sensoren} {...props} />
          case 'transistor':
            return <TransistorVorm key={o.id} tr={o} x={x} y={y} {...props} />
          case 'zoemer':
            return <ZoemerVorm key={o.id} z={o} x={x} y={y} aan={(helder.get(o.id) ?? 0) > 0} {...props} />
          case 'sensor':
            return <SensorVorm key={o.id} s={o} x={x} y={y} sensoren={analyse.toestand.sensoren} {...props} />
        }
      })}
    </svg>
  )
}

// ── Vormen ────────────────────────────────────────────────────────────────────

type Schaal = (v: number) => number
interface VormProps { x: Schaal; y: Schaal; className: string; onMouseEnter: () => void; pos: (p: Aansluitpunt) => { kolom: number; y: number } | null }

function DraadVorm({ d, x, y, pos, stroom, omgekeerd, ...g }: VormProps & { d: Draad; stroom: boolean; omgekeerd: boolean }) {
  const a = pos(d.van), b = pos(d.naar)
  if (!a || !b) return null
  const [x1, y1, x2, y2] = [x(a.kolom), y(a.y), x(b.kolom), y(b.y)]
  const naarBord = d.van.startsWith('esp32:') || d.naar.startsWith('esp32:')
  const pad = naarBord
    ? `M${x1},${y1} C${x1},${y1 + (y2 - y1) * 0.55} ${x2},${y2 - (y2 - y1) * 0.55} ${x2},${y2}`
    : (() => {
        // Recht omhoog of omlaag (naar een rail): een rechte draad.
        if (Math.abs(x2 - x1) < P * 0.5) return `M${x1},${y1} L${x2},${y2}`
        // Lange draden in de onderste helft lopen in een boog onder het bord door, zoals in de bron;
        // hoe langer, hoe dieper, zodat ze niet over elkaar heen vallen.
        const lengte = Math.hypot(x2 - x1, y2 - y1)
        const onder = Math.min(y1, y2) > y(KANAAL_Y) && lengte > P * 6
        const boog = onder ? Math.min(lengte * 0.28, P * 9) : Math.min(lengte * 0.3, P * 1.6)
        const cy = onder ? Math.max(y1, y2) + boog : Math.min(y1, y2) - boog
        return `M${x1},${y1} Q${(x1 + x2) / 2},${cy} ${x2},${y2}`
      })()
  const kleur = DRAAD_KLEUR[d.kleur]
  return (
    <g {...g} data-onderdeel={d.id}>
      <path d={pad} className="draad-rand" strokeWidth={P * 0.42} />
      <path d={pad} className="draad" stroke={kleur} strokeWidth={P * 0.3} />
      {stroom && <path d={pad} className={`draad-stroom${omgekeerd ? ' draad-stroom--terug' : ''}`} strokeWidth={P * 0.14} />}
      <circle cx={x1} cy={y1} r={P * 0.2} className="draad-eind" fill={kleur} />
      <circle cx={x2} cy={y2} r={P * 0.2} className="draad-eind" fill={kleur} />
      <path d={pad} className="raakvlak" strokeWidth={P * 0.9} />
    </g>
  )
}

function WeerstandVorm({ w, x, y, pos, ...g }: VormProps & { w: Weerstand }) {
  const a = pos(w.pootjes.a), b = pos(w.pootjes.b)
  if (!a || !b) return null
  const [x1, y1, x2, y2] = [x(a.kolom), y(a.y), x(b.kolom), y(b.y)]
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
  const hoek = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  const lengte = Math.min(Math.hypot(x2 - x1, y2 - y1) * 0.62, P * 3.2)
  const h = P * 0.62
  const ringen = kleurcode(w.ohm)
  return (
    <g {...g} data-onderdeel={w.id}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} className="poot" strokeWidth={P * 0.12} />
      <g transform={`translate(${mx},${my}) rotate(${hoek})`}>
        <rect x={-lengte / 2} y={-h / 2} width={lengte} height={h} rx={h / 2} className="weerstand-lijf" />
        {ringen.map((r, i) => {
          const pos = i < 4 ? -lengte * 0.3 + i * lengte * 0.13 : lengte * 0.3
          return <rect key={i} x={pos - P * 0.07} y={-h / 2} width={P * 0.14} height={h} fill={RING_HEX[r]} />
        })}
      </g>
      <circle cx={x1} cy={y1} r={P * 0.12} className="poot-eind" />
      <circle cx={x2} cy={y2} r={P * 0.12} className="poot-eind" />
      <rect x={Math.min(x1, x2) - P * 0.3} y={Math.min(y1, y2) - P * 0.5} width={Math.abs(x2 - x1) + P * 0.6} height={Math.abs(y2 - y1) + P} className="raakvlak" />
    </g>
  )
}

function LedVorm({ led, x, y, pos, aan, licht, ...g }: VormProps & { led: Led; aan: boolean; licht: number }) {
  const a = pos(led.pootjes.anode), k = pos(led.pootjes.kathode)
  if (!a || !k) return null
  const [ax, ay, kx, ky] = [x(a.kolom), y(a.y), x(k.kolom), y(k.y)]
  const cx = (ax + kx) / 2
  const voetY = Math.min(ay, ky) - P * 1.3
  const r = P * 0.62
  const kleur = LED_KLEUR[led.kleur]
  const kop = `M${cx - r},${voetY} L${cx - r},${voetY - r * 1.1} A${r},${r} 0 0 1 ${cx + r},${voetY - r * 1.1} L${cx + r},${voetY} Z`
  // Lange poot (anode) loopt met een knikje, zoals bij een echte LED.
  return (
    <g {...g} data-onderdeel={led.id}>
      <path d={`M${kx},${ky} L${kx},${voetY + P * 0.4} L${cx - r * 0.45},${voetY}`} className="poot" strokeWidth={P * 0.1} fill="none" />
      <path d={`M${ax},${ay} L${ax},${voetY + P * 0.6} L${ax - P * 0.15},${voetY + P * 0.35} L${cx + r * 0.45},${voetY}`} className="poot" strokeWidth={P * 0.1} fill="none" />
      {aan && licht > 0 && <circle cx={cx} cy={voetY - r * 0.9} r={r * 1.9} fill={kleur} className="led-schijn" filter="url(#gloed)" style={{ opacity: 0.55 * licht }} />}
      <rect x={cx - r * 1.15} y={voetY - P * 0.05} width={r * 2.3} height={P * 0.22} rx={P * 0.05} fill={kleur} opacity={0.9} />
      <path d={kop} fill={kleur} className={`led-kop${aan ? ' led-kop--aan' : ''}`} />
      <path d={kop} fill="url(#led-glans)" pointerEvents="none" />
      <text className="led-plus" x={ax + P * 0.35} y={ay - P * 0.6}>+</text>
      <circle cx={ax} cy={ay} r={P * 0.12} className="poot-eind" />
      <circle cx={kx} cy={ky} r={P * 0.12} className="poot-eind" />
      <rect x={cx - r * 1.3} y={voetY - r * 2.4} width={r * 2.6} height={Math.max(ay, ky) - voetY + r * 2.6} className="raakvlak" />
    </g>
  )
}

function KnopVorm({ knop, x, y, pos, ingedrukt, onDruk, ...g }: VormProps & { knop: Knop; ingedrukt: boolean; onDruk?: (id: string, aan: boolean) => void }) {
  const punten = Object.values(knop.pootjes).map(pos)
  if (punten.some((q) => !q)) return null
  const xs = punten.map((q) => x(q!.kolom)), ys = punten.map((q) => y(q!.y))
  const [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2
  const z = Math.max(x2 - x1, y2 - y1) / 2 + P * 0.45
  const los = () => onDruk?.(knop.id, false)
  return (
    <g {...g} data-onderdeel={knop.id} className={`${g.className} knop${ingedrukt ? ' knop--in' : ''}${onDruk ? ' knop--drukbaar' : ''}`}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); onDruk?.(knop.id, true) }} onPointerUp={los} onPointerCancel={los}
      role={onDruk ? 'button' : undefined} aria-pressed={onDruk ? ingedrukt : undefined} aria-label={onDruk ? t.schema.houdIngedrukt : undefined}>
      {xs.map((px, i) => <circle key={i} cx={px} cy={ys[i]} r={P * 0.12} className="poot-eind" />)}
      <rect x={cx - z} y={cy - z} width={z * 2} height={z * 2} rx={P * 0.18} className="knop-lijf" />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy], i) => <circle key={i} cx={cx + dx * z * 0.68} cy={cy + dy * z * 0.68} r={P * 0.14} className="knop-schroef" />)}
      <circle cx={cx} cy={cy} r={z * 0.52} className="knop-dop" />
    </g>
  )
}

function ChipVorm({ chip, x, y, pos, ...g }: VormProps & { chip: Chip }) {
  const gaten = chipGaatjes(chip)
  if (!gaten) return null
  const punten = [...gaten.values()].map(pos)
  if (punten.some((q) => !q)) return null
  const xs = punten.map((q) => x(q!.kolom))
  const [x1, x2] = [Math.min(...xs) - P * 0.55, Math.max(...xs) + P * 0.55]
  const [y1, y2] = [y(rijY('e')) - P * 0.05, y(rijY('f')) + P * 0.05]
  const links = pos(chip.pin1)!.y === rijY('f')
  const ky = (y1 + y2) / 2
  const kx = links ? x1 : x2
  return (
    <g {...g} data-onderdeel={chip.id}>
      {punten.map((q, i) => <rect key={i} x={x(q!.kolom) - P * 0.16} y={y(q!.y) - P * 0.2} width={P * 0.32} height={P * 0.4} rx={P * 0.04} className="chip-poot" />)}
      <rect x={x1} y={y1 + P * 0.12} width={x2 - x1} height={y2 - y1 - P * 0.24} rx={P * 0.12} className="chip-blok" />
      <path d={`M${kx},${ky - P * 0.32} A${P * 0.32},${P * 0.32} 0 0 ${links ? 1 : 0} ${kx},${ky + P * 0.32}`} className="chip-inkeping-bb" />
      <circle cx={links ? x1 + P * 0.42 : x2 - P * 0.42} cy={links ? y2 - P * 0.42 : y1 + P * 0.42} r={P * 0.09} className="chip-stip-bb" />
      <text x={(x1 + x2) / 2} y={ky + P * 0.2} className="chip-tekst-bb">{CHIP_NAAM[chip.model]}</text>
    </g>
  )
}

function RgbVorm({ led, x, y, pos, helder, ...g }: VormProps & { led: RgbLed; helder: Map<string, number> }) {
  const namen = ['rood', 'kathode', 'groen', 'blauw'] as const
  const ps = namen.map((n) => pos(led.pootjes[n]))
  if (ps.some((q) => !q)) return null
  const xs = ps.map((q) => x(q!.kolom)), ys = ps.map((q) => y(q!.y))
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2
  const voetY = Math.min(...ys) - P * 1.5
  const r = P * 0.72
  const [hr, hg, hb] = (['rood', 'groen', 'blauw'] as const).map((k) => helder.get(`${led.id}.${k}`) ?? 0)
  const aan = Math.max(hr, hg, hb) > 0
  const mix = `rgb(${Math.round(255 * Math.min(1, hr))}, ${Math.round(255 * Math.min(1, hg))}, ${Math.round(255 * Math.min(1, hb))})`
  const kop = `M${cx - r},${voetY} L${cx - r},${voetY - r * 1.1} A${r},${r} 0 0 1 ${cx + r},${voetY - r * 1.1} L${cx + r},${voetY} Z`
  const letters = ['R', '−', 'G', 'B']
  return (
    <g {...g} data-onderdeel={led.id}>
      {xs.map((px, i) => (
        <path key={i} d={`M${px},${ys[i]} L${px},${voetY + P * 0.5} L${cx + (i - 1.5) * r * 0.4},${voetY}`} className="poot" strokeWidth={P * 0.1} fill="none" />
      ))}
      {aan && <circle cx={cx} cy={voetY - r * 0.9} r={r * 2} fill={mix} className="led-schijn" filter="url(#gloed)" />}
      <rect x={cx - r * 1.15} y={voetY - P * 0.05} width={r * 2.3} height={P * 0.22} rx={P * 0.05} fill="#e8e9ee" />
      <path d={kop} fill={aan ? mix : '#eef0f6'} className={`led-kop rgb-kop${aan ? ' led-kop--aan' : ''}`} />
      <path d={kop} fill="url(#led-glans)" pointerEvents="none" />
      {xs.map((px, i) => <text key={i} className="rgb-letter" x={px} y={ys[i] - P * 0.55}>{letters[i]}</text>)}
      {xs.map((px, i) => <circle key={i} cx={px} cy={ys[i]} r={P * 0.12} className="poot-eind" />)}
      <rect x={cx - r * 1.4} y={voetY - r * 2.4} width={r * 2.8} height={Math.max(...ys) - voetY + r * 2.6} className="raakvlak" />
    </g>
  )
}

/** Een TO-92-transistor van boven: een halve schijf met de platte kant naar voren, pootjes naar het gaatje. */
function TransistorVorm({ tr, x, y, pos, ...g }: VormProps & { tr: Transistor }) {
  const namen = ['e', 'b', 'c'] as const
  const ps = namen.map((n) => pos(tr.pootjes[n]))
  if (ps.some((q) => !q)) return null
  const xs = ps.map((q) => x(q!.kolom)), ys = ps.map((q) => y(q!.y))
  const cx = xs[1]
  const r = P * 0.95
  const voetY = Math.min(...ys) - P * 1.1
  const lijf = `M${cx - r},${voetY} A${r},${r} 0 0 1 ${cx + r},${voetY} Z`
  return (
    <g {...g} data-onderdeel={tr.id}>
      {xs.map((px, i) => (
        <path key={i} d={`M${px},${ys[i]} L${px},${voetY + P * 0.45} L${cx + (i - 1) * r * 0.55},${voetY}`} className="poot" strokeWidth={P * 0.1} fill="none" />
      ))}
      <path d={lijf} className="transistor-lijf" />
      <text className="transistor-tekst" x={cx} y={voetY - r * 0.3}>S8050</text>
      {xs.map((px, i) => <text key={i} className="rgb-letter" x={px} y={ys[i] - P * 0.45}>{['E', 'B', 'C'][i]}</text>)}
      {xs.map((px, i) => <circle key={i} cx={px} cy={ys[i]} r={P * 0.12} className="poot-eind" />)}
      <rect x={cx - r * 1.2} y={voetY - r * 1.2} width={Math.max(r * 2.4, Math.max(...xs) - cx + r * 1.2 + r * 1.2)} height={Math.max(...ys) - voetY + r * 1.4} className="raakvlak" />
    </g>
  )
}

/** Een ronde zoemer van boven, over zijn twee pootjes. Zoemt hij, dan gaan er golven vanaf. */
function ZoemerVorm({ z, x, y, pos, aan, ...g }: VormProps & { z: Zoemer; aan: boolean }) {
  const plus = pos(z.pootjes.plus), min = pos(z.pootjes.min)
  if (!plus || !min) return null
  const px = x(plus.kolom), py = y(plus.y), mx = x(min.kolom), my = y(min.y)
  const cx = (px + mx) / 2, cy = (py + my) / 2
  const r = P * 2.35
  const naarPlus = px > cx ? 1 : -1
  return (
    <g {...g} data-onderdeel={z.id}>
      {aan && [0, 1, 2].map((i) => <circle key={i} cx={cx} cy={cy} r={r} className="zoemer-golf" style={{ animationDelay: `${i * 0.33}s` }} />)}
      <circle cx={cx} cy={cy} r={r} className={`zoemer-lijf${z.soort === 'passief' ? ' zoemer-lijf--passief' : ''}`} />
      <circle cx={cx} cy={cy} r={r * 0.68} className="zoemer-ring" />
      <circle cx={cx} cy={cy} r={r * 0.2} className="zoemer-gat" />
      <text className="zoemer-plus" x={cx + naarPlus * r * 0.45} y={cy + P * 0.25}>+</text>
      <circle cx={px} cy={py} r={P * 0.14} className="poot-eind" />
      <circle cx={mx} cy={my} r={P * 0.14} className="poot-eind" />
      <circle cx={cx} cy={cy} r={r} className="raakvlak" />
    </g>
  )
}

/** Segmenten van het display, als lijnen in een vak van 0–1 (breed) bij 0–1,6 (hoog). */
const SEG_LIJN: Record<string, [number, number, number, number]> = {
  a: [0.22, 0.1, 0.78, 0.1], b: [0.82, 0.16, 0.78, 0.74], c: [0.76, 0.86, 0.72, 1.44], d: [0.18, 1.5, 0.7, 1.5],
  e: [0.24, 0.86, 0.2, 1.44], f: [0.28, 0.16, 0.24, 0.74], g: [0.26, 0.8, 0.76, 0.8], dp: [0.9, 1.5, 0.9, 1.5],
}

function CijferVorm({ c, x, y, pos, helder, ...g }: VormProps & { c: Cijferdisplay; helder: Map<string, number> }) {
  const gaten = cijferGaatjes(c)
  if (!gaten) return null
  const punten = [...gaten.values()].map(pos)
  if (punten.some((q) => !q)) return null
  const xs = punten.map((q) => x(q!.kolom))
  const [x1, x2] = [Math.min(...xs) - P * 0.5, Math.max(...xs) + P * 0.5]
  const [y1, y2] = [y(rijY('d')) - P * 0.6, y(rijY('h')) + P * 0.6]
  const b = (x2 - x1) * 0.62, h = b * 1.6
  const ox = (x1 + x2) / 2 - b / 2 - P * 0.1, oy = (y1 + y2) / 2 - h / 2
  return (
    <g {...g} data-onderdeel={c.id}>
      {punten.map((q, i) => <circle key={i} cx={x(q!.kolom)} cy={y(q!.y)} r={P * 0.12} className="poot-eind" />)}
      <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} rx={P * 0.15} className="cijfer-lijf" />
      {SEGMENTEN.map((seg) => {
        const [ax, ay, bx, by] = SEG_LIJN[seg]
        const aan = (helder.get(`${c.id}.${seg}`) ?? 0) > 0
        const k = `cijfer-seg${aan ? ' cijfer-seg--aan' : ''}`
        return seg === 'dp'
          ? <circle key={seg} cx={ox + ax * b} cy={oy + ay * b} r={P * 0.18} className={k} />
          : <line key={seg} x1={ox + ax * b} y1={oy + ay * b} x2={ox + bx * b} y2={oy + by * b} strokeWidth={P * 0.26} className={k} />
      })}
    </g>
  )
}

function ModuleVorm({ m, x, y, pos, ind, aan, draai, beeld, sensoren, ...g }: VormProps & { m: Module; ind: Indeling; aan: boolean; draai: number; beeld?: ModuleBeeld; sensoren: Map<string, number> }) {
  const def = MODULES[m.model]
  const hoek = moduleHoek(m.model, ind)
  const [x1, y1] = [x(hoek.kolom), y(hoek.y)]
  const [b, h] = [def.breedte * P, def.hoogte * P]
  const pinnen = def.pinnen.map((p) => ({ naam: p.naam, q: pos(`mod:${m.model}:${p.naam}`)! }))
  // Punt binnen de module, in gaatjes vanaf de linkerbovenhoek.
  const px = (k: number) => x1 + k * P
  const py = (k: number) => y1 + k * P
  const draaiKlasse = draai ? ` draait${draai < 0 ? ' draait--linksom' : ''}` : ''
  let lijf: ReactNode = null
  switch (m.model) {
    case 'lcd1602':
      lijf = (
        <>
          <rect x={x1} y={y1} width={b} height={h} rx={P * 0.3} className="lcd-print" />
          <rect x={x1 + P * 2} y={y1 + P * 2.1} width={b - P * 3.4} height={h - P * 4.2} rx={P * 0.2} className="lcd-rand" />
          <rect x={x1 + P * 2.6} y={y1 + P * 3.2} width={b - P * 4.6} height={h - P * 6.4} rx={P * 0.1} className={`lcd-scherm${aan ? ' lcd-scherm--aan' : ''}`} />
          {aan && [0, 1].map((r) => (
            <text key={r} className="lcd-tekst" x={x1 + P * 3.1} y={y1 + P * (5.2 + r * 3.2)} textLength={undefined}>{(beeld?.regels?.[r] ?? '').replace(/ /g, '\u00a0')}</text>
          ))}
        </>
      )
      break
    case 'ws2812':
      lijf = (
        <>
          <rect x={x1} y={y1} width={b} height={h} rx={P * 0.2} className="strip-band" />
          {Array.from({ length: STRIP_PIXELS }, (_, i) => {
            const kleur = aan ? beeld?.pixels?.[i] : undefined
            const cx = x1 + (b / STRIP_PIXELS) * (i + 0.5)
            return (
              <g key={i}>
                <rect x={cx - P * 0.9} y={y1 + h / 2 - P * 0.9} width={P * 1.8} height={P * 1.8} rx={P * 0.15} className="strip-huis" />
                {kleur && kleur !== '#000000' && <circle cx={cx} cy={y1 + h / 2} r={P * 1.3} fill={kleur} className="led-schijn" filter="url(#gloed)" />}
                <circle cx={cx} cy={y1 + h / 2} r={P * 0.55} fill={kleur ?? '#d9d4c8'} className="strip-lens" />
              </g>
            )
          })}
        </>
      )
      break
    case 'motor':
      // Van boven: lipjes links (geel kapje), het grijze lijf, de as en een propeller rechts.
      lijf = (
        <>
          <rect x={px(0.6)} y={py(1.6)} width={P * 1.8} height={P * 5.8} rx={P * 0.4} className="motor-kap" />
          <rect x={px(2.2)} y={py(1)} width={P * 7.6} height={P * 7} rx={P * 1.2} className="motor-lijf" />
          <path d={`M${px(2.8)},${py(2.2)} h${P * 6.4}`} className="motor-glans" />
          <rect x={px(9.8)} y={py(4.2)} width={P * 1.8} height={P * 0.6} className="motor-as" />
          <g className={`propeller${draaiKlasse}`} style={{ transformOrigin: `${px(12.4)}px ${py(4.5)}px` }}>
            {[0, 120, 240].map((a) => (
              <ellipse key={a} cx={px(12.4)} cy={py(2.7)} rx={P * 0.9} ry={P * 1.8} className="propeller-blad" transform={`rotate(${a} ${px(12.4)} ${py(4.5)})`} />
            ))}
            <circle cx={px(12.4)} cy={py(4.5)} r={P * 0.6} className="propeller-naaf" />
          </g>
        </>
      )
      break
    case 'pomp':
      // Een dompelpompje op zijn kant: zwart lijf, uitloop rechts. Loopt hij, dan spuit er water uit.
      lijf = (
        <>
          <rect x={px(1.4)} y={py(1.5)} width={P * 9.6} height={P * 7} rx={P * 1.6} className="pomp-lijf" />
          <rect x={px(10.6)} y={py(2.6)} width={P * 1.4} height={P * 4.8} rx={P * 0.3} className="pomp-kop" />
          <rect x={px(12)} y={py(4.3)} width={P * 3.2} height={P * 1.4} rx={P * 0.3} className="pomp-uitloop" />
          {aan && [0, 1, 2].map((i) => (
            <circle key={i} cx={px(15.6)} cy={py(5)} r={P * 0.45} className={`pomp-druppel${draaiKlasse}`} style={{ animationDelay: `${i * 0.25}s` }} />
          ))}
        </>
      )
      break
    case 'servo': {
      // Van boven: blauw huisje met lipjes, de witte arm draait om de as. 0° wijst naar rechts, 180° naar links.
      const graden = beeld?.hoek ?? 90
      const [ax, ay] = [px(9.6), py(4.5)]
      lijf = (
        <>
          <rect x={px(0.6)} y={py(3.8)} width={P * 13} height={P * 1.4} rx={P * 0.3} className="servo-lip" />
          <rect x={px(2)} y={py(1.6)} width={P * 10.2} height={P * 5.8} rx={P * 0.4} className="servo-lijf" />
          <circle cx={ax} cy={ay} r={P * 1.5} className="servo-kop" />
          <g className="servo-arm" style={{ transform: `rotate(${-graden}deg)`, transformOrigin: `${ax}px ${ay}px` }}>
            <path d={`M${ax - P * 0.7},${ay - P * 0.55} L${ax + P * 4.6},${ay - P * 0.3} A${P * 0.3},${P * 0.3} 0 0 1 ${ax + P * 4.6},${ay + P * 0.3} L${ax - P * 0.7},${ay + P * 0.55} Z`} className="servo-armpje" />
            <circle cx={ax} cy={ay} r={P * 0.35} className="servo-schroef" />
          </g>
        </>
      )
      break
    }
  }
  if (!lijf) lijf = <SensorModuleLijf m={m} px={px} py={py} b={b} h={h} aan={aan} sensoren={sensoren} />
  return (
    <g {...g} data-onderdeel={m.id}>
      {lijf}
      {pinnen.map(({ naam, q }) => (
        <g key={naam}>
          <line x1={x(q.kolom)} y1={y(q.y)} x2={x1 + P * 0.3} y2={y(q.y)} className="poot" strokeWidth={P * 0.14} />
          <rect x={x(q.kolom) - P * 0.25} y={y(q.y) - P * 0.25} width={P * 0.5} height={P * 0.5} className="header-pin header-pin--bezet" />
          {!isMotor(m.model) && <text className="module-pin" x={x1 + P * 0.5} y={y(q.y) + P * 0.15}>{naam}</text>}
        </g>
      ))}
      <rect x={x1 - P} y={y1} width={b + P} height={h} className="raakvlak" />
    </g>
  )
}

/** Citroen, appel, sinaasappel, kiwi, druif, banaan, pruim, peer. */
const FRUIT_KLEUR = ['#f2d43b', '#d8342c', '#f28c28', '#7fa83a', '#7b3fa0', '#f5d76e', '#5a2d6e', '#b5c93e']

/** Een sensormodule van boven: het printje, en wat hem herkenbaar maakt. Laat ook zien wat hij nu meet. */
function SensorModuleLijf({ m, px, py, b, h, aan, sensoren }: { m: Module; px: (k: number) => number; py: (k: number) => number; b: number; h: number; aan: boolean; sensoren: Map<string, number> }) {
  const w = (s: string) => sensorWaarde(sensoren, m, s)
  const print = (kleur: string) => <rect x={px(0)} y={py(0)} width={b} height={h} rx={P * 0.4} fill={kleur} className="sensor-print" />
  const trimpot = (k: number, r: number) => (
    <g>
      <rect x={px(k - 0.9)} y={py(r - 0.9)} width={P * 1.8} height={P * 1.8} rx={P * 0.2} className="sensor-trimpot" />
      <circle cx={px(k)} cy={py(r)} r={P * 0.55} className="sensor-trimknop" />
    </g>
  )
  const lampje = (k: number, r: number, brandt: boolean) => <circle cx={px(k)} cy={py(r)} r={P * 0.35} className={`sensor-lampje${brandt ? ' sensor-lampje--aan' : ''}`} />
  switch (m.model) {
    case 'obstakel':
      return (
        <>
          {print('#2d6fd6')}
          <rect x={px(14)} y={py(0.9)} width={P * 3.4} height={P * 1.6} rx={P * 0.8} className="sensor-led-helder" />
          <rect x={px(14)} y={py(3.4)} width={P * 3.4} height={P * 1.6} rx={P * 0.8} className="sensor-led-donker" />
          {trimpot(7, 3)}
          {lampje(4, 1.2, aan)}
          {lampje(4, 4.8, aan && !!w('obstakel'))}
          {aan && w('obstakel') ? <rect x={px(18.6)} y={py(0.2)} width={P * 1.2} height={P * 5.6} rx={P * 0.3} className="sensor-ding" /> : null}
        </>
      )
    case 'lijn':
      return (
        <>
          {print('#2d6fd6')}
          <rect x={px(11)} y={py(0.7)} width={P * 2.4} height={P * 3.6} rx={P * 0.3} className="sensor-blok" />
          {trimpot(6.5, 2.5)}
          {lampje(3.4, 2.5, aan && !w('zwart'))}
          <rect x={px(14.4)} y={py(-0.4)} width={P * 1.4} height={P * 5.8} className={w('zwart') ? 'sensor-ondergrond--zwart' : 'sensor-ondergrond--wit'} />
        </>
      )
    case 'pir':
      return (
        <>
          {print('#2b8a4b')}
          <circle cx={px(7.1)} cy={py(5)} r={P * 4.2} className={`sensor-koepel${aan && w('beweging') ? ' sensor-koepel--ziet' : ''}`} />
          {[0, 1, 2].map((i) => <circle key={i} cx={px(7.1)} cy={py(5)} r={P * (1.4 + i * 1.3)} className="sensor-koepel-ring" />)}
        </>
      )
    case 'grond': {
      const nat = w('vocht') / 100
      return (
        <>
          <path d={`M${px(0)},${py(0)} H${px(24)} L${px(30)},${py(4.25)} L${px(24)},${py(8.5)} H${px(0)} Z`} className="sensor-pen" />
          <rect x={px(13)} y={py(0)} width={P * 17} height={h} className="sensor-aarde" style={{ opacity: 0.25 + nat * 0.6 }} />
          <rect x={px(3)} y={py(3.1)} width={P * 2.2} height={P * 2.2} rx={P * 0.2} className="sensor-blok" />
          <text className="sensor-tekst" x={px(8)} y={py(4.6)}>Soil</text>
        </>
      )
    }
    case 'joystick': {
      const dx = (w('x') - 50) / 50, dy = (w('y') - 50) / 50
      return (
        <>
          {print('#1c1d21')}
          <rect x={px(5)} y={py(2)} width={P * 7} height={P * 7} rx={P * 0.6} className="sensor-voet" />
          <circle cx={px(8.5 + dx * 1.6)} cy={py(5.5 - dy * 1.6)} r={P * (w('knop') ? 2.1 : 2.4)} className="sensor-hendel" />
        </>
      )
    }
    case 'ultrasoon':
      return (
        <>
          {print('#1f5fb8')}
          {[2.2, 6.8].map((r) => (
            <g key={r}>
              <circle cx={px(11)} cy={py(r)} r={P * 1.9} className="sensor-oog" />
              <circle cx={px(11)} cy={py(r)} r={P * 1.3} className="sensor-oog-gaas" />
            </g>
          ))}
          <text className="sensor-tekst" x={px(4.5)} y={py(4.9)}>HC-SR04</text>
          {aan && <text className="sensor-meet" x={px(14.6)} y={py(4.9)}>{`${Math.round(w('afstand'))} cm`}</text>}
        </>
      )
    case 'fruit':
      // Acht stukken fruit naast elkaar op een bordje; elk heeft een draad naar een aanraakpin.
      return (
        <>
          <rect x={px(0)} y={py(0)} width={b} height={h} rx={P * 1.2} className="fruit-bord" />
          {FRUIT_NOTEN.map((noot, i) => (
            <g key={noot}>
              <circle cx={px(3.4 + (i % 2) * 4.4)} cy={py(1 + i)} r={P * 0.95} fill={FRUIT_KLEUR[i]} className={`fruit${w('toets') === i ? ' fruit--aangeraakt' : ''}`} />
            </g>
          ))}
        </>
      )
    default:
      return print('#2b2c30')
  }
}

/** Een sensor in het breadboard: kantel, LDR, thermistor, potmeter, DHT11 of IR-ontvanger. */
function SensorVorm({ s, x, y, pos, sensoren, ...g }: VormProps & { s: Sensor; sensoren: Map<string, number> }) {
  const namen = SENSOREN[s.model].pinnen.map((p) => p.naam)
  const ps = namen.map((n) => (s.pootjes[n] ? pos(s.pootjes[n]) : null))
  if (ps.some((q) => !q)) return null
  const xs = ps.map((q) => x(q!.kolom)), ys = ps.map((q) => y(q!.y))
  const [x1, x2] = [Math.min(...xs), Math.max(...xs)]
  const cx = (x1 + x2) / 2
  const boven = Math.min(...ys)
  const w = (k: string) => sensorWaarde(sensoren, s, k)
  let lijf: ReactNode
  let lijfY = boven - P * 1.6
  switch (s.model) {
    case 'kantel':
      lijf = (
        <g style={{ transform: `rotate(${w('rechtop') ? 0 : 35}deg)`, transformOrigin: `${cx}px ${boven}px`, transition: 'transform .3s' }}>
          <rect x={cx - P * 0.9} y={boven - P * 3} width={P * 1.8} height={P * 2.8} rx={P * 0.5} className="sensor-buis" />
          <circle cx={cx} cy={boven - P * (w('rechtop') ? 0.75 : 2.4)} r={P * 0.45} className="sensor-balletje" style={{ transition: 'cy .3s' }} />
        </g>
      )
      lijfY = boven - P * 3
      break
    case 'ldr':
      lijf = (
        <g>
          <circle cx={cx} cy={boven - P * 1.3} r={P * 1.05} className="sensor-ldr" />
          <path d={`M${cx - P * 0.6},${boven - P * 1.8} h${P * 1.2} M${cx - P * 0.6},${boven - P * 1.3} h${P * 1.2} M${cx - P * 0.6},${boven - P * 0.8} h${P * 1.2}`} className="sensor-ldr-kronkel" />
          <circle cx={cx} cy={boven - P * 1.3} r={P * 1.6} className="sensor-licht" style={{ opacity: w('licht') / 140 }} />
        </g>
      )
      lijfY = boven - P * 2.4
      break
    case 'thermistor':
      lijf = (
        <g>
          <ellipse cx={cx} cy={boven - P * 1.3} rx={P * 1.0} ry={P * 0.9} className="sensor-kraal" />
          <text className="sensor-kraal-tekst" x={cx} y={boven - P * 1.05}>103</text>
        </g>
      )
      break
    case 'potmeter': {
      const hoek = -135 + (w('stand') / 100) * 270
      lijf = (
        <g>
          <rect x={x1 - P * 0.8} y={boven - P * 3.2} width={x2 - x1 + P * 1.6} height={P * 3} rx={P * 0.3} className="sensor-potmeter" />
          <circle cx={cx} cy={boven - P * 1.7} r={P * 1.15} className="sensor-potknop" />
          <line x1={cx} y1={boven - P * 1.7} x2={cx} y2={boven - P * 2.7} className="sensor-potstreep" style={{ transform: `rotate(${hoek}deg)`, transformOrigin: `${cx}px ${boven - P * 1.7}px` }} />
        </g>
      )
      lijfY = boven - P * 3.2
      break
    }
    case 'dht11':
      lijf = (
        <g>
          <rect x={x1 - P * 0.8} y={boven - P * 6.4} width={x2 - x1 + P * 1.6} height={P * 6} rx={P * 0.3} className="sensor-dht" />
          {[0, 1, 2, 3].map((r) => [0, 1, 2].map((k) => (
            <rect key={`${r}${k}`} x={cx + (k - 1.5) * P * 1.2 + P * 0.1} y={boven - P * (5.8 - r * 1.3)} width={P} height={P * 0.6} rx={P * 0.1} className="sensor-dht-gleuf" />
          )))}
        </g>
      )
      lijfY = boven - P * 6.4
      break
    case 'ir':
      lijf = (
        <g>
          <rect x={x1 - P * 0.6} y={boven - P * 3} width={x2 - x1 + P * 1.2} height={P * 2.6} rx={P * 0.3} className="sensor-ir" />
          <circle cx={cx} cy={boven - P * 1.9} r={P * 0.75} className="sensor-ir-bol" />
        </g>
      )
      lijfY = boven - P * 3
      break
  }
  return (
    <g {...g} data-onderdeel={s.id}>
      {xs.map((px, i) => <line key={i} x1={px} y1={ys[i]} x2={px} y2={boven - P * 0.5} className="poot" strokeWidth={P * 0.1} />)}
      {lijf}
      {xs.map((px, i) => <circle key={i} cx={px} cy={ys[i]} r={P * 0.12} className="poot-eind" />)}
      <rect x={x1 - P} y={lijfY} width={x2 - x1 + P * 2} height={Math.max(...ys) - lijfY + P * 0.4} className="raakvlak" />
    </g>
  )
}

/**
 * Welke kant stroomt het door een draad? Binnen een net loopt de stroom van het punt waar hij
 * binnenkomt (bronpin of uitgang van het vorige onderdeel) naar de andere kant.
 * We meten de afstand (in draden) vanaf dat ingangspunt; de stroom gaat van dichtbij naar ver.
 */
function berekenDraadRichting(analyse: Analyse): Map<string, 'heen' | 'terug'> {
  const richting = new Map<string, 'heen' | 'terug'>()
  for (const pad of analyse.stroompaden) {
    pad.stappen.forEach((stap, i) => {
      if (stap.soort !== 'net') return
      const vorige = pad.stappen[i - 1]
      let ingang: string
      if (!vorige) {
        const b = pad.bron
        ingang = b.soort === 'pin' ? `bord:${b.pin}` : stripVan(stap.net.aansluitingen.find((a) => a.sleutel === b.aansluiting)!.punt)
      }
      else if (vorige.soort === 'onderdeel') {
        const b = vorige.brug
        const uit = aansluitingenVan(vorige.onderdeel).find((a) => (a.sleutel === b.van || a.sleutel === b.naar) && analyse.netVan.get(a.sleutel) === stap.net)
        ingang = uit ? stripVan(uit.punt) : ''
      } else return
      const draden = stap.net.aansluitingen.filter((a) => a.onderdeel.type === 'draad' && a.naam === 'van').map((a) => a.onderdeel as Draad)
      const afstand = new Map<string, number>([[ingang, 0]])
      let veranderd = true
      while (veranderd) {
        veranderd = false
        for (const d of draden) {
          const [s1, s2] = [stripVan(d.van), stripVan(d.naar)]
          for (const [p, q] of [[s1, s2], [s2, s1]]) {
            if (afstand.has(p) && !afstand.has(q)) { afstand.set(q, afstand.get(p)! + 1); veranderd = true }
          }
        }
      }
      for (const d of draden) {
        richting.set(d.id, (afstand.get(stripVan(d.van)) ?? 0) <= (afstand.get(stripVan(d.naar)) ?? 0) ? 'heen' : 'terug')
      }
    })
  }
  return richting
}
