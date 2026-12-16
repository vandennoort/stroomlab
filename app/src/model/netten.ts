/**
 * Berekent uit een bouwbestand:
 *  - netten: groepen aansluitingen die elektrisch met elkaar verbonden zijn
 *  - stroompaden: van een aangestuurde pin, door de onderdelen, naar GND
 *  - controles: fouten en waarschuwingen in de plaatsing
 */
import { ontleed, stripVan } from '../hardware/breadboard'
import { CHIP_NAAM, CHIP_PINNEN, KANALEN_L293D, UITGANGEN_595, chipGaatjes } from '../hardware/chips'
import { pinSoort, type Esp32Pin } from '../hardware/esp32'
import { cijferGaatjes } from '../hardware/cijfer'
import { MODULES } from '../hardware/modules'
import { pinRollen } from '../hardware/sensoren'
import { aansluitingenVan, bruggenVan, interneVerbindingen, type Aansluiting, type Brug } from '../hardware/onderdelen'
import type { Aansluitpunt, Chip, Les, ModuleBeeld, Onderdeel } from './types'
import { t } from '../taal'

/**
 * Wat er op dit moment aan of ingedrukt is. Het bouwbestand zegt hoe alles vastzit; de toestand
 * zegt wat de code en jij er nu mee doen.
 */
export interface Toestand {
  /** ESP32-uitgangen die hoog (3,3 V) staan. */
  hoog: Set<Esp32Pin>
  /** Id's van ingedrukte knoppen. */
  ingedrukt: Set<string>
  /** Waarde per chip-id (bit 0 = Q0). */
  chips: Map<string, number>
  /** PWM: hoe groot deel van de tijd een hoge uitgang aan staat (0–1). Niet genoemd: 1. */
  pwm: Map<Esp32Pin, number>
  /** Wat een module laat zien, per onderdeel-id. */
  beeld: Map<string, ModuleBeeld>
  /** Toonhoogte (Hz) van het PWM-signaal, voor een passieve zoemer. Geen toon: null. */
  toon: number | null
  /** De stand van de sensoren (licht, temperatuur, kantelen…), per `id.sleutel`. Niet genoemd: beginstand. */
  sensoren: Map<string, number>
  /**
   * Alle wegen tegelijk laten zien: een motordriver (L293D) stuurt dan elke kant op. Alleen voor het
   * schema en de controles; in het echt draait een motor maar één kant op tegelijk.
   */
  alleRichtingen?: boolean
}

/** Een lege toestand: alles uit. */
export function legeToestand(t: Partial<Toestand> = {}): Toestand {
  return { hoog: new Set(), ingedrukt: new Set(), chips: new Map(), pwm: new Map(), beeld: new Map(), toon: null, sensoren: new Map(), ...t }
}

/** Alles aan, alles ingedrukt: zo zie je elke kring die er kán zijn. */
export function volleToestand(les: Les): Toestand {
  return {
    hoog: new Set(les.signalen.filter((s) => s.richting === 'uit').map((s) => s.pin)),
    ingedrukt: new Set(les.onderdelen.filter((o) => o.type === 'knop').map((o) => o.id)),
    chips: new Map(les.onderdelen.filter((o) => o.type === 'chip').map((o) => [o.id, 0xff])),
    pwm: new Map(),
    beeld: new Map(),
    toon: null,
    sensoren: new Map(),
    alleRichtingen: true,
  }
}

/**
 * De uitgangen die "aan" staan als je de stroom gewoon aanzet. Alles, behalve de tweede ingang van
 * elk kanaalpaar van een L293D: met beide ingangen hoog staat een motor stil. Zo draait hij één kant op.
 */
export function aanPinnen(les: Les): Set<Esp32Pin> {
  const hoog = new Set(les.signalen.filter((s) => s.richting === 'uit').map((s) => s.pin))
  const drivers = les.onderdelen.filter((o): o is Chip => o.type === 'chip' && o.model === 'l293d')
  if (!drivers.length) return hoog
  const { netVan } = bouwNetten(les)
  for (const chip of drivers) {
    for (const pin of ['2A', '4A']) for (const p of netVan.get(`${chip.id}.${pin}`)?.bordPinnen ?? []) hoog.delete(p)
  }
  return hoog
}

export type Bron =
  | { soort: 'pin'; pin: Esp32Pin }
  /** Een uitgang van een chip; `spanning` als die niet 3,3 V is (een L293D geeft de motorspanning). */
  | { soort: 'chip'; chip: Chip; uitgang: string; aansluiting: string; spanning?: number }

export interface Net {
  id: number
  /** Leesbare naam: de bordpin als die erin zit ("IO26", "GND"), anders "Net 3". */
  naam: string
  aansluitingen: Aansluiting[]
  /** Alle breadboard-strips en bordpinnen in dit net. */
  strips: Set<string>
  bordPinnen: Esp32Pin[]
}

/** Afwisselend net → onderdeel → net → … */
export interface Stroompad {
  /** Unieke naam van de bron: `IO26`, `3V3`, `ic1.Q0`. */
  sleutel: string
  bron: Bron
  stappen: ({ soort: 'net'; net: Net } | { soort: 'onderdeel'; onderdeel: Onderdeel; brug: Brug })[]
  /** Welk deel van de tijd de bron aan staat (PWM). 1 is gewoon aan. */
  duty: number
  /** Eindigt het pad niet bij GND maar bij een lage uitgang van een chip (L293D): welke. */
  eind?: { chip: Chip; uitgang: string }
}

export interface Controle {
  niveau: 'fout' | 'waarschuwing' | 'ok'
  bericht: string
  onderdelen?: string[]
}

export interface Analyse {
  netten: Net[]
  /** Aansluitingssleutel (`led1.anode`) → net */
  netVan: Map<string, Net>
  /** Onderdeel-id → netten waar het aan vastzit */
  nettenVanOnderdeel: Map<string, Net[]>
  stroompaden: Stroompad[]
  controles: Controle[]
  /** Per chip-id: staat hij goed aangesloten (voeding, GND, OE, MR)? */
  chipsWerken: Map<string, boolean>
  /** De toestand waarin deze analyse gemaakt is. */
  toestand: Toestand
  /** Ingangen die de ESP32 zelf vasthoudt met een interne weerstand (`Signaal.intern`). */
  intern: Map<Esp32Pin, 'op' | 'neer'>
}

// ── Union-find ────────────────────────────────────────────────────────────────

class UnieZoek {
  private ouder = new Map<string, string>()
  vind(x: string): string {
    if (!this.ouder.has(x)) this.ouder.set(x, x)
    const p = this.ouder.get(x)!
    if (p === x) return x
    const wortel = this.vind(p)
    this.ouder.set(x, wortel)
    return wortel
  }
  verenig(a: string, b: string) {
    this.ouder.set(this.vind(a), this.vind(b))
  }
}

// ── Analyse ───────────────────────────────────────────────────────────────────

/** De netten: aansluiting ↔ strip, en wat binnenin een onderdeel vastzit (draadeinden, GND-pinnen). */
export function bouwNetten(les: Les): { netten: Net[]; netVan: Map<string, Net> } {
  const aansluitingen = les.onderdelen.flatMap(aansluitingenVan)
  const uz = new UnieZoek()
  for (const a of aansluitingen) uz.verenig(`aansl:${a.sleutel}`, `strip:${stripVan(a.punt)}`)
  for (const o of les.onderdelen) {
    for (const [a, b] of interneVerbindingen(o)) uz.verenig(`aansl:${a}`, `aansl:${b}`)
  }

  const groepen = new Map<string, Aansluiting[]>()
  for (const a of aansluitingen) {
    const w = uz.vind(`aansl:${a.sleutel}`)
    groepen.set(w, [...(groepen.get(w) ?? []), a])
  }

  const netten: Net[] = []
  const netVan = new Map<string, Net>()
  let teller = 0
  let naamloos = 0
  for (const leden of groepen.values()) {
    const strips = new Set(leden.map((a) => stripVan(a.punt)))
    const bordPinnen = [...strips].filter((s) => s.startsWith('bord:')).map((s) => s.slice(5) as Esp32Pin)
    const net: Net = { id: teller++, naam: '', aansluitingen: leden, strips, bordPinnen }
    const chipPin = leden.find((a) => a.onderdeel.type === 'chip')
    net.naam = bordPinnen.length ? bordPinnen.join(' / ') : chipPin ? chipPin.naam : t.schema.net(++naamloos)
    netten.push(net)
    for (const a of leden) netVan.set(a.sleutel, net)
  }

  return { netten, netVan }
}

export function analyseer(les: Les, toestand: Toestand = volleToestand(les)): Analyse {
  const controles: Controle[] = []
  const aansluitingen = les.onderdelen.flatMap(aansluitingenVan)

  // 1. Bestaan alle aansluitpunten?
  for (const a of aansluitingen) {
    const o = ontleed(a.punt)
    if ('fout' in o) controles.push({ niveau: 'fout', bericht: `${a.sleutel}: ${o.fout}`, onderdelen: [a.onderdeel.id] })
  }

  // 2. Zit er niet meer dan één ding in hetzelfde gaatje? (Bordpinnen mogen gedeeld worden.)
  const perGat = new Map<Aansluitpunt, Aansluiting[]>()
  for (const a of aansluitingen) {
    // De pin van een module zelf telt niet mee: daar past precies één draad op, net als op een gaatje.
    if (a.punt.startsWith('esp32:') || a.onderdeel.type === 'module') continue
    perGat.set(a.punt, [...(perGat.get(a.punt) ?? []), a])
  }
  for (const [gat, bezet] of perGat) {
    if (bezet.length > 1) {
      controles.push({
        niveau: 'fout',
        bericht: `Gaatje ${gat} is dubbel bezet: ${bezet.map((b) => b.sleutel).join(' en ')}`,
        onderdelen: bezet.map((b) => b.onderdeel.id),
      })
    }
  }

  // 3. Netten opbouwen: aansluiting ↔ strip, en draadeinden met elkaar.
  const { netten, netVan } = bouwNetten(les)

  const nettenVanOnderdeel = new Map<string, Net[]>()
  for (const o of les.onderdelen) {
    const ns = aansluitingenVan(o).map((a) => netVan.get(a.sleutel)!)
    nettenVanOnderdeel.set(o.id, [...new Set(ns)])
  }

  // 4. Kortsluiting: voeding direct aan GND, of beide pootjes van een onderdeel in hetzelfde net.
  for (const net of netten) {
    const soorten = new Set(net.bordPinnen.map(pinSoort))
    if (soorten.has('gnd') && (soorten.has('3v3') || soorten.has('5v') || soorten.has('gpio'))) {
      controles.push({ niveau: 'fout', bericht: `Kortsluiting: ${net.naam} zitten direct aan elkaar vast` })
    }
    const uitgangen = net.bordPinnen.filter((p) => pinSoort(p) === 'gpio' || pinSoort(p) === '3v3' || pinSoort(p) === '5v')
    if (uitgangen.length > 1) {
      controles.push({ niveau: 'waarschuwing', bericht: `${uitgangen.join(' en ')} zijn direct met elkaar verbonden` })
    }
  }
  for (const o of les.onderdelen) {
    const brug = bruggenVan(o).find((b) => netVan.get(b.van) === netVan.get(b.naar))
    if (brug) {
      controles.push({
        niveau: 'fout',
        bericht: `${o.id} is kortgesloten: ${brug.van} en ${brug.naar} zitten in hetzelfde net (${netVan.get(brug.van)!.naam})`,
        onderdelen: [o.id],
      })
    }
  }

  // 4c. Een cijferdisplay staat over het middenkanaal, met pin 1 (segment e) linksonder in rij h.
  for (const o of les.onderdelen) {
    if (o.type === 'cijfer' && !cijferGaatjes(o)) {
      controles.push({ niveau: 'fout', bericht: `Cijferdisplay ${o.id}: pin 1 (segment e) hoort in rij h, linksonder`, onderdelen: [o.id] })
    }
  }

  // 4d. Modules en sensoren: voeding, GND en signaal aan de goede soort pin van de ESP32.
  for (const m of les.onderdelen.filter((o) => o.type === 'module' || o.type === 'sensor')) {
    const naam = `${m.type === 'module' ? MODULES[m.model].naam : t.schema.sensor[m.model]} (${m.id})`
    if (m.type === 'sensor') {
      for (const pin of pinRollen(m)) {
        if (!m.pootjes[pin.naam]) controles.push({ niveau: 'fout', bericht: `${naam}: pootje ${pin.naam} staat niet in het bouwbestand`, onderdelen: [m.id] })
      }
    }
    for (const pin of pinRollen(m)) {
      const net = netVan.get(`${m.id}.${pin.naam}`)
      if (pin.soort === 'klem') {
        // Een motor of een gewone sensor: elk pootje moet ergens aan vastzitten, maakt niet uit waaraan.
        if (pin.naam !== 'NC' && (net?.aansluitingen.length ?? 0) < 2) {
          controles.push({ niveau: 'waarschuwing', bericht: `${naam}: ${pin.naam} zit nergens aan`, onderdelen: [m.id] })
        }
        continue
      }
      const soorten = net?.bordPinnen.map(pinSoort) ?? []
      const ok = pin.soort === 'gnd' ? soorten.includes('gnd')
        : pin.soort === 'voeding' ? soorten.some((s) => s === '5v' || s === '3v3')
        : pin.soort === 'data' ? soorten.includes('gpio')
        : soorten.some((s) => s === 'gpio' || s === 'alleen-invoer')
      const waar = pin.soort === 'gnd' ? 'GND' : pin.soort === 'voeding' ? '5V of 3,3 V' : 'een pin van de ESP32'
      const zacht = pin.soort === 'data' || pin.soort === 'uit' || pin.soort === 'analoog'
      if (!ok) controles.push({ niveau: zacht ? 'waarschuwing' : 'fout', bericht: `${naam}: ${pin.naam} zit niet aan ${waar}`, onderdelen: [m.id] })
    }
  }

  // 4b. Chips: staan ze over het kanaal, en zijn voeding en stuurpinnen goed aangesloten?
  const chipsWerken = new Map<string, boolean>()
  for (const chip of les.onderdelen.filter((o): o is Chip => o.type === 'chip')) {
    const naam = `${CHIP_NAAM[chip.model]} (${chip.id})`
    if (!chipGaatjes(chip)) {
      controles.push({ niveau: 'fout', bericht: `${naam} moet over het middenkanaal staan, met pin 1 in rij e of f`, onderdelen: [chip.id] })
      chipsWerken.set(chip.id, false)
      continue
    }
    const pinnenIn = (pin: string) => netVan.get(`${chip.id}.${pin}`)?.bordPinnen.map(pinSoort) ?? []
    const isPlus = (pin: string) => pinnenIn(pin).some((s) => s === '3v3' || s === '5v')
    const isGnd = (pin: string) => pinnenIn(pin).includes('gnd')
    const eisen: [boolean, string][] = chip.model === 'l293d'
      ? [
          [isPlus('VCC1'), 'VCC1 (pin 16) zit niet aan 5 V: de chip krijgt geen stroom'],
          [isPlus('VCC2'), 'VCC2 (pin 8) zit niet aan 5 V: de motor krijgt geen stroom'],
          [isGnd('GND4'), 'GND (pin 4, 5, 12 of 13) zit niet aan GND'],
        ]
      : [
          [isPlus('VCC'), 'VCC (pin 16) zit niet aan 3,3 V: de chip krijgt geen stroom'],
          [isGnd('GND'), 'GND (pin 8) zit niet aan GND'],
          [isGnd('OE'), 'OE (pin 13) zit niet aan GND: de uitgangen staan uit'],
          [isPlus('MR'), 'MR (pin 10) zit niet aan 3,3 V: de chip wordt steeds gewist'],
        ]
    for (const [ok, bericht] of eisen) if (!ok) controles.push({ niveau: 'fout', bericht: `${naam}: ${bericht}`, onderdelen: [chip.id] })
    chipsWerken.set(chip.id, eisen.every(([ok]) => ok))
    const nr = (pin: string) => CHIP_PINNEN[chip.model].find((p) => p.naam === pin)!.nr
    // Welke ingangen moeten aan de ESP32? Bij een L293D alleen die van een kanaal waar iets aan hangt.
    const ingangen = chip.model === 'l293d'
      ? KANALEN_L293D.filter((k) => (netVan.get(`${chip.id}.${k.y}`)?.aansluitingen.length ?? 0) > 1)
      : CHIP_PINNEN[chip.model].filter((p) => p.soort === 'ingang').map((p) => ({ a: p.naam, en: null }))
    for (const en of new Set(ingangen.flatMap((k) => (k.en ? [k.en] : [])))) {
      if (!isPlus(en)) controles.push({ niveau: 'fout', bericht: `${naam}: ${en} (pin ${nr(en)}) zit niet aan 5 V: die uitgangen staan uit`, onderdelen: [chip.id] })
    }
    for (const { a } of ingangen) {
      if (!pinnenIn(a).includes('gpio')) {
        controles.push({ niveau: 'waarschuwing', bericht: `${naam}: ${a} (pin ${nr(a)}) zit niet aan een pin van de ESP32`, onderdelen: [chip.id] })
      }
    }
  }

  // 5. Alleen-invoer-pinnen kunnen geen stroom leveren.
  for (const s of les.signalen) {
    if (s.richting === 'uit' && pinSoort(s.pin) !== 'gpio') {
      controles.push({ niveau: 'fout', bericht: `${s.pin} kan niet als uitgang gebruikt worden` })
    }
  }

  // 5b. Een ingang moet via een weerstand een vaste stand hebben, anders "zweeft" hij.
  for (const s of les.signalen.filter((s) => s.richting === 'in' && !s.intern)) {
    const net = netten.find((n) => n.bordPinnen.includes(s.pin))
    // Vast is hij als een sensor of module hem zelf aanstuurt, of als er een weerstand (ook een LDR,
    // thermistor of potmeter) naar GND of de voeding loopt.
    const vast = net?.aansluitingen.some((a) => {
      const rol = pinRollen(a.onderdeel).find((p) => p.naam === a.naam)
      if (rol?.soort === 'uit' || rol?.soort === 'analoog') return true
      return bruggenVan(a.onderdeel).some((brug) => {
        if (!brug.ohm || (brug.van !== a.sleutel && brug.naar !== a.sleutel)) return false
        const ander = netVan.get(a.sleutel === brug.van ? brug.naar : brug.van)
        return ander?.bordPinnen.some((p) => ['gnd', '3v3', '5v'].includes(pinSoort(p)))
      })
    })
    if (!vast) controles.push({ niveau: 'waarschuwing', bericht: `${s.pin} zweeft: zonder weerstand naar GND of 3,3 V leest hij willekeurig 0 of 1` })
  }

  // 6. Bouwstappen: elk onderdeel precies één keer.
  const ids = new Set(les.onderdelen.map((o) => o.id))
  const geplaatst = new Map<string, number>()
  les.bouwstappen.forEach((stap, i) => {
    for (const id of stap.plaats) {
      if (!ids.has(id)) controles.push({ niveau: 'fout', bericht: `Stap ${i + 1} plaatst "${id}", maar dat onderdeel bestaat niet` })
      geplaatst.set(id, (geplaatst.get(id) ?? 0) + 1)
    }
  })
  for (const id of ids) {
    const n = geplaatst.get(id) ?? 0
    if (n === 0) controles.push({ niveau: 'fout', bericht: `${id} wordt in geen enkele bouwstap geplaatst`, onderdelen: [id] })
    if (n > 1) controles.push({ niveau: 'fout', bericht: `${id} wordt in ${n} bouwstappen geplaatst`, onderdelen: [id] })
  }

  // 7. Stroompaden naar GND, vanaf elke bron die nu stroom levert.
  const stroompaden = zoekStroompaden(les, toestand, netten, netVan, chipsWerken)

  // Een uitgang zonder kring is verdacht, tenzij hij een chip aanstuurt (dan gaat er bijna geen stroom).
  const vol = zoekStroompaden(les, volleToestand(les), netten, netVan, chipsWerken)
  for (const s of les.signalen.filter((s) => s.richting === 'uit')) {
    const net = netten.find((n) => n.bordPinnen.includes(s.pin))
    const naarChip = net?.aansluitingen.some((a) => a.onderdeel.type === 'chip' || a.onderdeel.type === 'module' || a.onderdeel.type === 'sensor')
    if (!naarChip && !vol.some((p) => p.sleutel === s.pin)) {
      controles.push({ niveau: 'waarschuwing', bericht: `Geen gesloten kring vanaf ${s.pin} naar GND: er kan geen stroom lopen` })
    }
  }

  if (!controles.some((c) => c.niveau !== 'ok')) {
    controles.push({ niveau: 'ok', bericht: 'Alle aansluitpunten bestaan, niets dubbel bezet, geen kortsluiting' })
  }

  const intern = new Map(les.signalen.flatMap((s) => (s.intern ? [[s.pin, s.intern] as const] : [])))
  return { netten, netVan, nettenVanOnderdeel, stroompaden, controles, chipsWerken, toestand, intern }
}

/** Alle bronnen die nu stroom leveren: hoge ESP32-uitgangen, de voeding, en aan staande chipuitgangen. */
function zoekStroompaden(les: Les, toestand: Toestand, netten: Net[], netVan: Map<string, Net>, chipsWerken: Map<string, boolean>): Stroompad[] {
  const bruggen = les.onderdelen.flatMap((o) => bruggenVan(o, o.type !== 'transistor' && toestand.ingedrukt.has(o.id), toestand.sensoren))
  const bronnen: { sleutel: string; bron: Bron; net: Net | undefined; duty: number }[] = []

  for (const s of les.signalen) {
    const duty = toestand.pwm.get(s.pin) ?? 1
    if (s.richting === 'uit' && pinSoort(s.pin) === 'gpio' && toestand.hoog.has(s.pin) && duty > 0) {
      bronnen.push({ sleutel: s.pin, bron: { soort: 'pin', pin: s.pin }, net: netten.find((n) => n.bordPinnen.includes(s.pin)), duty })
    }
  }
  for (const pin of ['3V3', '5V'] as const) {
    const net = netten.find((n) => n.bordPinnen.includes(pin))
    if (net) bronnen.push({ sleutel: pin, bron: { soort: 'pin', pin }, net, duty: 1 })
  }
  // Lage uitgangen van een motordriver: daar kan de stroom terug naar GND, net als bij een GND-pin.
  const putten = new Map<number, { chip: Chip; uitgang: string }>()
  for (const chip of les.onderdelen.filter((o): o is Chip => o.type === 'chip')) {
    if (!chipsWerken.get(chip.id)) continue
    if (chip.model === 'l293d') {
      const net = (pin: string) => netVan.get(`${chip.id}.${pin}`)
      const spanning = net('VCC2')?.bordPinnen.includes('5V') ? 5 : 3.3
      // Hoog als er een hoge ESP32-uitgang (of de voeding) aan vastzit; bij PWM het deel van de tijd dat hij aan is.
      const ingang = (pin: string): number => {
        const pinnen = net(pin)?.bordPinnen ?? []
        if (pinnen.some((p) => pinSoort(p) === '3v3' || pinSoort(p) === '5v')) return 1
        const p = pinnen.find((p) => pinSoort(p) === 'gpio' && toestand.hoog.has(p))
        return p ? (toestand.pwm.get(p) ?? 1) : 0
      }
      const enAan = (en: string) => net(en)?.bordPinnen.some((p) => pinSoort(p) === '3v3' || pinSoort(p) === '5v') ?? false
      for (const k of KANALEN_L293D) {
        const y = net(k.y)
        if (!y || !enAan(k.en)) continue
        const aansluiting = `${chip.id}.${k.y}`
        const duty = ingang(k.a)
        if (toestand.alleRichtingen || duty > 0) bronnen.push({ sleutel: aansluiting, bron: { soort: 'chip', chip, uitgang: k.y, aansluiting, spanning }, net: y, duty: toestand.alleRichtingen ? 1 : duty })
        if (toestand.alleRichtingen || duty === 0) putten.set(y.id, { chip, uitgang: k.y })
      }
      continue
    }
    const waarde = toestand.chips.get(chip.id) ?? 0
    UITGANGEN_595.forEach((uitgang, bit) => {
      if (!((waarde >> bit) & 1)) return
      const aansluiting = `${chip.id}.${uitgang}`
      bronnen.push({ sleutel: aansluiting, bron: { soort: 'chip', chip, uitgang, aansluiting }, net: netVan.get(aansluiting), duty: 1 })
    })
  }

  const zoek = (bruggen: Brug[]) => {
    const paden: Stroompad[] = []
    for (const b of bronnen) {
      // Eén pad per tak vanaf de bron: 3,3 V kan zowel een knop als een LED voeden.
      const takken = b.net ? zoekPaden(b.net, netVan, bruggen, putten) : []
      takken.forEach((stappen, i) => {
        const laatste = stappen[stappen.length - 1]
        const eind = laatste.soort === 'net' ? putten.get(laatste.net.id) : undefined
        paden.push({ sleutel: i ? `${b.sleutel}#${i + 1}` : b.sleutel, bron: b.bron, stappen, duty: b.duty, ...(eind && { eind }) })
      })
    }
    return paden
  }

  // Een transistor gaat pas open (collector → emitter) als er stroom door zijn basis loopt. Eerst zoeken
  // met alle transistors dicht; daarna die met basisstroom openzetten en opnieuw zoeken.
  const dicht = zoek(bruggen)
  const open = new Set(dicht.flatMap((p) => p.stappen.flatMap((s) => (s.soort === 'onderdeel' && s.brug.sleutel === `${s.onderdeel.id}.be` ? [s.onderdeel.id] : []))))
  if (!open.size) return dicht
  const transistors = les.onderdelen.filter((o) => o.type === 'transistor' && open.has(o.id))
  return zoek([...bruggen, ...transistors.flatMap((o) => bruggenVan(o, true).filter((b) => b.sleutel.endsWith('.ce')))])
}

/**
 * Diepte-eerst zoeken door netten en bruggen, van het net van de bron naar een net met GND (of een
 * lage uitgang van een motordriver, `putten`). Per brug die uit de bron vertrekt één pad, als die
 * tak ergens uitkomt; takken die een eerder pad al gebruikt, tellen niet opnieuw.
 */
function zoekPaden(start: Net, netVan: Map<string, Net>, bruggen: Brug[], putten: Map<number, unknown>): Stroompad['stappen'][] {
  if (start.bordPinnen.includes('GND')) return [] // kortsluiting, die melden we al
  const paden: Stroompad['stappen'][] = []
  const gebruikt = new Set<string>()

  const dfs = (net: Net, bezocht: Set<number>): Stroompad['stappen'] | null => {
    if (net !== start && (net.bordPinnen.includes('GND') || putten.has(net.id))) return [{ soort: 'net', net }]
    for (const b of bruggen) {
      for (const [in_, uit] of richtingen(b)) {
        if (netVan.get(in_) !== net) continue
        const volgende = netVan.get(uit)!
        if (bezocht.has(volgende.id)) continue
        bezocht.add(volgende.id)
        const rest = dfs(volgende, bezocht)
        if (rest) return [{ soort: 'net', net }, { soort: 'onderdeel', onderdeel: b.onderdeel, brug: b }, ...rest]
      }
    }
    return null
  }

  for (const b of bruggen) {
    for (const [in_, uit] of richtingen(b)) {
      if (netVan.get(in_) !== start || gebruikt.has(b.sleutel)) continue
      const volgende = netVan.get(uit)!
      if (volgende === start) continue
      const rest = dfs(volgende, new Set([start.id, volgende.id]))
      if (!rest) continue
      const pad: Stroompad['stappen'] = [{ soort: 'net', net: start }, { soort: 'onderdeel', onderdeel: b.onderdeel, brug: b }, ...rest]
      // Een tak die al in een eerder pad zit (bv. de andere kant van dezelfde weg) tellen we niet twee keer.
      const sleutels = pad.flatMap((s) => (s.soort === 'onderdeel' ? [s.brug.sleutel] : []))
      if (sleutels.every((k) => gebruikt.has(k))) continue
      sleutels.forEach((k) => gebruikt.add(k))
      paden.push(pad)
    }
  }
  return paden
}

function richtingen(b: Brug): [string, string][] {
  return b.richting === 'beide' ? [[b.van, b.naar], [b.naar, b.van]] : [[b.van, b.naar]]
}
