/** Speeltuinen: ESP32, breadboard, condensator, draad, transistor en L293D. */
import { useEffect, useRef, useState } from 'react'
import { HEADER_J3, HEADER_J6, pinSoort, type Esp32Pin } from '../../hardware/esp32'
import { t } from '../../taal'
import { AanUit, Keuze, Kring, Label, Pin, Rij, Schuif, Speeltuin, getal } from './bouwstenen'

const activeer = (f: () => void) => ({
  onClick: f,
  onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f() } },
  role: 'button',
  tabIndex: 0,
})

// ── ESP32 ────────────────────────────────────────────────────────────────────

type Taak = 'sturen' | 'lezen' | 'meten' | 'voelen'
const ADC1 = new Set(['IO32', 'IO33', 'IO34', 'IO35', 'IO36', 'IO39'])
const ADC2 = new Set(['IO0', 'IO2', 'IO4', 'IO12', 'IO13', 'IO14', 'IO15', 'IO25', 'IO26', 'IO27'])
const AANRAAK = new Set(['IO0', 'IO2', 'IO4', 'IO12', 'IO13', 'IO14', 'IO15', 'IO27', 'IO32', 'IO33'])
const OPSTART = new Set(['IO0', 'IO2', 'IO5', 'IO12', 'IO15'])

function kan(pin: Esp32Pin, taak: Taak): boolean {
  const soort = pinSoort(pin)
  if (soort !== 'gpio' && soort !== 'alleen-invoer') return false
  if (taak === 'sturen') return soort === 'gpio'
  if (taak === 'lezen') return true
  if (taak === 'meten') return ADC1.has(pin) || ADC2.has(pin)
  return AANRAAK.has(pin)
}

function oordeel(pin: Esp32Pin, taak: Taak): string {
  const s = t.speeltuin.esp32
  const soort = pinSoort(pin)
  if (soort === 'serieel') return s.serieel
  if (soort === 'gnd' || soort === '3v3' || soort === '5v') return s.voeding
  if (!kan(pin, taak)) return taak === 'sturen' ? s.alleenLezen : s.kanNiet
  if (taak === 'meten' && ADC2.has(pin)) return s.adc2
  if (OPSTART.has(pin)) return s.opstart
  return s.geschikt
}

export function Esp32Speeltuin() {
  const s = t.speeltuin.esp32
  const [taak, setTaak] = useState<Taak>('sturen')
  const [gekozen, setGekozen] = useState<Esp32Pin | null>(null)
  const [plek, setPlek] = useState('')
  const rij = (pinnen: readonly Esp32Pin[], y: number, rand: string) => pinnen.map((pin, i) => {
    const id = `${rand}${i}`
    return (
      <g key={id} transform={`translate(${14 + i * 37},${y})`} className="sp-tik" aria-label={pin} aria-pressed={plek === id} {...activeer(() => { setGekozen(pin); setPlek(id) })}>
        <rect width="33" height="34" rx="7" className={`sp-pin${kan(pin, taak) ? ' sp-pin--kan' : ''}${plek === id ? ' sp-pin--gekozen' : ''}`} />
        <text x="16.5" y="21" className="sp-pintekst">{pin.replace('IO', '')}</text>
      </g>
    )
  })
  return (
    <Speeltuin label={s.label} meting={gekozen ?? '–'} toon={!gekozen ? 'onder' : kan(gekozen, taak) ? 'aan' : 'dicht'} tekst={gekozen ? oordeel(gekozen, taak) : s.kies}
      bediening={<Keuze naam={s.taak} waarde={taak} zet={setTaak} opties={(Object.keys(s.taken) as Taak[]).map((id) => ({ id, label: s.taken[id] }))} />}>
      <rect x="4" y="58" width="532" height="104" rx="12" fill="#1b1d22" />
      <rect x="180" y="76" width="180" height="68" rx="6" fill="#c9cdd3" />
      <text x="270" y="117" textAnchor="middle" fontSize="20" fontWeight="700" fill="#4b4f57">ESP32</text>
      <rect x="4" y="90" width="44" height="40" rx="5" fill="#aeb4bc" />
      {rij(HEADER_J3, 14, 'a')}
      {rij(HEADER_J6, 172, 'b')}
    </Speeltuin>
  )
}

// ── Breadboard ───────────────────────────────────────────────────────────────

const KOLOMMEN = Array.from({ length: 17 }, (_, i) => i + 1)
const GATRIJEN: { rij: string; y: number; groep: string }[] = [
  { rij: '−', y: 18, groep: 'min-boven' }, { rij: '+', y: 36, groep: 'plus-boven' },
  ...['a', 'b', 'c', 'd', 'e'].map((rij, i) => ({ rij, y: 60 + i * 12, groep: 'boven' })),
  ...['f', 'g', 'h', 'i', 'j'].map((rij, i) => ({ rij, y: 124 + i * 12, groep: 'onder' })),
  { rij: '−', y: 190, groep: 'min-onder' }, { rij: '+', y: 207, groep: 'plus-onder' },
]
const strip = (groep: string, kolom: number) => (groep === 'boven' || groep === 'onder' ? `${groep}${kolom}` : groep)

export function BreadboardSpeeltuin() {
  const s = t.speeltuin.breadboard
  const [gat, setGat] = useState<{ rij: string; groep: string; kolom: number } | null>(null)
  const nu = gat && strip(gat.groep, gat.kolom)
  const rail = gat && gat.groep !== 'boven' && gat.groep !== 'onder'
  const tekst = !gat ? s.kies
    : rail ? s.rail(gat.groep.startsWith('plus') ? s.plus : s.min)
    : s.kolom(gat.groep === 'boven' ? 'a–e' : 'f–j', gat.kolom)
  return (
    <Speeltuin label={s.label} tekst={tekst} meting={gat ? `${gat.rij}${rail ? '' : gat.kolom}` : '–'} toon={gat ? 'aan' : 'onder'}>
      <rect x="30" y="2" width="480" height="216" rx="8" fill="#fbfaf7" stroke="#cfccc3" />
      <path d="M44,9 H496 M44,181 H496" stroke="#2f6fd9" strokeWidth="1.5" /><path d="M44,45 H496 M44,215 H496" stroke="#d92d2d" strokeWidth="1.5" />
      <rect x="30" y="112" width="480" height="7" fill="#e3e0d8" />
      {GATRIJEN.map(({ rij, y, groep }) => (
        <g key={groep + rij}>
          <text x="40" y={y + 3.5} textAnchor="middle" fontSize="10" fill="#6b6a64" fontFamily="'JetBrains Mono', monospace">{rij}</text>
          {KOLOMMEN.map((kolom) => {
            const dit = gat?.groep === groep && gat.kolom === kolom && gat.rij === rij
            return (
              <g key={kolom} className="sp-tik" aria-label={s.gat(`${rij}${kolom}`)} {...activeer(() => setGat({ rij, groep, kolom }))}>
                <rect x={50 + (kolom - 1) * 26.5} y={y - 6} width="24" height="12" fill="transparent" />
                <rect x={58 + (kolom - 1) * 26.5} y={y - 4} width="8" height="8" rx="1.5" className={`sp-gaatje${dit ? ' sp-gaatje--gekozen' : nu === strip(groep, kolom) ? ' sp-gaatje--verbonden' : ''}`} />
              </g>
            )
          })}
        </g>
      ))}
    </Speeltuin>
  )
}

// ── Condensator ──────────────────────────────────────────────────────────────

const GRAFIEK = { x: 250, b: 270, onder: 180, h: 140, seconden: 8 }

export function CondensatorSpeeltuin() {
  const s = t.speeltuin.condensator
  const [eraan, setEraan] = useState(false)
  const [maat, setMaat] = useState<'groot' | 'klein'>('groot')
  const [spoor, setSpoor] = useState<number[]>([0])
  const volt = useRef(0)
  // 100 kΩ met 10 µF: τ = 1 s. Met 100 nF is dat 10 ms, voor je oog meteen.
  const tau = maat === 'groot' ? 1 : 0.01
  useEffect(() => {
    const stap = 0.05
    const klok = setInterval(() => {
      const doel = eraan ? 3.3 : 0
      volt.current = doel + (volt.current - doel) * Math.exp(-stap / tau)
      setSpoor((oud) => {
        const rust = Math.abs(doel - volt.current) < 0.004 && oud.length > 1 && oud.every((v) => Math.abs(v - volt.current) < 0.008)
        return rust ? oud : [...oud, volt.current].slice(-GRAFIEK.seconden / stap)
      })
    }, stap * 1000)
    return () => clearInterval(klok)
  }, [eraan, tau])
  const v = spoor[spoor.length - 1]
  const deel = v / 3.3
  const punten = spoor.map((p, i) => `${GRAFIEK.x + (i / (GRAFIEK.seconden / 0.05 - 1)) * GRAFIEK.b},${GRAFIEK.onder - (p / 3.3) * GRAFIEK.h}`).join(' ')
  const tekst = eraan ? (deel > 0.98 ? s.vol : s.laadt) : deel < 0.02 ? s.leeg : s.loopt
  const b = maat === 'groot' ? 130 : 34
  return (
    <Speeltuin label={s.label} meting={getal(v, 1)} eenheid="V" toon={deel > 0.02 ? 'aan' : 'onder'} tekst={tekst}
      bediening={<Rij>
        <AanUit naam={s.voeding} aan={eraan} zet={setEraan} woorden={[s.eraan, s.eraf]} />
        <Keuze naam={s.maat} waarde={maat} zet={setMaat} opties={[{ id: 'groot', label: s.groot }, { id: 'klein', label: s.klein }]} />
      </Rij>}>
      <rect x={110 - b / 2} y={180 - 140 * deel} width={b} height={140 * deel} className="sp-water" style={{ transition: 'none' }} />
      <path d={`M${110 - b / 2},34 V180 H${110 + b / 2} V34`} className="sp-buis" />
      <Label x={110} y={204}>{maat === 'groot' ? '10 µF' : '100 nF'}</Label>
      <path d={`M${GRAFIEK.x},${GRAFIEK.onder - GRAFIEK.h} V${GRAFIEK.onder} H${GRAFIEK.x + GRAFIEK.b}`} className="sp-as" fill="none" />
      <Label x={GRAFIEK.x - 22} y={GRAFIEK.onder - GRAFIEK.h + 4}>3,3 V</Label>
      <Label x={GRAFIEK.x - 22} y={GRAFIEK.onder + 4}>0 V</Label>
      <polyline points={punten} className="sp-lijn" />
    </Speeltuin>
  )
}

// ── Draad ────────────────────────────────────────────────────────────────────

type Plek = 'breadboard' | 'esp32' | 'module'
type DraadSoort = 'mm' | 'mv' | 'vv'
/** In een gaatje past een pinnetje (m), op een pinnetje een gaatje (v). */
const NODIG: Record<Plek, 'm' | 'v'> = { breadboard: 'm', esp32: 'm', module: 'v' }

function Uiteinde({ x, soort, spiegel }: { x: number; soort: 'm' | 'v'; spiegel?: boolean }) {
  return (
    <g transform={`translate(${x},110)${spiegel ? ' scale(-1,1)' : ''}`}>
      <rect x="0" y="-9" width="40" height="18" rx="3" fill="#202125" stroke="#55565c" />
      {soort === 'm' ? <path d="M0,0 H-22" stroke="#c6cad1" strokeWidth="5" strokeLinecap="round" /> : <rect x="0" y="-4" width="14" height="8" fill="#85888f" />}
    </g>
  )
}

export function DraadSpeeltuin() {
  const s = t.speeltuin.draad
  const [van, setVan] = useState<Plek>('breadboard')
  const [naar, setNaar] = useState<Plek>('module')
  const [soort, setSoort] = useState<DraadSoort>('mm')
  const nodig = [NODIG[van], NODIG[naar]].sort().join('')
  const past = nodig === soort
  // Een draad met twee verschillende uiteinden leg je vanzelf goed om.
  const [links, rechts]: ('m' | 'v')[] = soort === 'mv' ? (NODIG[van] === 'v' ? ['v', 'm'] : ['m', 'v']) : [soort[0] as 'm' | 'v', soort[1] as 'm' | 'v']
  const plekken = (Object.keys(s.plekken) as Plek[]).map((id) => ({ id, label: s.plekken[id] }))
  const blok = (x: number, plek: Plek, spiegel: boolean) => (
    <g>
      <rect x={x} y="62" width="104" height="96" rx="10" className="kring-blok" />
      <text x={x + 52} y="84" className="kring-label">{s.plekken[plek].split(' ')[0]}</text>
      {NODIG[plek] === 'm'
        ? <rect x={spiegel ? x : x + 80} y="103" width="24" height="14" rx="2" fill="#3a3a40" stroke="#85888f" />
        : <path d={spiegel ? `M${x},110 h-22` : `M${x + 104},110 h22`} stroke="#c6cad1" strokeWidth="5" strokeLinecap="round" />}
    </g>
  )
  const afstand = past ? 0 : 14
  return (
    <Speeltuin label={s.label} meting={past ? s.ja : s.nee} toon={past ? 'aan' : 'dicht'} tekst={past ? s.past : s.botst}
      bediening={<Rij>
        <Keuze naam={s.links} waarde={van} zet={setVan} opties={plekken} />
        <Keuze naam={s.rechts} waarde={naar} zet={setNaar} opties={plekken} />
        <Keuze naam={s.draad} waarde={soort} zet={setSoort} opties={(Object.keys(s.soorten) as DraadSoort[]).map((id) => ({ id, label: s.soorten[id] }))} />
      </Rij>}>
      {blok(20, van, false)}
      {blok(416, naar, true)}
      <path d={`M${166 + afstand},110 C220,30 320,30 ${374 - afstand},110`} fill="none" stroke={past ? '#2fc46b' : '#e0484c'} strokeWidth="6" strokeLinecap="round" />
      <Uiteinde x={(links === 'm' ? 126 : 124) + afstand + (links !== NODIG[van] && links === 'm' ? 22 : 0)} soort={links} />
      <Uiteinde x={(rechts === 'm' ? 414 : 416) - afstand - (rechts !== NODIG[naar] && rechts === 'm' ? 22 : 0)} soort={rechts} spiegel />
    </Speeltuin>
  )
}

// ── Transistor ───────────────────────────────────────────────────────────────

export function TransistorSpeeltuin() {
  const s = t.speeltuin.transistor
  const [volt, setVolt] = useState(0.4)
  const [soort, setSoort] = useState<'npn' | 'pnp'>('npn')
  // Over de basisweerstand van 1 kΩ: wat er boven de drempel van 0,7 V overblijft, in mA.
  const basis = Math.max(0, soort === 'npn' ? volt - 0.7 : 3.3 - volt - 0.7)
  // ± 100 keer versterking, tot de LED met 220 Ω zelf de grens is.
  const groot = Math.min(5.9, basis * 100)
  const deel = groot / 5.9
  const tekst = soort === 'npn' ? (basis > 0 ? s.openNpn(getal(basis)) : s.dichtNpn) : basis > 0 ? s.openPnp(getal(basis)) : s.dichtPnp
  return (
    <Speeltuin label={s.label} meting={getal(groot)} eenheid="mA" toon={basis > 0 ? 'aan' : 'onder'} tekst={tekst}
      bediening={<>
        <Schuif label={s.basis} toont={`${getal(volt)} V`} waarde={volt} zet={setVolt} min={0} max={3.3} stap={0.1} />
        <Keuze naam={s.soort} waarde={soort} zet={setSoort} opties={[{ id: 'npn', label: 'S8050 (NPN)' }, { id: 'pnp', label: 'S8550 (PNP)' }]} />
      </>}>
      {/* De dikke leiding, met een klep die openklapt */}
      <path d="M20,40 H250 M290,40 H430 M20,100 H430" className="sp-buis" />
      {groot > 0 && [52, 64, 76, 88].map((y) => <line key={y} x1="26" x2="424" y1={y} y2={y} className="slang-stroom" style={{ animationDuration: `${1.4 - deel}s`, opacity: 0.35 + deel * 0.5 }} />)}
      <line x1="270" y1="40" x2="270" y2="100" stroke="var(--tekst)" strokeWidth="9" strokeLinecap="round" style={{ transform: `rotate(${-80 * deel}deg)`, transformOrigin: '270px 40px', transition: 'transform 0.3s var(--veer)' }} />
      <Label x={90} y={26}>{s.groot}</Label>
      {/* Het dunne slangetje van de pin */}
      <Pin x={110} y={150} naam="IO26" waarde={`${getal(volt)} V`} aan={volt > 1.6} />
      <Kring pad="M182,174 H270 V108" mA={basis * 4} />
      <Label x={284} y={178} links>{s.klein}: {getal(basis)} mA</Label>
      {/* De LED aan het eind */}
      <g transform="translate(476,80)">
        {deel > 0 && <circle r={24 + deel * 22} fill="#ff4d4d" opacity={0.15 + deel * 0.35} />}
        <path d="M-16,22 V0 A16,16 0 0 1 16,0 V22 Z" fill="#ff4d4d" opacity={0.3 + deel * 0.7} className="kring-led-kop" />
      </g>
    </Speeltuin>
  )
}

// ── L293D ────────────────────────────────────────────────────────────────────

export function L293dSpeeltuin() {
  const s = t.speeltuin.l293d
  const [a, setA] = useState(true)
  const [b, setB] = useState(false)
  const [en, setEn] = useState(true)
  const richting = !en || a === b ? 0 : a ? 1 : -1
  const pad = richting >= 0 ? 'M330,62 H440 V158 H330' : 'M330,158 H440 V62 H330'
  return (
    <Speeltuin label={s.label} meting={richting === 0 ? s.stil : richting > 0 ? s.vooruit : s.achteruit} toon={richting ? 'aan' : 'onder'}
      tekst={!en ? s.enUit : richting === 0 ? s.gelijk : richting > 0 ? s.rechtsom : s.linksom}
      bediening={<Rij><AanUit naam={s.a} aan={a} zet={setA} /><AanUit naam={s.b} aan={b} zet={setB} /><AanUit naam={s.en} aan={en} zet={setEn} /></Rij>}>
      <Pin x={20} y={38} naam="IO13" waarde={a ? '3,3 V' : '0 V'} aan={a} />
      <Pin x={20} y={134} naam="IO14" waarde={b ? '3,3 V' : '0 V'} aan={b} />
      <path d="M92,62 H190 M92,158 H190" className="kring-draad" />
      <rect x="190" y="28" width="140" height="164" rx="10" fill="#26272c" stroke="#55565c" opacity={en ? 1 : 0.45} />
      <text x="260" y="115" className="chip-opdruk">L293D</text>
      <g fill="#b9bac2" fontSize="12" fontFamily="'JetBrains Mono', monospace"><text x="200" y="66">1A</text><text x="200" y="162">2A</text><text x="304" y="66">1Y</text><text x="304" y="162">2Y</text></g>
      <Kring pad={pad} mA={richting ? 20 : 0} />
      <circle cx="440" cy="110" r="26" fill="#b9bec6" stroke="#85888f" />
      <g key={richting} className={richting ? 'sp-draait' : undefined} style={{ animationDuration: '0.7s', animationDirection: richting < 0 ? 'reverse' : 'normal' }}>
        <circle cx="440" cy="110" r="46" fill="transparent" />
        {[0, 120, 240].map((h) => <ellipse key={h} cx="440" cy="86" rx="9" ry="22" fill="#f2a33c" transform={`rotate(${h} 440 110)`} />)}
        <circle cx="440" cy="110" r="6" fill="#7a5520" />
      </g>
    </Speeltuin>
  )
}

