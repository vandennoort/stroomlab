/**
 * Hardwarebibliotheek voor onderdelen: welke aansluitingen ze hebben en hoe stroom erdoorheen mag.
 * Elektrisch gedrag is bewust simpel (aan/uit): we bepalen alleen óf er stroom loopt, niet hoeveel.
 */
import type { Aansluitpunt, LedKleur, Onderdeel } from '../model/types'
import { CHIP_PINNEN, GND_L293D, chipGaatjes } from './chips'
import { CIJFER_PINNEN, SEGMENTEN, cijferGaatjes } from './cijfer'
import { MODULES, isMotor } from './modules'
import { SENSOREN, ldrOhm, potmeterOhm, sensorWaarde, thermistorOhm } from './sensoren'
import { t } from '../taal'

export interface Aansluiting {
  /** `led1.anode`, `r1.a`, `d2.van` */
  sleutel: string
  onderdeel: Onderdeel
  naam: string
  punt: Aansluitpunt
}

/** Alle aansluitingen (pootjes / draadeinden) van een onderdeel. */
export function aansluitingenVan(o: Onderdeel): Aansluiting[] {
  const maak = (naam: string, punt: Aansluitpunt): Aansluiting => ({ sleutel: `${o.id}.${naam}`, onderdeel: o, naam, punt })
  switch (o.type) {
    case 'led':
      return [maak('anode', o.pootjes.anode), maak('kathode', o.pootjes.kathode)]
    case 'weerstand':
      return [maak('a', o.pootjes.a), maak('b', o.pootjes.b)]
    case 'draad':
      return [maak('van', o.van), maak('naar', o.naar)]
    case 'knop':
      return [maak('a1', o.pootjes.a1), maak('a2', o.pootjes.a2), maak('b1', o.pootjes.b1), maak('b2', o.pootjes.b2)]
    case 'chip': {
      // Staat de chip niet over het kanaal, dan wijzen de pinnen naar pin 1; de analyse meldt de fout.
      const gaten = chipGaatjes(o)
      return CHIP_PINNEN[o.model].map((p) => maak(p.naam, gaten?.get(p.nr) ?? o.pin1))
    }
    case 'rgb-led':
      return [maak('rood', o.pootjes.rood), maak('kathode', o.pootjes.kathode), maak('groen', o.pootjes.groen), maak('blauw', o.pootjes.blauw)]
    case 'cijfer': {
      const gaten = cijferGaatjes(o)
      return CIJFER_PINNEN.map((naam) => maak(naam, gaten?.get(naam) ?? o.pin1))
    }
    case 'module':
      return MODULES[o.model].pinnen.map((p) => maak(p.naam, `mod:${o.model}:${p.naam}`))
    case 'transistor':
      return [maak('e', o.pootjes.e), maak('b', o.pootjes.b), maak('c', o.pootjes.c)]
    case 'zoemer':
      return [maak('plus', o.pootjes.plus), maak('min', o.pootjes.min)]
    case 'sensor':
      // Een pootje dat in het bouwbestand ontbreekt, wijst naar het eerste; de analyse meldt het.
      return SENSOREN[o.model].pinnen.map((p) => maak(p.naam, o.pootjes[p.naam] ?? Object.values(o.pootjes)[0]))
  }
}

/** Aansluitingen die binnenin een onderdeel altijd met elkaar verbonden zijn (zelfde net). */
export function interneVerbindingen(o: Onderdeel): [string, string][] {
  switch (o.type) {
    case 'draad': return [[`${o.id}.van`, `${o.id}.naar`]]
    case 'knop': return [[`${o.id}.a1`, `${o.id}.a2`], [`${o.id}.b1`, `${o.id}.b2`]]
    case 'cijfer': return [[`${o.id}.com1`, `${o.id}.com2`]]
    case 'chip': return o.model === 'l293d' ? GND_L293D.slice(1).map((g) => [`${o.id}.${GND_L293D[0]}`, `${o.id}.${g}`]) : []
    default: return []
  }
}

/**
 * Een onderdeel als "brug" tussen twee aansluitingen in de stroomkring.
 * `richting: 'een'` betekent alleen van `van` naar `naar` (diode).
 * Draden zijn geen brug: hun twee einden horen bij hetzelfde net.
 * Een RGB-LED of cijferdisplay heeft meerdere bruggen: één per kleur of segment.
 */
export interface Brug {
  onderdeel: Onderdeel
  /** Uniek per brug: `led1`, `rgb1.rood`, `seg1.a`. Hieraan hangt de helderheid in de weergave. */
  sleutel: string
  van: string
  naar: string
  richting: 'een' | 'beide'
  /** Licht de brug op als er stroom loopt? Dan is hij een LED met deze kleur (en drempel). */
  licht?: LedKleur
  /** Weerstand in ohm (weerstand, of een module als belasting). */
  ohm?: number
  /** Spanning die over de brug wegvalt als er stroom loopt (een LED: zie DREMPEL per kleur). */
  drempel?: number
  /** Maakt geluid als er stroom loopt (een zoemer). */
  geluid?: true
  /** Draait als er stroom loopt (een motor): van `van` naar `naar` is rechtsom, andersom linksom. */
  draait?: true
}

/** Een zoemer als belasting: ± 30 mA bij 3,3 V, zoals een kleine magnetische zoemer. */
const ZOEMER_OHM = 100

/**
 * `ingedrukt`: staat een knop ingedrukt (of een transistor open)? `sensoren`: de stand van de
 * sensoren (licht, temperatuur, kantelen), zie hardware/sensoren.ts.
 */
export function bruggenVan(o: Onderdeel, ingedrukt = true, sensoren: Map<string, number> = new Map()): Brug[] {
  switch (o.type) {
    case 'led':
      return [{ onderdeel: o, sleutel: o.id, van: `${o.id}.anode`, naar: `${o.id}.kathode`, richting: 'een', licht: o.kleur }]
    case 'weerstand':
      return [{ onderdeel: o, sleutel: o.id, van: `${o.id}.a`, naar: `${o.id}.b`, richting: 'beide', ohm: o.ohm }]
    case 'knop':
      return ingedrukt ? [{ onderdeel: o, sleutel: o.id, van: `${o.id}.a1`, naar: `${o.id}.b1`, richting: 'beide' }] : []
    case 'rgb-led':
      return (['rood', 'groen', 'blauw'] as const).map((k) => ({
        onderdeel: o, sleutel: `${o.id}.${k}`, van: `${o.id}.${k}`, naar: `${o.id}.kathode`, richting: 'een' as const, licht: k,
      }))
    case 'cijfer':
      return SEGMENTEN.map((seg) => ({
        onderdeel: o, sleutel: `${o.id}.${seg}`, van: `${o.id}.${seg}`, naar: `${o.id}.com1`, richting: 'een' as const, licht: 'rood' as const,
      }))
    case 'module': {
      const pinnen = MODULES[o.model].pinnen
      const ohm = MODULES[o.model].ohm
      // Een motor heeft geen plus of min: de stroom mag beide kanten op, en dan draait hij ook andersom.
      if (isMotor(o.model)) {
        return [{ onderdeel: o, sleutel: o.id, van: `${o.id}.${pinnen[0].naam}`, naar: `${o.id}.${pinnen[1].naam}`, richting: 'beide', ohm, draait: true }]
      }
      const plus = pinnen.find((p) => p.soort === 'voeding')
      const min = pinnen.find((p) => p.soort === 'gnd')
      // Zonder voeding (het fruit) loopt er geen stroom door de module.
      if (!plus || !min) return []
      return [{ onderdeel: o, sleutel: o.id, van: `${o.id}.${plus.naam}`, naar: `${o.id}.${min.naam}`, richting: 'een', ohm }]
    }
    case 'transistor':
      // Basis → emitter is altijd een weg (± 0,7 V). Collector → emitter alleen als de transistor open staat
      // (`ingedrukt`); netten.ts zet hem open zodra er basisstroom loopt.
      return [
        { onderdeel: o, sleutel: `${o.id}.be`, van: `${o.id}.b`, naar: `${o.id}.e`, richting: 'een', drempel: 0.7 },
        ...(ingedrukt ? [{ onderdeel: o, sleutel: `${o.id}.ce`, van: `${o.id}.c`, naar: `${o.id}.e`, richting: 'een' as const, drempel: 0.2 }] : []),
      ]
    case 'zoemer':
      return [{ onderdeel: o, sleutel: o.id, van: `${o.id}.plus`, naar: `${o.id}.min`, richting: 'een', ohm: ZOEMER_OHM, geluid: true }]
    case 'sensor': {
      const brug = (van: string, naar: string, ohm: number, sleutel = o.id): Brug =>
        ({ onderdeel: o, sleutel, van: `${o.id}.${van}`, naar: `${o.id}.${naar}`, richting: 'beide', ohm })
      switch (o.model) {
        // Rechtop rolt het balletje tegen de twee contacten: dicht. Gekanteld: open.
        case 'kantel': return sensorWaarde(sensoren, o, 'rechtop') ? [brug('a', 'b', 0)] : []
        case 'ldr': return [brug('a', 'b', ldrOhm(sensorWaarde(sensoren, o, 'licht')))]
        case 'thermistor': return [brug('a', 'b', thermistorOhm(sensorWaarde(sensoren, o, 'temp')))]
        case 'potmeter': {
          const [aw, wb] = potmeterOhm(sensorWaarde(sensoren, o, 'stand'))
          return [brug('a', 'w', aw, `${o.id}.aw`), brug('w', 'b', wb, `${o.id}.wb`)]
        }
        default:
          // DHT11 en IR-ontvanger: een chipje dat stroom gebruikt van VCC naar GND.
          return [{ onderdeel: o, sleutel: o.id, van: `${o.id}.VCC`, naar: `${o.id}.GND`, richting: 'een', ohm: SENSOREN[o.model].ohm }]
      }
    }
    case 'draad':
    case 'chip':
      // Een chip is geen brug: zijn uitgangen zijn zelf een bron (zie netten.ts).
      return []
  }
}

export const ONDERDEEL_NAAM: Record<Onderdeel['type'], string> = t.schema.onderdeel

/** Kleurcode met 5 ringen (zoals de weerstanden in de kit): 3 cijfers, vermenigvuldiger, tolerantie. */
const RING_KLEUREN = ['zwart', 'bruin', 'rood', 'oranje', 'geel', 'groen', 'blauw', 'paars', 'grijs', 'wit'] as const
export type RingKleur = (typeof RING_KLEUREN)[number] | 'goud' | 'zilver'

export function kleurcode(ohm: number): RingKleur[] {
  let exp = 0
  let n = ohm
  while (n >= 1000) { n /= 10; exp++ }
  while (n < 100 && exp > -2) { n *= 10; exp-- }
  const cijfers = String(Math.round(n)).padStart(3, '0').split('').map(Number)
  const mult: RingKleur = exp === -1 ? 'goud' : exp === -2 ? 'zilver' : RING_KLEUREN[exp]
  return [RING_KLEUREN[cijfers[0]], RING_KLEUREN[cijfers[1]], RING_KLEUREN[cijfers[2]], mult, 'bruin']
}

export function formatOhm(ohm: number): string {
  if (ohm >= 1_000_000) return `${+(ohm / 1_000_000).toFixed(2)} MΩ`
  if (ohm >= 1000) return `${+(ohm / 1000).toFixed(2)} kΩ`
  return `${ohm} Ω`
}

/** De sleutel van een onderdeel in de kit (taal/nl/kit.ts): voor het plaatje en de onderdeelkaart. */
export function kitSleutel(o: Onderdeel): string {
  switch (o.type) {
    case 'chip': return o.model
    case 'cijfer': return '7-segment'
    case 'module': return MODULES[o.model].kit
    case 'zoemer': return 'buzzer'
    case 'sensor': return o.model
    default: return o.type
  }
}

/** Steekt er iets in het breadboard? Een les met alleen modules aan de ESP32 (LCD, ledstrip) heeft het niet nodig. */
export function gebruiktBreadboard(les: { onderdelen: Onderdeel[] }) {
  return les.onderdelen.flatMap(aansluitingenVan).some((a) => !a.punt.startsWith('esp32:') && !a.punt.startsWith('mod:'))
}
