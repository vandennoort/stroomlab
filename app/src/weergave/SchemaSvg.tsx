import { CHIP_NAAM } from '../hardware/chips'
import { formatOhm } from '../hardware/onderdelen'
import { DREMPEL, LED_KLEUR_HEX, helderheid, stroomDuur } from '../model/elektriciteit'
import type { Analyse } from '../model/netten'
import {
  CHIP_BREEDTE, CHIP_X, GND_BREEDTE, netVanEindpunt, verbonden,
  type Baan, type Schema, type SchemaChip, type SchemaDraad, type SchemaOnderdeel,
} from '../model/schema'
import { leesIngang } from '../model/simulatie'
import type { LedKleur, Les, Onderdeel } from '../model/types'
import type { Brug } from '../hardware/onderdelen'
import { MODULES, isMotor } from '../hardware/modules'
import type { Markering } from './BreadboardSvg'
import { t } from '../taal'

const komma = t.getal
const INGANG_VOLGORDE = ['DS', 'SHcp', 'STcp', 'MR', 'OE', 'EN12', '1A', '2A', 'EN34', '3A', '4A']

interface Props {
  schema: Schema
  /** De les zoals hij nu gebouwd is (bouwstap), en de analyse daarvan met alles aan. */
  deel: Les
  deelAnalyse: Analyse
  /** De analyse in de huidige toestand: welke stroompaden lopen er nu echt? */
  actueel: Analyse
  verdieping: boolean
  markering: Markering
  onMarkeer: (m: Markering) => void
  ingedrukt: Set<string>
  onDruk?: (id: string, aan: boolean) => void
}

export function SchemaSvg({ schema, deel, deelAnalyse, actueel, verdieping, markering, onMarkeer, ingedrukt, onDruk }: Props) {
  // Veel banen (een chip met 8 uitgangen): compacter, met de namen één keer bovenaan.
  const compact = schema.banen.length > 3
  const H = compact ? 58 : 128
  const BOVEN = compact ? 78 : 58
  const breedte = schema.breedte + 24
  const hoogte = BOVEN + (schema.banen.length - 1) * H + (compact ? 48 : 70)
  const geplaatst = new Set(deel.onderdelen.map((o) => o.id))
  const wis = () => onMarkeer({ netten: new Set(), onderdeel: null })
  const baanY = (i: number) => BOVEN + i * H
  const lopend = new Set(actueel.stroompaden.map((p) => p.sleutel))
  const duty = new Map(actueel.stroompaden.map((p) => [p.sleutel, p.duty]))

  return (
    <svg viewBox={`-12 0 ${breedte} ${hoogte}`} className="schema" role="img" aria-label={t.schema.label} onMouseLeave={wis}>
      {schema.chips.map((c) => (
        <ChipBlok key={c.chip.id} c={c} schema={schema} baanY={baanY} lopend={lopend} geplaatst={geplaatst.has(c.chip.id)}
          actief={markering.onderdeel === c.chip.id}
          onMarkeer={() => geplaatst.has(c.chip.id) && onMarkeer({ netten: new Set((deelAnalyse.nettenVanOnderdeel.get(c.chip.id) ?? []).map((n) => n.id)), onderdeel: c.chip.id })} />
      ))}
      {compact && schema.banen[0] && <Kopjes baan={schema.banen[0]} verdieping={verdieping} />}
      {schema.banen.map((baan, i) => {
        const loopt = lopend.has(baan.sleutel) && baan.mA > 0
        return (
          <g key={baan.sleutel} transform={`translate(0, ${baanY(i)})`}>
            <BaanTekening baan={baan} loopt={loopt} duty={duty.get(baan.sleutel) ?? 1} compact={compact} verdieping={verdieping} geplaatst={geplaatst}
              deelAnalyse={deelAnalyse} actueel={actueel} markering={markering} onMarkeer={onMarkeer} ingedrukt={ingedrukt} onDruk={onDruk} />
          </g>
        )
      })}
    </svg>
  )
}

function naamVan(o: Onderdeel, verdieping: boolean, ingedrukt: boolean, brug?: Brug): [string, string] {
  switch (o.type) {
    case 'rgb-led': {
      const k = (brug?.licht ?? 'rood') as LedKleur
      return verdieping ? [`${o.id.toUpperCase()} · ${k[0].toUpperCase()}`, t.schema.drempel(t.kleur[k], komma(DREMPEL[k]))] : [t.schema.onderdeel['rgb-led'], t.schema.rgbKanaal(t.kleur[k])]
    }
    case 'cijfer': {
      const seg = brug?.van.split('.')[1] ?? ''
      return verdieping ? [`${o.id.toUpperCase()} · ${seg}`, t.schema.drempel(t.kleur.rood, komma(DREMPEL.rood))] : [t.schema.onderdeel.cijfer, t.schema.segment(seg)]
    }
    case 'module': {
      if (isMotor(o.model)) return [t.schema.module[o.model], verdieping ? t.schema.motorVerdieping : t.schema.draait]
      const data = MODULES[o.model].pinnen.filter((p) => p.soort === 'data').map((p) => p.naam).join(', ')
      return [t.schema.module[o.model] ?? MODULES[o.model].naam, verdieping ? t.schema.data(data) : t.schema.moduleSub]
    }
    case 'weerstand': return verdieping ? [o.id.toUpperCase(), formatOhm(o.ohm)] : [t.schema.onderdeel.weerstand, o.ohm >= 1000 ? t.schema.weerstandHoudtVast(formatOhm(o.ohm)) : t.schema.remtStroom]
    case 'led': return verdieping ? [o.id.toUpperCase(), t.schema.drempel(t.kleur[o.kleur], komma(DREMPEL[o.kleur]))] : [t.schema.onderdeel.led, t.schema.led]
    case 'knop': return verdieping ? [o.id.toUpperCase(), ingedrukt ? t.schema.gesloten : t.schema.open] : [t.schema.onderdeel.knop, ingedrukt ? t.schema.ingedruktDicht : t.schema.losOpen]
    case 'transistor': {
      const basis = brug?.sleutel.endsWith('.be') ?? true
      return verdieping
        ? [`${o.id.toUpperCase()} · ${basis ? 'B→E' : 'C→E'}`, basis ? 'V_BE ± 0,7 V' : 'V_CE ± 0,2 V']
        : [t.schema.onderdeel.transistor, basis ? t.schema.transistorBasis : t.schema.transistorSchakelt]
    }
    case 'zoemer': return verdieping ? [o.id.toUpperCase(), o.soort] : [t.schema.onderdeel.zoemer, t.schema.zoemt]
    case 'sensor': {
      const naam = t.schema.sensor[o.model]
      if (o.model === 'kantel') return [verdieping ? o.id.toUpperCase() : naam, brug ? t.schema.kantelDicht : t.schema.kantelOpen]
      if (o.model === 'potmeter') {
        const stuk = brug?.sleutel.endsWith('.aw') ? 'a–w' : 'w–b'
        return [verdieping ? `${o.id.toUpperCase()} · ${stuk}` : naam, verdieping && brug?.ohm ? formatOhm(Math.round(brug.ohm)) : t.schema.sensorSub.potmeter]
      }
      if (verdieping && brug?.ohm && (o.model === 'ldr' || o.model === 'thermistor')) return [o.id.toUpperCase(), `${formatOhm(Math.round(brug.ohm / 100) * 100)} nu`]
      return [naam, t.schema.sensorSub[o.model] ?? '']
    }
    default: return ['', '']
  }
}

/** Bij veel banen: de namen van de onderdelen één keer, boven de eerste baan. */
function Kopjes({ baan, verdieping }: { baan: Baan; verdieping: boolean }) {
  return (
    <g transform="translate(0, 22)">
      {baan.onderdelen.map((s, i) => {
        const [naam, sub] = s.onderdeel.type === 'led' ? (verdieping ? ['LED1–8', 'Vf ± 2–3 V'] : [t.schema.leds, t.schema.ledsSub])
          : s.onderdeel.type === 'cijfer' ? (verdieping ? [`${s.onderdeel.id.toUpperCase()} · a–dp`, 'Vf ± 2,0 V'] : [t.schema.onderdeel.cijfer, t.schema.ledsSub])
          : naamVan(s.onderdeel, verdieping, false, s.brug)
        return (
          <g key={`${s.onderdeel.id}-${i}`}>
            <text x={s.x + s.breedte / 2} y="0" className="schema-naam">{s.onderdeel.type === 'weerstand' && verdieping ? 'R1–8' : naam}</text>
            <text x={s.x + s.breedte / 2} y="15" className="schema-onder">{sub}</text>
          </g>
        )
      })}
      <text x={baan.gndX + GND_BREEDTE / 2 - 4} y="0" className="schema-naam">{baan.eind ?? 'GND'}</text>
    </g>
  )
}

function ChipBlok({ c, schema, baanY, lopend, geplaatst, actief, onMarkeer }: {
  c: SchemaChip; schema: Schema; baanY: (i: number) => number; lopend: Set<string>; geplaatst: boolean; actief: boolean; onMarkeer: () => void
}) {
  const y1 = baanY(c.banen[0]) - 34
  const y2 = baanY(c.banen[c.banen.length - 1]) + 30
  const ingangen = [...c.ingangen].sort((a, b) => INGANG_VOLGORDE.indexOf(a.naam) - INGANG_VOLGORDE.indexOf(b.naam))
  const stap = (y2 - y1 - 74) / Math.max(1, ingangen.length - 1)
  return (
    <g className={`schema-chip${geplaatst ? '' : ' schema-onderdeel--spook'}${actief ? ' schema-chip--actief' : ''}`} onMouseEnter={onMarkeer}>
      <rect x={CHIP_X} y={y1} width={CHIP_BREEDTE} height={y2 - y1} rx="6" className="schema-chip-lijf" />
      <text x={CHIP_X + CHIP_BREEDTE / 2} y={y1 - 8} className="schema-naam">{CHIP_NAAM[c.chip.model]}</text>
      <text x={CHIP_X + 8} y={y1 + 16} className="schema-chip-pin" textAnchor="start">{c.chip.model === 'l293d' ? 'VCC · 5 V' : 'VCC · 3,3 V'}</text>
      <text x={CHIP_X + 8} y={y2 - 8} className="schema-chip-pin" textAnchor="start">GND</text>
      {ingangen.map((ing, k) => {
        const y = y1 + 34 + k * stap
        const voeding = ing.pin === '3V3' || ing.pin === '5V' || ing.pin === 'GND'
        return (
          <g key={ing.naam}>
            <line x1={voeding ? 66 : 78} x2={CHIP_X} y1={y} y2={y} className="schema-chip-draad" />
            {voeding
              ? <text x="60" y={y + 4} className="schema-chip-vast" textAnchor="end">{ing.pin === 'GND' ? 'GND' : ing.pin === '5V' ? '5 V' : '3,3 V'}</text>
              : <g className="schema-pin schema-pin--klein" transform={`translate(0, ${y})`}>
                  <path d="M0,-11 H64 L78,0 L64,11 H0 Z" />
                  <text x="34" y="4">{ing.pin ?? '—'}</text>
                </g>}
            <text x={CHIP_X + 8} y={y + 4} className="schema-chip-pin" textAnchor="start">{ing.naam}</text>
          </g>
        )
      })}
      {c.banen.map((i) => {
        const baan = schema.banen[i]
        return <text key={i} x={CHIP_X + CHIP_BREEDTE - 8} y={baanY(i) + 4} className={`schema-chip-pin${lopend.has(baan.sleutel) ? ' schema-chip-pin--aan' : ''}`} textAnchor="end">{baan.label}</text>
      })}
    </g>
  )
}

interface BaanProps {
  baan: Baan
  loopt: boolean
  /** PWM: welk deel van de tijd de bron nu aan is. */
  duty: number
  compact: boolean
  verdieping: boolean
  geplaatst: Set<string>
  deelAnalyse: Analyse
  actueel: Analyse
  markering: Markering
  onMarkeer: (m: Markering) => void
  ingedrukt: Set<string>
  onDruk?: (id: string, aan: boolean) => void
}

function BaanTekening({ baan, loopt, duty, compact, verdieping, geplaatst, deelAnalyse, actueel, markering, onMarkeer, ingedrukt, onDruk }: BaanProps) {
  const duur = stroomDuur(Math.min(baan.mA, 40))
  const baanLicht = helderheid(baan.piek) * Math.sqrt(duty)
  const lengte = baan.gndX + 14
  const metLabel = baan.bron.soort === 'pin'
  const start = metLabel ? 78 : baan.x0
  const id = baan.sleutel.replace(/[^a-z0-9]/gi, '')

  // Het net uit de huidige bouwstap dat bij een stuk draad hoort (de net-id's van het breadboard).
  const deelNet = (d: SchemaDraad) => netVanEindpunt(deelAnalyse, d.van) ?? netVanEindpunt(deelAnalyse, d.naar)
  const draadActief = (d: SchemaDraad) =>
    [netVanEindpunt(deelAnalyse, d.van), netVanEindpunt(deelAnalyse, d.naar)].some((net) => net && markering.netten.has(net.id))
  const markeerDraad = (d: SchemaDraad) => {
    const net = deelNet(d)
    onMarkeer({ netten: new Set(net ? [net.id] : []), onderdeel: null })
  }
  const markeerOnderdeel = (s: SchemaOnderdeel) => {
    if (!geplaatst.has(s.onderdeel.id)) return
    onMarkeer({ netten: new Set((deelAnalyse.nettenVanOnderdeel.get(s.onderdeel.id) ?? []).map((n) => n.id)), onderdeel: s.onderdeel.id })
  }
  const gedimd = (oid: string) => markering.onderdeel !== null && markering.onderdeel !== oid
  const altijdAan = baan.bron.soort === 'pin' && (baan.bron.pin === '3V3' || baan.bron.pin === '5V')

  return (
    <g className={`schema-baan${loopt ? ' schema-baan--loopt' : ''}`}>
      {metLabel && (
        <g className="schema-pin">
          <path d="M0,-15 H62 L78,0 L62,15 H0 Z" />
          <text x="34" y="5">{baan.label}</text>
          {!compact && (
            <text x="34" y="40" className="schema-onder">
              {verdieping ? (loopt || altijdAan ? `${komma(baan.bronSpanning)} V` : '0 V') : altijdAan ? t.schema.altijdAan : loopt ? t.schema.aan : t.schema.uit}
            </text>
          )}
        </g>
      )}

      {/* Draden (netten) */}
      {baan.draden.map((d, i) => {
        const dicht = verbonden(deelAnalyse, d)
        const v = baan.spanning.get(d.net.id) ?? 0
        const x1 = i === 0 ? start : d.x1
        const midden = (d.x1 + d.x2) / 2
        return (
          <g key={i} className={`schema-draad${dicht ? '' : ' schema-draad--open'}${draadActief(d) ? ' schema-draad--actief' : ''}`}
            onMouseEnter={() => markeerDraad(d)}>
            <line x1={x1} x2={d.x2} y1="0" y2="0" />
            <rect x={x1} y="-12" width={d.x2 - x1} height="24" className="schema-raak" />
            {!dicht && (
              <g transform={`translate(${midden}, 0)`} className="schema-open">
                <circle r="10" className="schema-open-golf" />
                <circle r="4.5" />
              </g>
            )}
            {verdieping && !compact && dicht && i < baan.draden.length - 1 && !d.aftap.length && (
              <text x={midden} y="-14" className="schema-spanning">{loopt ? `${komma(v)} V` : '0 V'}</text>
            )}
            {d.aftap.map((pin) => {
              const leest = leesIngang(actueel, pin)
              return (
                <g key={pin} transform={`translate(${midden}, 0)`} className={`schema-aftap${leest ? ' schema-aftap--hoog' : ''}`}>
                  <circle r="3.5" className="schema-knooppunt" />
                  <line x1="0" x2="0" y1="0" y2="-34" />
                  <g transform="translate(-34, -48)" className="schema-pin schema-pin--klein">
                    <path d="M0,-11 H54 L68,0 L54,11 H0 Z" />
                    <text x="29" y="4">{pin}</text>
                  </g>
                  <text x="42" y="-44" className="schema-leest" textAnchor="start">leest {leest ? '1' : '0'}</text>
                </g>
              )
            })}
          </g>
        )
      })}

      {/* Onderdelen */}
      {baan.onderdelen.map((s, i) => {
        const o = s.onderdeel
        const klasse = ['schema-onderdeel']
        if (!geplaatst.has(o.id)) klasse.push('schema-onderdeel--spook')
        if (markering.onderdeel === o.id) klasse.push('schema-onderdeel--actief')
        const licht = s.brug.licht
        if (gedimd(o.id)) klasse.push('schema-onderdeel--gedimd')
        const isIn = ingedrukt.has(o.id)
        const [naam, sub] = naamVan(o, verdieping, isIn, s.brug)
        const drukbaar = o.type === 'knop' && onDruk && geplaatst.has(o.id)
        const los = () => drukbaar && onDruk(o.id, false)
        return (
          <g key={`${o.id}-${i}`} className={klasse.join(' ') + (drukbaar ? ' schema-onderdeel--drukbaar' : '')} transform={`translate(${s.x}, 0)`} onMouseEnter={() => markeerOnderdeel(s)}
            onPointerDown={drukbaar ? (e) => { e.currentTarget.setPointerCapture?.(e.pointerId); onDruk(o.id, true) } : undefined}
            onPointerUp={drukbaar ? los : undefined} onPointerCancel={drukbaar ? los : undefined}>
            <rect x="0" y="-22" width={s.breedte} height="44" className="schema-raak" />
            {(o.type === 'weerstand' || (o.type === 'sensor' && ['ldr', 'thermistor', 'potmeter'].includes(o.model))) && <WeerstandSymbool breedte={s.breedte} />}
            {o.type === 'sensor' && o.model === 'kantel' && <KnopSymbool breedte={s.breedte} ingedrukt />}
            {o.type === 'sensor' && (o.model === 'dht11' || o.model === 'ir') && <ModuleSymbool breedte={s.breedte} aan={loopt} />}
            {licht && <LedSymbool breedte={s.breedte} kleur={LED_KLEUR_HEX[licht]} licht={loopt ? baanLicht : 0} />}
            {o.type === 'module' && (isMotor(o.model)
              ? <MotorSymbool breedte={s.breedte} aan={loopt} linksom={s.in !== s.brug.van} />
              : <ModuleSymbool breedte={s.breedte} aan={loopt} />)}
            {o.type === 'transistor' && <TransistorSymbool breedte={s.breedte} basis={s.brug.sleutel.endsWith('.be')} />}
            {o.type === 'zoemer' && <ZoemerSymbool breedte={s.breedte} aan={loopt} />}
            {o.type === 'knop' && <KnopSymbool breedte={s.breedte} ingedrukt={isIn} />}
            {!compact && <text x={s.breedte / 2} y="40" className="schema-naam">{naam}</text>}
            {!compact && <text x={s.breedte / 2} y="55" className="schema-onder">{sub}</text>}
          </g>
        )
      })}

      {/* GND, of een lage uitgang van de motordriver: daar gaat de stroom via de chip naar GND. */}
      {baan.eind ? (
        <g className="schema-eind" transform={`translate(${baan.gndX}, 0)`}>
          <line x1="0" x2="10" y1="0" y2="0" />
          <g className="schema-pin schema-pin--klein" transform="translate(10, 0)">
            <path d="M0,0 L12,-11 H46 V11 H12 Z" />
            <text x="28" y="4">{baan.eind}</text>
          </g>
          {!compact && <text x={GND_BREEDTE / 2 - 4} y="40" className="schema-naam">{baan.eind}</text>}
          {!compact && <text x={GND_BREEDTE / 2 - 4} y="55" className="schema-onder">{t.schema.eindLaag}</text>}
        </g>
      ) : (
        <g className="schema-gnd" transform={`translate(${baan.gndX}, 0)`}>
          <line x1="0" x2="14" y1="0" y2="0" />
          <line x1="14" x2="14" y1="-16" y2="16" />
          <line x1="21" x2="21" y1="-10" y2="10" />
          <line x1="28" x2="28" y1="-5" y2="5" />
          {!compact && <text x={GND_BREEDTE / 2 - 4} y="40" className="schema-naam">GND</text>}
          {!compact && <text x={GND_BREEDTE / 2 - 4} y="55" className="schema-onder">{verdieping ? '0 V' : 'terug naar min'}</text>}
        </g>
      )}

      {/* Stroom: puntjes over de hele baan. Bij aanzetten vult de draad zich eerst van links naar rechts. */}
      {loopt && (
        <g key="stroom">
          <clipPath id={`vul-${id}`}>
            <rect x="0" y="-20" width={lengte} height="40" className="schema-vul" />
          </clipPath>
          <g clipPath={`url(#vul-${id})`}>
            <line x1={start} x2={lengte} y1="0" y2="0" className="schema-stroom-gloed" />
            <line x1={start} x2={lengte} y1="0" y2="0" className="schema-stroom" style={{ animationDuration: `${duur}s` }} />
          </g>
        </g>
      )}

      {verdieping && loopt && (
        <g transform={compact ? `translate(${baan.gndX - 58}, 0)` : `translate(${baan.x0 + 8}, -40)`} className="schema-meting">
          {compact
            ? <text x="0" y="-8" className="schema-meting-klein">{komma(baan.mA)} mA</text>
            : <>
                <rect x="-8" y="-13" width="78" height="22" rx="11" />
                <text x="31" y="2">{baan.mA === Infinity ? '∞ mA' : `${komma(baan.mA)} mA`}</text>
              </>}
        </g>
      )}
    </g>
  )
}

function WeerstandSymbool({ breedte }: { breedte: number }) {
  const lijf = 48
  const x = (breedte - lijf) / 2
  return (
    <g className="schema-symbool">
      <line x1="0" x2={x} y1="0" y2="0" />
      <rect x={x} y="-10" width={lijf} height="20" rx="2" className="schema-lijf" />
      <line x1={x + lijf} x2={breedte} y1="0" y2="0" />
    </g>
  )
}

function LedSymbool({ breedte, kleur, licht }: { breedte: number; kleur: string; licht: number }) {
  const a = breedte / 2 - 12
  const b = breedte / 2 + 12
  return (
    <g className="schema-symbool">
      {licht > 0 && <circle cx={breedte / 2} cy="0" r={14 + licht * 12} fill={kleur} opacity={0.15 + licht * 0.35} className="schema-led-gloed" />}
      <line x1="0" x2={a} y1="0" y2="0" />
      <path d={`M${a},-13 L${b},0 L${a},13 Z`} className="schema-led" style={{ fill: licht > 0 ? kleur : undefined }} />
      <line x1={b} x2={b} y1="-13" y2="13" className="schema-led-streep" />
      <line x1={b} x2={breedte} y1="0" y2="0" />
      <g className="schema-pijlen" style={{ stroke: licht > 0 ? kleur : undefined }}>
        <path d={`M${a + 8},-16 l9,-11 m-6,0 h6 v6`} />
        <path d={`M${a + 17},-12 l9,-11 m-6,0 h6 v6`} />
      </g>
    </g>
  )
}

function ModuleSymbool({ breedte, aan }: { breedte: number; aan: boolean }) {
  const lijf = breedte - 24
  return (
    <g className="schema-symbool">
      <line x1="0" x2="12" y1="0" y2="0" />
      <rect x="12" y="-16" width={lijf} height="32" rx="4" className={`schema-lijf schema-module${aan ? ' schema-module--aan' : ''}`} />
      <path d={`M20,-7 h${lijf - 16} M20,0 h${lijf - 16} M20,7 h${lijf - 28}`} className="schema-module-regels" />
      <line x1={12 + lijf} x2={breedte} y1="0" y2="0" />
    </g>
  )
}

/** Motor: een cirkel met een M. Draait hij, dan draait er een pijl omheen, de kant op van de stroom. */
function MotorSymbool({ breedte, aan, linksom }: { breedte: number; aan: boolean; linksom: boolean }) {
  const m = breedte / 2
  return (
    <g className="schema-symbool">
      <line x1="0" x2={m - 17} y1="0" y2="0" />
      <circle cx={m} cy="0" r="17" className={`schema-lijf schema-module${aan ? ' schema-module--aan' : ''}`} />
      <text x={m} y="6" className="schema-motor-m">M</text>
      {aan && (
        <g className={`schema-motor-draai${linksom ? ' schema-motor-draai--linksom' : ''}`} style={{ transformOrigin: `${m}px 0px` }}>
          <path d={`M${m + 17},-14 A22,22 0 0 0 ${m - 14},-17`} className="schema-pad" fill="none" />
          <path d={linksom ? `M${m - 14},-17 l7,-4 l-1,7 Z` : `M${m + 17},-14 l-1,-8 l-5,6 Z`} className="schema-pad schema-pijl" />
        </g>
      )}
      <line x1={m + 17} x2={breedte} y1="0" y2="0" />
    </g>
  )
}

/** NPN-transistor: een cirkel met de basis als streep en de emitter als pijl naar buiten. */
function TransistorSymbool({ breedte, basis }: { breedte: number; basis: boolean }) {
  const m = breedte / 2
  return (
    <g className="schema-symbool">
      <circle cx={m} cy="0" r="17" className="schema-lijf" />
      {/* De ingang: via de basis (streep links) of via de collector (schuin van boven). */}
      {basis
        ? <><line x1="0" x2={m - 7} y1="0" y2="0" /><line x1={m - 7} x2={m - 7} y1="-10" y2="10" /><line x1={m - 7} x2={m + 7} y1="-4" y2="-12" /></>
        : <><line x1="0" x2={m - 7} y1="0" y2="0" /><line x1={m - 7} x2={m - 7} y1="-10" y2="10" strokeOpacity="0.35" /><path d={`M0,0 L${m - 14},0 L${m - 14},-14 L${m + 7},-14 L${m + 7},-6 L${m - 7},-4`} className="schema-pad" fill="none" /></>}
      <line x1={m - 7} x2={m + 7} y1="4" y2="12" />
      <path d={`M${m + 7},12 l-6,-1 l3,-5 Z`} className="schema-pad schema-pijl" />
      <line x1={m + 7} x2={m + 7} y1="12" y2="0" />
      <line x1={m + 7} x2={breedte} y1="0" y2="0" />
    </g>
  )
}

/** Zoemer: een halve koepel op een streep. Zoemt hij, dan gaan er boogjes vanaf. */
function ZoemerSymbool({ breedte, aan }: { breedte: number; aan: boolean }) {
  const m = breedte / 2
  return (
    <g className="schema-symbool">
      <line x1="0" x2={m - 12} y1="0" y2="0" />
      <path d={`M${m - 12},4 L${m - 12},0 L${m + 12},0 L${m + 12},4 M${m - 14},4 L${m + 14},4`} className="schema-pad" fill="none" />
      <path d={`M${m - 11},0 A11,11 0 0 1 ${m + 11},0`} className="schema-lijf" />
      {aan && <path d={`M${m - 8},-16 q8,-6 16,0 M${m - 12},-21 q12,-8 24,0`} className="schema-pad schema-golf" fill="none" />}
      <line x1={m + 12} x2={breedte} y1="0" y2="0" />
    </g>
  )
}

function KnopSymbool({ breedte, ingedrukt }: { breedte: number; ingedrukt: boolean }) {
  const a = 18
  const b = breedte - 18
  const m = breedte / 2
  return (
    <g className="schema-symbool">
      <line x1="0" x2={a - 4} y1="0" y2="0" />
      <line x1={b + 4} x2={breedte} y1="0" y2="0" />
      <circle cx={a} cy="0" r="4" className="schema-contact" />
      <circle cx={b} cy="0" r="4" className="schema-contact" />
      <g className="schema-knop-hendel" style={{ transform: `translateY(${ingedrukt ? 0 : -10}px)` }}>
        <line x1={a - 4} x2={b + 4} y1="-5" y2="-5" />
        <line x1={m} x2={m} y1="-5" y2="-16" />
        <line x1={m - 9} x2={m + 9} y1="-16" y2="-16" />
      </g>
    </g>
  )
}
