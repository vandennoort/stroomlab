/**
 * Het levende schema, berekend uit de analyse van een bouwbestand. Nooit apart getekend.
 *
 * Elk stroompad wordt een "baan": een horizontale rij van links (bron) naar rechts (GND), met om
 * en om een stuk draad (net) en een onderdeel. Zo tekent de handleiding het ook. Een chip wordt
 * een blok links van zijn banen, met de ESP32-pinnen die hem aansturen ervoor.
 */
import { CHIP_PINNEN } from '../hardware/chips'
import type { Esp32Pin } from '../hardware/esp32'
import { aansluitingenVan } from '../hardware/onderdelen'
import { bronSpanning, rekenPad } from './elektriciteit'
import type { Brug } from '../hardware/onderdelen'
import type { Analyse, Bron, Net } from './netten'
import type { Chip, Onderdeel } from './types'

/** Een uiteinde van een stuk draad in het schema: een pootje van een onderdeel, of een pin van het bord. */
export type Eindpunt = { soort: 'aansluiting'; sleutel: string } | { soort: 'pin'; pin: Esp32Pin }

export interface SchemaDraad {
  net: Net
  van: Eindpunt
  naar: Eindpunt
  x1: number
  x2: number
  /** ESP32-pinnen die op dit stuk draad "meeluisteren" (een ingang zoals IO14). */
  aftap: Esp32Pin[]
}

export interface SchemaOnderdeel {
  onderdeel: Onderdeel
  /** Welk deel ervan in deze baan zit (bij een RGB-LED de kleur, bij een cijferdisplay het segment). */
  brug: Brug
  x: number
  breedte: number
  /** Aansluiting links (waar de stroom binnenkomt) en rechts. */
  in: string
  uit: string
}

export interface Baan {
  sleutel: string
  bron: Bron
  /** Wat er aan het begin staat: `IO26`, `3V3`, `Q0`. */
  label: string
  /** Waar het eerste stuk draad begint. */
  x0: number
  draden: SchemaDraad[]
  onderdelen: SchemaOnderdeel[]
  /** x waar het GND-symbool begint. */
  gndX: number
  /** Eindigt de baan niet bij GND maar bij een lage chipuitgang (L293D): welke, bv. `2Y`. */
  eind: string | null
  bronSpanning: number
  /** Stroom in mA als de bron aan staat (eenvoudig model, zie elektriciteit.ts); bij PWM het gemiddelde. */
  mA: number
  /** Stroom in mA op de momenten dat de bron aan is. */
  piek: number
  /** PWM: welk deel van de tijd de bron aan is. */
  duty: number
  /** Spanning per net-id als de bron aan staat. */
  spanning: Map<number, number>
}

export interface SchemaChipIngang {
  naam: string
  nr: number
  /** De ESP32-pin die deze ingang aanstuurt, of de vaste aansluiting. */
  pin: Esp32Pin | null
}

export interface SchemaChip {
  chip: Chip
  /** Indexen van de banen die uit deze chip komen. */
  banen: number[]
  ingangen: SchemaChipIngang[]
}

export interface Schema {
  banen: Baan[]
  chips: SchemaChip[]
  breedte: number
}

export const LABEL_BREEDTE = 96
export const CHIP_X = 118
export const CHIP_BREEDTE = 92
export const DRAAD_LENGTE = 64
export const GND_BREEDTE = 60
const BREEDTE: Record<Onderdeel['type'], number> = { weerstand: 84, led: 60, knop: 72, draad: 0, chip: 0, 'rgb-led': 60, cijfer: 60, module: 96, transistor: 72, zoemer: 72, sensor: 84 }

/** Maak het schema. Gebruik de analyse met alles aan (`volleToestand`), zodat er niets verspringt. */
export function maakSchema(analyse: Analyse): Schema {
  const chips: SchemaChip[] = []

  const banen = analyse.stroompaden.map((pad, index): Baan => {
    const draden: SchemaDraad[] = []
    const onderdelen: SchemaOnderdeel[] = []
    const bron = pad.bron
    const x0 = bron.soort === 'chip' ? CHIP_X + CHIP_BREEDTE : LABEL_BREEDTE
    let x = x0
    let vorige: Eindpunt = bron.soort === 'pin' ? { soort: 'pin', pin: bron.pin } : { soort: 'aansluiting', sleutel: bron.aansluiting }
    const bronPin = bron.soort === 'pin' ? bron.pin : null

    if (bron.soort === 'chip') {
      let c = chips.find((k) => k.chip === bron.chip)
      if (!c) {
        c = { chip: bron.chip, banen: [], ingangen: chipIngangen(analyse, bron.chip) }
        chips.push(c)
      }
      c.banen.push(index)
    }

    pad.stappen.forEach((stap, i) => {
      if (stap.soort === 'net') {
        const volgende = pad.stappen[i + 1]
        // Het laatste stuk draad eindigt bij GND, of bij de lage uitgang van een motordriver.
        let naar: Eindpunt = pad.eind ? { soort: 'aansluiting', sleutel: `${pad.eind.chip.id}.${pad.eind.uitgang}` } : { soort: 'pin', pin: 'GND' }
        if (volgende?.soort === 'onderdeel') {
          const b = volgende.brug
          const inkomend = aansluitingenVan(volgende.onderdeel).find((a) => (a.sleutel === b.van || a.sleutel === b.naar) && analyse.netVan.get(a.sleutel) === stap.net)!
          naar = { soort: 'aansluiting', sleutel: inkomend.sleutel }
        }
        const aftap = stap.net.bordPinnen.filter((p) => p !== bronPin && p !== 'GND' && p !== '3V3' && p !== '5V')
        draden.push({ net: stap.net, van: vorige, naar, x1: x, x2: x + DRAAD_LENGTE, aftap })
        x += DRAAD_LENGTE
      } else {
        const o = stap.onderdeel
        const vorigNet = (pad.stappen[i - 1] as { net: Net }).net
        const volgendNet = (pad.stappen[i + 1] as { net: Net }).net
        const aansl = aansluitingenVan(o)
        const brug = stap.brug
        const vooruit = analyse.netVan.get(brug.van) === vorigNet
        const inA = aansl.find((a) => a.sleutel === (vooruit ? brug.van : brug.naar))!
        const uitA = aansl.find((a) => a.sleutel === (vooruit ? brug.naar : brug.van) && analyse.netVan.get(a.sleutel) === volgendNet)!
        onderdelen.push({ onderdeel: o, brug, x, breedte: BREEDTE[o.type], in: inA.sleutel, uit: uitA.sleutel })
        x += BREEDTE[o.type]
        vorige = { soort: 'aansluiting', sleutel: uitA.sleutel }
      }
    })

    const { mA, piek, spanning } = rekenPad(pad)
    const label = bron.soort === 'pin' ? bron.pin : bron.uitgang
    return { sleutel: pad.sleutel, bron, label, x0, draden, onderdelen, gndX: x, eind: pad.eind?.uitgang ?? null, bronSpanning: bronSpanning(bron), mA, piek, duty: pad.duty, spanning }
  })
  return { banen, chips, breedte: Math.max(0, ...banen.map((b) => b.gndX + GND_BREEDTE)) }
}

/** De ingangen en stuurpinnen van een chip, met waar ze aan vastzitten. Bij een L293D alleen de gebruikte. */
function chipIngangen(analyse: Analyse, chip: Chip): SchemaChipIngang[] {
  return CHIP_PINNEN[chip.model]
    .filter((p) => p.soort === 'ingang' || (p.soort === 'stuur' && p.naam !== "Q7'"))
    .sort((a, b) => b.nr - a.nr)
    .map((p) => {
      const pinnen = analyse.netVan.get(`${chip.id}.${p.naam}`)?.bordPinnen ?? []
      return { naam: p.naam, nr: p.nr, pin: pinnen[0] ?? null }
    })
    .filter((p) => chip.model !== 'l293d' || p.pin)
}

/** Het net waar een eindpunt in de (eventueel gedeeltelijke) analyse in zit. */
export function netVanEindpunt(analyse: Analyse, e: Eindpunt): Net | undefined {
  return e.soort === 'pin' ? analyse.netten.find((n) => n.bordPinnen.includes(e.pin)) : analyse.netVan.get(e.sleutel)
}

/** Zijn de twee uiteinden van dit stuk draad in deze analyse al met elkaar verbonden? */
export function verbonden(analyse: Analyse, d: Pick<SchemaDraad, 'van' | 'naar'>): boolean {
  const a = netVanEindpunt(analyse, d.van)
  return !!a && a === netVanEindpunt(analyse, d.naar)
}
