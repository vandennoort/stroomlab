/**
 * Sensoren: wat ze meten, en hoe je ze in de app bedient.
 *
 * Een sensor in het breadboard (kantel, LDR, thermistor, potmeter, DHT11, IR-ontvanger) heeft
 * pootjes zoals een LED. Een sensormodule (obstakel, lijn, PIR, bodemvocht, joystick, ultrasoon)
 * hangt met draden aan het bord, net als het LCD (zie modules.ts). Allebei hebben ze "regelaars":
 * de schuifjes en schakelaars waarmee je in de app doet alsof je de sensor kantelt, verlicht of
 * opwarmt. Hun waarde staat in de toestand (`Toestand.sensoren`), per `id.sleutel`.
 */
import type { ModuleModel, Onderdeel, SensorModel } from '../model/types'
import { FRUIT_NOTEN, MODULES, type ModulePinDef } from './modules'

export interface SensorDef {
  naam: string
  /** Pootjes van links naar rechts, zoals ze in het breadboard steken. */
  pinnen: ModulePinDef[]
  /** Een sensor met een eigen chip (DHT11, IR-ontvanger) als belasting op de voeding, in ohm. */
  ohm?: number
}

export const SENSOREN: Record<SensorModel, SensorDef> = {
  kantel: { naam: 'Kantelschakelaar', pinnen: [{ naam: 'a', soort: 'klem' }, { naam: 'b', soort: 'klem' }] },
  ldr: { naam: 'Lichtsensor (LDR)', pinnen: [{ naam: 'a', soort: 'klem' }, { naam: 'b', soort: 'klem' }] },
  thermistor: { naam: 'Thermistor', pinnen: [{ naam: 'a', soort: 'klem' }, { naam: 'b', soort: 'klem' }] },
  potmeter: { naam: 'Potmeter', pinnen: [{ naam: 'a', soort: 'klem' }, { naam: 'w', soort: 'klem' }, { naam: 'b', soort: 'klem' }] },
  dht11: {
    naam: 'DHT11',
    pinnen: [{ naam: 'VCC', soort: 'voeding' }, { naam: 'DATA', soort: 'uit' }, { naam: 'NC', soort: 'klem' }, { naam: 'GND', soort: 'gnd' }],
    ohm: 3300,
  },
  ir: {
    naam: 'IR-ontvanger',
    pinnen: [{ naam: 'OUT', soort: 'uit' }, { naam: 'GND', soort: 'gnd' }, { naam: 'VCC', soort: 'voeding' }],
    ohm: 3300,
  },
}

/** De pinnen van een sensor of module, met hun rol. */
export function pinRollen(o: Onderdeel): ModulePinDef[] {
  if (o.type === 'sensor') return SENSOREN[o.model].pinnen
  if (o.type === 'module') return MODULES[o.model].pinnen
  return []
}

// ── Regelaars ────────────────────────────────────────────────────────────────

/** Een schuifje of schakelaar waarmee je een sensor bedient. */
export interface Regelaar {
  /** Achter de id: `kantel1.rechtop`. */
  sleutel: string
  label: string
  soort: 'schakelaar' | 'schuif' | 'toetsen'
  min: number
  max: number
  stap: number
  standaard: number
  eenheid?: string
  /** Schakelaar: tekst bij 1 en bij 0. */
  standen?: [string, string]
  /** Toetsen: de namen, waarde = index (−1: nog niets ingedrukt). */
  toetsen?: string[]
  /** Toetsen in een vast rooster: indexen in `toetsen`, rij voor rij. Weglaten: gewoon op volgorde. */
  rooster?: { kolommen: number; volgorde: number[] }
}

const schakelaar = (sleutel: string, label: string, standaard: number, standen: [string, string]): Regelaar =>
  ({ sleutel, label, soort: 'schakelaar', min: 0, max: 1, stap: 1, standaard, standen })
const schuif = (sleutel: string, label: string, min: number, max: number, standaard: number, eenheid: string, stap = 1): Regelaar =>
  ({ sleutel, label, soort: 'schuif', min, max, stap, standaard, eenheid })

/** De toetsen van de afstandsbediening uit de kit, in de volgorde van de code. */
export const IR_TOETSEN = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '+', '-', 'EQ', 'U/SD', 'CYCLE', 'PLAY/PAUSE', 'FORWARD', 'BACKWARD', 'POWER', 'MUTE', 'MODE']

/** Zoals de toetsen op de echte afstandsbediening zitten: 3 per rij, van POWER tot en met 9. */
const IR_ROOSTER = {
  kolommen: 3,
  volgorde: ['POWER', 'MODE', 'MUTE', 'PLAY/PAUSE', 'BACKWARD', 'FORWARD', 'EQ', '-', '+', '0', 'CYCLE', 'U/SD', '1', '2', '3', '4', '5', '6', '7', '8', '9']
    .map((naam) => IR_TOETSEN.indexOf(naam)),
}

const REGELAARS: Record<SensorModel | ModuleModel, Regelaar[]> = {
  kantel: [schakelaar('rechtop', 'Kantelschakelaar', 1, ['rechtop', 'gekanteld'])],
  ldr: [schuif('licht', 'Licht', 0, 100, 50, '%')],
  thermistor: [schuif('temp', 'Temperatuur', -10, 50, 20, '°C')],
  potmeter: [schuif('stand', 'Draaiknop', 0, 100, 50, '%')],
  dht11: [schuif('temp', 'Temperatuur', 0, 50, 21, '°C'), schuif('vocht', 'Luchtvochtigheid', 20, 90, 55, '%')],
  ir: [{ sleutel: 'toets', label: 'Afstandsbediening', soort: 'toetsen', min: -1, max: IR_TOETSEN.length - 1, stap: 1, standaard: -1, toetsen: IR_TOETSEN, rooster: IR_ROOSTER }],
  obstakel: [schakelaar('obstakel', 'Voor de sensor', 0, ['iets', 'niets'])],
  lijn: [schakelaar('zwart', 'Onder de sensor', 0, ['zwart', 'wit'])],
  pir: [schakelaar('beweging', 'Voor de sensor', 0, ['beweging', 'stil'])],
  grond: [schuif('vocht', 'Vocht in de aarde', 0, 100, 30, '%')],
  joystick: [schuif('x', 'Hendel links–rechts', 0, 100, 50, '%'), schuif('y', 'Hendel onder–boven', 0, 100, 50, '%'), schakelaar('knop', 'Hendel', 0, ['ingedrukt', 'los'])],
  ultrasoon: [schuif('afstand', 'Afstand tot iets', 2, 200, 30, 'cm')],
  fruit: [{ sleutel: 'toets', label: 'Raak een stuk fruit aan', soort: 'toetsen', min: -1, max: FRUIT_NOTEN.length - 1, stap: 1, standaard: -1, toetsen: FRUIT_NOTEN }],
  lcd1602: [], ws2812: [], motor: [], pomp: [], servo: [],
}

export function regelaarsVan(o: Onderdeel): Regelaar[] {
  return o.type === 'sensor' || o.type === 'module' ? REGELAARS[o.model] : []
}

/** De waarde van een regelaar in deze toestand, of zijn beginstand. */
export function sensorWaarde(sensoren: Map<string, number>, o: Onderdeel, sleutel: string): number {
  const r = regelaarsVan(o).find((r) => r.sleutel === sleutel)
  return sensoren.get(`${o.id}.${sleutel}`) ?? r?.standaard ?? 0
}

// ── Elektrisch ───────────────────────────────────────────────────────────────

/** LDR: ± 200 kΩ in het donker, ± 20 kΩ bij gewoon kamerlicht, ± 2 kΩ in fel licht. */
export function ldrOhm(licht: number): number {
  return 200_000 * 10 ** (-2 * (licht / 100))
}

/** NTC-thermistor van 10 kΩ bij 25 °C, B = 3950 (zoals in de code van de les). */
export function thermistorOhm(celsius: number): number {
  const T = celsius + 273.15
  return 10_000 * Math.exp(3950 * (1 / T - 1 / 298.15))
}

/** Potmeter van 10 kΩ: van `a` naar de loper en van de loper naar `b`, bij een stand van 0–100 %. */
export function potmeterOhm(stand: number): [number, number] {
  const deel = Math.min(0.9999, Math.max(0.0001, stand / 100))
  return [10_000 * deel, 10_000 * (1 - deel)]
}

/**
 * De spanning die een uitgang van een sensor of module afgeeft, bij 3,3 V voeding. Voor `uit`-pinnen
 * 0 of 3,3; voor `analoog` iets daartussen.
 */
export function uitgangSpanning(o: Onderdeel, pin: string, sensoren: Map<string, number>): number {
  const w = (s: string) => sensorWaarde(sensoren, o, s)
  const hoog = (ja: boolean) => (ja ? 3.3 : 0)
  if (o.type === 'module') {
    switch (o.model) {
      case 'obstakel': return hoog(!w('obstakel'))
      case 'lijn': return hoog(!!w('zwart'))
      case 'pir': return hoog(!!w('beweging'))
      // Droog ± 2,6 V, kletsnat ± 1,2 V.
      case 'grond': return 2.6 - 1.4 * (w('vocht') / 100)
      case 'joystick': return pin === 'SW' ? hoog(!w('knop')) : 3.3 * (w(pin === 'VRX' ? 'x' : 'y') / 100)
      default: return 0
    }
  }
  // DHT11 en IR-ontvanger: de data-lijn rust hoog; de bits zelf tekenen we niet.
  return 3.3
}

/** Heeft deze les iets waar je aan kunt draaien of schuiven? */
export function heeftSensoren(les: { onderdelen: Onderdeel[] }) {
  return les.onderdelen.some((o) => regelaarsVan(o).length > 0)
}
