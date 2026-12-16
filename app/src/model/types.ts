/**
 * Het bouwbestand: de ene bron van waarheid per les.
 *
 * Je beschrijft alleen wat je fysiek doet (welk pootje of draadeinde in welk gaatje zit).
 * Verbindingen, stroompad en controles worden daaruit berekend (zie netten.ts).
 */
import type { Esp32Pin } from '../hardware/esp32'

// ── Aansluitpunten ────────────────────────────────────────────────────────────

/** Rij van het breadboard: a–e is de ene helft, f–j de andere. */
export type Rij = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j'

/** Stroomrail: boven/onder, min/plus. */
export type Rail = 'boven-' | 'boven+' | 'onder-' | 'onder+'

/** Een gaatje in het breadboard (`f26`) of in een rail (`onder-:25`). */
export type Gat = `${Rij}${number}` | `${Rail}:${number}`

/** Een pin op de header van het ESP32-uitbreidingsbord (`esp32:IO26`). */
export type BordPin = `esp32:${Esp32Pin}`

export type ModuleModel = 'lcd1602' | 'ws2812' | 'motor' | 'pomp' | 'servo' | 'obstakel' | 'lijn' | 'pir' | 'grond' | 'joystick' | 'ultrasoon' | 'fruit'

/** Sensoren die zelf in het breadboard steken (zie hardware/sensoren.ts voor hun pootjes). */
export type SensorModel = 'kantel' | 'ldr' | 'thermistor' | 'potmeter' | 'dht11' | 'ir'

/**
 * Een pin van een losse module die met draden direct aan de ESP32 hangt (`mod:lcd1602:SDA`).
 * Zo'n module ligt naast het bord op een vaste plek per model (zie hardware/modules.ts).
 */
export type ModulePin = `mod:${ModuleModel}:${string}`

export type Aansluitpunt = Gat | BordPin | ModulePin

// ── Uitleg in twee dieptes ────────────────────────────────────────────────────

export interface Uitleg {
  /** Beeldspraak, kort, zonder vakjargon. */
  simpel: string
  /** Wat er technisch gebeurt, met de echte termen. */
  verdieping?: string
}

// ── Onderdelen (discriminated union: per type kloppen de pootjesnamen) ──────────

interface OnderdeelBasis {
  /** Uniek binnen de les, bv. `led1`, `r1`, `d2`. */
  id: string
}

export type LedKleur = 'rood' | 'geel' | 'groen' | 'blauw' | 'wit'
export type DraadKleur = 'rood' | 'zwart' | 'blauw' | 'geel' | 'groen' | 'oranje' | 'paars' | 'wit' | 'bruin' | 'cyaan' | 'goud'

export interface Led extends OnderdeelBasis {
  type: 'led'
  kleur: LedKleur
  pootjes: { anode: Aansluitpunt; kathode: Aansluitpunt }
}

export interface Weerstand extends OnderdeelBasis {
  type: 'weerstand'
  ohm: number
  /** `a` is de kant van de eerste kleurring (alleen voor de tekening; elektrisch maakt het niet uit). */
  pootjes: { a: Aansluitpunt; b: Aansluitpunt }
}

export interface Draad extends OnderdeelBasis {
  type: 'draad'
  kleur: DraadKleur
  van: Aansluitpunt
  naar: Aansluitpunt
}

export interface Knop extends OnderdeelBasis {
  type: 'knop'
  /**
   * Een drukknop met vier pootjes in een H-vorm. a1–a2 zitten binnenin altijd aan elkaar, net als
   * b1–b2. Indrukken verbindt de a-kant met de b-kant.
   */
  pootjes: { a1: Aansluitpunt; a2: Aansluitpunt; b1: Aansluitpunt; b2: Aansluitpunt }
}

export type ChipModel = '74hc595' | 'l293d'

export interface Chip extends OnderdeelBasis {
  type: 'chip'
  model: ChipModel
  /**
   * Gaatje van pin 1. Een chip staat altijd over het middenkanaal. Pin 1 in rij f betekent inkeping
   * links (pinnen 1–8 lopen naar rechts over rij f); pin 1 in rij e betekent inkeping rechts.
   */
  pin1: Gat
}

/**
 * Een RGB-LED: drie LEDs (rood, groen, blauw) in één huisje met een gemeenschappelijke kathode.
 * Pootjes van links naar rechts: rood, kathode (de langste), groen, blauw.
 */
export interface RgbLed extends OnderdeelBasis {
  type: 'rgb-led'
  pootjes: { rood: Aansluitpunt; kathode: Aansluitpunt; groen: Aansluitpunt; blauw: Aansluitpunt }
}

/**
 * Een 7-segmentdisplay met gemeenschappelijke kathode, over het middenkanaal. `pin1` is het gaatje
 * linksonder (segment e) in rij h; de bovenste pinnen zitten dan in rij d. Onder van links naar
 * rechts: e, d, com, c, dp. Boven van links naar rechts: g, f, com, a, b.
 */
export interface Cijferdisplay extends OnderdeelBasis {
  type: 'cijfer'
  pin1: Gat
}

/** Een losse module die met draden aan de ESP32 hangt, niet in het breadboard. */
export interface Module extends OnderdeelBasis {
  type: 'module'
  model: ModuleModel
}

/**
 * Een NPN-transistor (S8050) in een TO-92-huisje. Met de platte kant naar je toe: emitter, basis,
 * collector van links naar rechts. Een kleine stroom van basis naar emitter zet de weg van collector
 * naar emitter open.
 */
export interface Transistor extends OnderdeelBasis {
  type: 'transistor'
  pootjes: { e: Aansluitpunt; b: Aansluitpunt; c: Aansluitpunt }
}

/**
 * Een zoemer. Actief: piept vanzelf zodra er spanning op staat (dichte achterkant). Passief: heeft een
 * toon nodig, een PWM-signaal (open printje aan de achterkant). Plus is de langste poot.
 */
export interface Zoemer extends OnderdeelBasis {
  type: 'zoemer'
  soort: 'actief' | 'passief'
  pootjes: { plus: Aansluitpunt; min: Aansluitpunt }
}

/**
 * Een sensor in het breadboard. Welke pootjes hij heeft, staat per model in hardware/sensoren.ts:
 * kantel, ldr en thermistor `a` en `b`; potmeter `a`, `w` (de loper, het middelste pootje) en `b`;
 * dht11 `VCC`, `DATA`, `NC`, `GND`; ir `OUT`, `GND`, `VCC` (van links naar rechts, met de voorkant naar je toe).
 */
export interface Sensor extends OnderdeelBasis {
  type: 'sensor'
  model: SensorModel
  pootjes: Record<string, Aansluitpunt>
}

export type Onderdeel = Led | Weerstand | Draad | Knop | Chip | RgbLed | Cijferdisplay | Module | Transistor | Zoemer | Sensor
export type OnderdeelType = Onderdeel['type']

// ── Bouwstappen ───────────────────────────────────────────────────────────────

export interface Bouwstap extends Uitleg {
  titel: string
  /** Welke onderdelen je in deze stap plaatst. Elk onderdeel zit in precies één stap. */
  plaats: string[]
  valkuil?: string
}

// ── Code ──────────────────────────────────────────────────────────────────────

export interface CodeAnnotatie extends Uitleg {
  /** Regelnummers (1-based) waar deze uitleg bij hoort. */
  regels: number[]
  /** Wat er in schema/3D oplicht als je deze regel bekijkt. */
  koppeling?: (BordPin | 'stroompad')[]
}

export interface Speelknop {
  /** Regel waarin de waarde staat. */
  regel: number
  /** De waarde zoals die in de code staat; wordt vervangen. */
  waarde: number
  label: string
  bereik: [number, number]
  stap?: number
  /** Welk getal uit `gedrag` deze knop bijstuurt, zodat de simulatie meeverandert. */
  gedrag?: 'aan' | 'uit' | 'stapMs' | 'op' | 'af'
}

/** Eén stap van het idee achter de code, met de regels waar het gebeurt. */
export interface IdeeStap extends Uitleg {
  titel: string
  regels: number[]
}

/** Het idee achter de code in gewone taal: eerst snappen wat het doet, dan pas regel voor regel. */
export interface CodeIdee {
  kort: Uitleg
  stappen: IdeeStap[]
  /** Vragen die je je stelt als je de code voor het eerst ziet. */
  vragen?: (Uitleg & { vraag: string })[]
}

export interface Code {
  bestand: string
  bron: string
  /** Het idee achter de code, uitgelegd vóór de regels. */
  idee?: CodeIdee
  annotaties: CodeAnnotatie[]
  speelknoppen?: Speelknop[]
}

// ── Les ───────────────────────────────────────────────────────────────────────

export interface Probleem {
  symptoom: string
  controleer: string[]
}

/** Een idee om zelf iets te veranderen. Geen eigen stap in de les: bedoeld als suggestie bij de AI-assistent in Code. */
export interface Uitdaging {
  titel: string
  opdracht: string
}

/** Een pin die de code aanstuurt. Bepaalt waar het stroompad begint. */
export interface Signaal {
  pin: Esp32Pin
  richting: 'uit' | 'in'
  /** Leest de code een spanning (ADC, 0–4095) in plaats van 0 of 1? */
  analoog?: true
  /**
   * De interne weerstand van de ESP32 houdt deze ingang vast: `op` naar 3,3 V (leest 1 tot een knop
   * hem naar GND trekt), `neer` naar GND. Dan is er geen weerstand op het breadboard nodig.
   */
  intern?: 'op' | 'neer'
}

/**
 * Wat de code doet, zo eenvoudig dat de weergave het kan naspelen ("Zoals de code").
 * Geen echte Python-uitvoering: per les beschreven.
 */
export type Gedrag =
  /** Een uitgang knippert: `aan` en `uit` in seconden. */
  | { soort: 'knipper'; pin: Esp32Pin; aan: number; uit: number }
  /** Een uitgang volgt een ingang: knop ingedrukt → LED aan. `omgekeerd`: aan als de ingang 0 leest. */
  | { soort: 'volg'; ingang: Esp32Pin; uitgang: Esp32Pin; omgekeerd?: true }
  /** De code leest alleen en print wat hij meet (zie `Les.uitvoer`); er gaat niets aan of uit. */
  | { soort: 'lees' }
  /** Een uitgang volgt een analoge ingang met PWM: 0 V is uit, 3,3 V helemaal aan. */
  | { soort: 'analoog'; ingang: Esp32Pin; uitgang: Esp32Pin }
  /** Een chip krijgt steeds de volgende waarde (bit 0 = Q0). */
  | { soort: 'patroon'; chip: string; waarden: number[]; stapMs: number }
  /**
   * PWM: een uitgang wordt in `stappen` stapjes feller en weer zachter. `op` en `af` zijn de
   * wachttijd per stapje in seconden, zoals de `time.sleep` in de code.
   */
  | { soort: 'adem'; pin: Esp32Pin; stappen: number; op: number; af: number }
  /** Een vaste reeks beelden, steeds opnieuw. Voor PWM-kleuren, een scherm of een ledstrip. */
  | { soort: 'reeks'; beelden: Beeld[] }
  /**
   * Een klein programma, voor de projecten: elke `tikMs` meet het wat de sensoren doen, onthoudt
   * wat het nodig heeft in `geheugen` (begint als `start`) en zegt wat er aan staat. `ms` is de
   * tijd sinds de start. Een nabootsing van de Python-code, geen uitvoering ervan.
   */
  | { soort: 'programma'; tikMs: number; start?: Geheugen; stap(m: Meting, geheugen: Geheugen, ms: number): ProgrammaUit }

/** Wat een `programma` onthoudt tussen twee tikken: alleen getallen (0/1 voor ja/nee). */
export type Geheugen = Record<string, number>

/** Wat een `programma` na een tik aanzet. Niet genoemd: uit. */
export interface ProgrammaUit {
  /** Uitgangen die hoog staan. */
  hoog?: Esp32Pin[]
  /** Uitgangen met PWM: 0 is uit, 1 is helemaal aan. Telt ook als hoog. */
  pwm?: Partial<Record<Esp32Pin, number>>
  /** Toonhoogte in Hz, voor een passieve zoemer. */
  toon?: number
  /** Waarde per chip-id (bit 0 = Q0). */
  chips?: Record<string, number>
  /** Wat een module laat zien, per onderdeel-id. */
  modules?: Record<string, ModuleBeeld>
  /** Wat de code nu in de shell print. */
  print?: string[]
}

/** Eén moment uit een `reeks`: wat er aan staat en hoe lang. */
export interface Beeld {
  ms: number
  /** Uitgangen met PWM: 0 is uit, 1 is helemaal aan. Niet genoemd: uit. */
  pwm?: Partial<Record<Esp32Pin, number>>
  /** Wat een module laat zien, per onderdeel-id. */
  modules?: Record<string, ModuleBeeld>
  /** Toonhoogte in Hz van het PWM-signaal (voor een passieve zoemer). */
  toon?: number
}

/** Wat een module laat zien: tekst op een scherm, een kleur per pixel (`#rrggbb`), of de stand van een servo. */
export interface ModuleBeeld {
  regels?: string[]
  pixels?: string[]
  /** Hoek van de arm van een servo, in graden (0–180). */
  hoek?: number
}

/** Wat de code op dit moment meet: voor `Les.uitvoer`. */
export interface Meting {
  /** Wat `Pin(...).value()` leest: 0 of 1. */
  digitaal(pin: Esp32Pin): 0 | 1
  /** Wat `ADC(...).read()` leest: 0–4095. */
  analoog(pin: Esp32Pin): number
  /** De spanning op een pin in volt (`read_uv() / 1000000`). */
  spanning(pin: Esp32Pin): number
  /** Een waarde die een sensor zelf doorgeeft (afstand, temperatuur, toets): `id.sleutel`. */
  waarde(sleutel: string): number
  /** Krijgt dit onderdeel stroom en zit zijn signaal aan de ESP32? Anders meet de code niets. */
  werkt(id: string): boolean
  /** Zit deze pin van een onderdeel (`id.pin`) met een draad aan deze pin van de ESP32? */
  verbonden(pin: Esp32Pin, sleutel: string): boolean
}

/**
 * Eén les. De app maakt er altijd dezelfde vier stappen van:
 *  1. Missie      missie, leerdoelen, verwachting
 *  2. Onderdelen  volgt uit `onderdelen`
 *  3. Bouwen      bouwstappen; de 3D-tafel en de technische tekening volgen uit `onderdelen`
 *  4. Code        code (idee, uitleg per regel, speelknoppen) en probleemoplossing
 * Een nieuwe les voegt geen stap toe. Zie ontwerp/05-lespagina.md.
 */
export interface Les {
  id: string
  nummer: string
  titel: string
  hoofdstuk: 'licht' | 'geluid' | 'beweging' | 'sensoren' | 'projecten'
  duurMinuten: number
  leerdoelen: string[]
  missie: Uitleg
  /** Bestandsnaam van de originele bedradingstekening in de bron (`_images/`). */
  bronAfbeelding: string
  /** Onder welke breadboardkolom de header J3/J6 begint (zoals in de brontekening). Standaard 22. */
  bordKolom?: number
  onderdelen: Onderdeel[]
  signalen: Signaal[]
  bouwstappen: Bouwstap[]
  code: Code
  gedrag: Gedrag
  /**
   * Wat de code nu print, voor een les met sensoren: de app laat het zien naast de schuifjes waarmee
   * je de sensor bedient. Geen echte Python: per les nagebouwd, net als `gedrag`.
   */
  uitvoer?: (m: Meting) => string[]
  verwachting: Uitleg
  probleemoplossing: Probleem[]
  uitdagingen: Uitdaging[]
}
