/**
 * "Zoals de code": de toestand (welke pinnen hoog, welke chipwaarde) op elk moment, volgens het
 * gedrag uit het bouwbestand. Geen echte Python, maar genoeg om het schema mee te laten leven.
 */
import { pinSoort, type Esp32Pin } from '../hardware/esp32'
import { bruggenVan } from '../hardware/onderdelen'
import { pinRollen, sensorWaarde, uitgangSpanning } from '../hardware/sensoren'
import { rekenPad } from './elektriciteit'
import { aanPinnen, analyseer, legeToestand, type Analyse, type Toestand } from './netten'
import type { Beeld, Les, Meting, ProgrammaUit } from './types'

export type StroomModus = 'uit' | 'aan' | 'code'

/** Krijgt dit onderdeel (een sensor of module) stroom? Dan loopt er een stroompad door hem heen. */
export function krijgtStroom(analyse: Analyse, id: string): boolean {
  return analyse.stroompaden.some((pad) => pad.stappen.some((s) => s.soort === 'onderdeel' && s.onderdeel.id === id && (pad.duty ?? 1) > 0))
}

/**
 * De spanning op een ESP32-pin. Stuurt een sensor of module de pin zelf aan (en krijgt hij stroom),
 * dan is het zijn uitgang; anders de spanning van het net volgens de stroompaden (een spanningsdeler
 * zoals bij de LDR, of een knop met een weerstand). Niets: 0 V.
 */
export function leesSpanning(analyse: Analyse, pin: Esp32Pin): number {
  const net = analyse.netten.find((n) => n.bordPinnen.includes(pin))
  const intern = analyse.intern.get(pin)
  if (!net) return intern === 'op' ? 3.3 : 0
  // Een interne weerstand houdt de pin op 3,3 V of op 0 V, tot een knop hem naar de andere kant trekt.
  if (intern === 'op') return directAan(analyse, net, ['gnd']) ? 0 : 3.3
  if (intern === 'neer') return directAan(analyse, net, ['3v3', '5v']) ? 3.3 : 0
  for (const a of net.aansluitingen) {
    const rol = pinRollen(a.onderdeel).find((p) => p.naam === a.naam)
    if (rol?.soort !== 'uit' && rol?.soort !== 'analoog') continue
    return krijgtStroom(analyse, a.onderdeel.id) ? uitgangSpanning(a.onderdeel, a.naam, analyse.toestand.sensoren) : 0
  }
  return Math.max(0, ...analyse.stroompaden.map((pad) => rekenPad(pad).spanning.get(net.id) ?? 0))
}

/** Zit dit net via een ingedrukte knop (of een kantelschakelaar die dicht is) vast aan GND of de voeding? */
function directAan(analyse: Analyse, net: Analyse['netten'][number], soorten: string[]): boolean {
  const { ingedrukt, sensoren } = analyse.toestand
  return net.aansluitingen.some((a) => bruggenVan(a.onderdeel, ingedrukt.has(a.onderdeel.id), sensoren).some((b) => {
    const schakelaar = b.onderdeel.type === 'knop' || (b.onderdeel.type === 'sensor' && b.onderdeel.model === 'kantel')
    if (!schakelaar || (b.van !== a.sleutel && b.naar !== a.sleutel)) return false
    const ander = analyse.netVan.get(a.sleutel === b.van ? b.naar : b.van)
    return ander !== net && !!ander?.bordPinnen.some((p) => soorten.includes(pinSoort(p)))
  }))
}

/** Leest een ESP32-ingang 1? Ja als hij op meer dan de helft van 3,3 V staat. */
export function leesIngang(analyse: Analyse, pin: Esp32Pin): boolean {
  return leesSpanning(analyse, pin) > 1.65
}

/** Wat `ADC.read()` geeft: 0–4095 voor 0–3,3 V. */
export function leesAnaloog(analyse: Analyse, pin: Esp32Pin): number {
  return Math.round(Math.min(1, leesSpanning(analyse, pin) / 3.3) * 4095)
}

/** Wat de code meet in deze analyse, voor `Les.uitvoer`. */
export function meting(les: Les, analyse: Analyse): Meting {
  return {
    digitaal: (pin) => (leesIngang(analyse, pin) ? 1 : 0),
    analoog: (pin) => leesAnaloog(analyse, pin),
    spanning: (pin) => leesSpanning(analyse, pin),
    waarde: (sleutel) => {
      const [id, naam] = sleutel.split('.')
      const o = les.onderdelen.find((o) => o.id === id)
      return analyse.toestand.sensoren.get(sleutel) ?? (o ? sensorStandaard(o, naam) : 0)
    },
    werkt: (id) => {
      const o = les.onderdelen.find((o) => o.id === id)
      if (!o || !krijgtStroom(analyse, id)) return false
      // Het signaal moet ook aan de ESP32 vastzitten.
      return pinRollen(o).filter((p) => p.soort === 'uit' || p.soort === 'analoog').every((p) => (analyse.netVan.get(`${id}.${p.naam}`)?.bordPinnen.length ?? 0) > 0)
    },
    verbonden: (pin, sleutel) => analyse.netVan.get(sleutel)?.bordPinnen.includes(pin) ?? false,
  }
}

function sensorStandaard(o: Les['onderdelen'][number], sleutel: string): number {
  return sensorWaarde(new Map(), o, sleutel)
}

/** Wat de code nu print, of niets als de les dat niet beschrijft of de stroom uit staat. */
export function uitvoerVan(les: Les, analyse: Analyse, modus: StroomModus): string[] {
  if (modus === 'uit') return []
  if (les.uitvoer) return les.uitvoer(meting(les, analyse))
  if (les.gedrag.soort === 'programma' && modus === 'code') return programmas.get(les)?.uit.print ?? []
  return []
}

/** Per les: hoe ver een `programma` is, wat het onthoudt en wat het het laatst deed. */
const programmas = new WeakMap<Les, { stap: number; geheugen: Record<string, number>; uit: ProgrammaUit }>()

/**
 * Draait een `programma` tot tik `stap`. Elke tik meet het opnieuw; een tik die al gedraaid is,
 * geeft hetzelfde terug (de weergave vraagt vaak meer dan eens). Terug naar een eerdere tik: opnieuw
 * beginnen.
 */
function draaiProgramma(les: Les, g: Extract<Les['gedrag'], { soort: 'programma' }>, stap: number, basis: Toestand): ProgrammaUit {
  let c = programmas.get(les)
  if (!c || stap < c.stap) {
    c = { stap: -1, geheugen: { ...g.start }, uit: {} }
    programmas.set(les, c)
  }
  if (stap > c.stap) {
    const m = meting(les, analyseer(les, basis))
    // Liep de klok een tijd niet (tabblad op de achtergrond), dan alleen de laatste tikken.
    for (let s = Math.max(c.stap + 1, stap - 20); s <= stap; s++) c.uit = g.stap(m, c.geheugen, s * g.tikMs)
    c.stap = stap
  }
  return c.uit
}

/**
 * De toestand in een modus. `stap` telt de tikken van de klok (knipperen, patroon);
 * `ingedrukt` zijn de knoppen die je nu vasthoudt.
 */
export function toestandVoor(les: Les, modus: StroomModus, stap: number, ingedrukt: Set<string>, sensoren: Map<string, number> = new Map()): Toestand {
  const chips = les.onderdelen.filter((o) => o.type === 'chip').map((o) => o.id)
  const basis = legeToestand({ ingedrukt, sensoren, chips: new Map(chips.map((id) => [id, 0])) })
  if (modus === 'uit') return basis
  const g = les.gedrag
  if (modus === 'aan') {
    // Alles aan (een motor één kant op); een scherm, ledstrip of servo laat het eerste beeld uit de code zien.
    const eerste = g.soort === 'reeks' ? g.beelden[0] : undefined
    // Een programma: zijn eerste tik, met een vers geheugen (los van "Zoals de code").
    const beeld = g.soort === 'programma'
      ? new Map(Object.entries(g.stap(meting(les, analyseer(les, basis)), { ...g.start }, 0).modules ?? {}))
      : modulesVan(eerste)
    return { ...basis, hoog: aanPinnen(les), chips: new Map(chips.map((id) => [id, 0xff])), beeld }
  }

  switch (g.soort) {
    case 'knipper':
      return { ...basis, hoog: new Set(stap % 2 === 0 ? [g.pin] : []) }
    case 'patroon':
      return { ...basis, chips: new Map([[g.chip, g.waarden[stap % g.waarden.length]]]) }
    case 'volg': {
      const leest = leesIngang(analyseer(les, basis), g.ingang) !== !!g.omgekeerd
      return { ...basis, hoog: new Set(leest ? [g.uitgang] : []) }
    }
    case 'lees':
      return basis
    case 'analoog': {
      const duty = leesAnaloog(analyseer(les, basis), g.ingang) / 4095
      return { ...basis, hoog: new Set(duty > 0 ? [g.uitgang] : []), pwm: new Map([[g.uitgang, duty]]) }
    }
    case 'adem':
      return { ...basis, hoog: new Set([g.pin]), pwm: new Map([[g.pin, ademDuty(g, stap)]]) }
    case 'reeks': {
      const beeld = g.beelden[stap % g.beelden.length]
      const pwm = new Map(Object.entries(beeld.pwm ?? {}) as [Esp32Pin, number][])
      return { ...basis, hoog: new Set([...pwm].filter(([, d]) => d > 0).map(([p]) => p)), pwm, beeld: modulesVan(beeld), toon: beeld.toon ?? null }
    }
    case 'programma': {
      const uit = draaiProgramma(les, g, stap, basis)
      const pwm = new Map(Object.entries(uit.pwm ?? {}) as [Esp32Pin, number][])
      const hoog = new Set<Esp32Pin>([...(uit.hoog ?? []), ...[...pwm].filter(([, d]) => d > 0).map(([p]) => p)])
      const chipWaarden = new Map(basis.chips)
      for (const [id, w] of Object.entries(uit.chips ?? {})) chipWaarden.set(id, w)
      return { ...basis, hoog, pwm, chips: chipWaarden, beeld: new Map(Object.entries(uit.modules ?? {})), toon: uit.toon ?? null }
    }
  }
}

function modulesVan(beeld: Beeld | undefined) {
  return new Map(Object.entries(beeld?.modules ?? {}))
}

/** Eén tik van de ademende LED, in milliseconden: vaak genoeg om vloeiend te ogen. */
export const ADEM_TIK_MS = 80

/** De duty cycle (0–1) van een ademende LED op tik `stap`: eerst omhoog, dan omlaag. */
export function ademDuty(g: Extract<Les['gedrag'], { soort: 'adem' }>, stap: number): number {
  const op = g.stappen * g.op
  const af = g.stappen * g.af
  if (op + af <= 0) return 1
  const t = ((stap * ADEM_TIK_MS) / 1000) % (op + af)
  return t < op ? t / op : 1 - (t - op) / af
}

/** Hoe lang tik `stap` duurt, in milliseconden; `null` als er geen klok nodig is. */
export function tikDuur(les: Les, stap: number): number | null {
  const g = les.gedrag
  switch (g.soort) {
    case 'knipper': return (stap % 2 === 0 ? g.aan : g.uit) * 1000
    case 'patroon': return g.stapMs
    case 'volg': case 'lees': case 'analoog': return null
    case 'programma': return g.tikMs
    case 'adem': return ADEM_TIK_MS
    case 'reeks': return g.beelden.length > 1 ? g.beelden[stap % g.beelden.length].ms : null
  }
}
