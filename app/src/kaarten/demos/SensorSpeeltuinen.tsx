/** Speeltuinen: knoppen en sensoren. */
import { useEffect, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { ldrOhm, thermistorOhm } from '../../hardware/sensoren'
import { t } from '../../taal'
import { Knop } from '../../ui/Knop'
import { AanUit, Houd, Keuze, Kring, Label, Meter, Onderdeel, Pin, Rij, Schuif, Speeltuin, adc, getal, golf, ohmTekst, plekIn } from './bouwstenen'

// ── Drukknop ─────────────────────────────────────────────────────────────────

export function KnopSpeeltuin() {
  const s = t.speeltuin.knop
  const [druk, setDruk] = useState(false)
  const [weerstand, setWeerstand] = useState(true)
  const [ruis, setRuis] = useState(0)
  const zweeft = !druk && !weerstand
  useEffect(() => {
    if (!zweeft) return
    const klok = setInterval(() => setRuis(Math.random() < 0.5 ? 0 : 1), 260)
    return () => clearInterval(klok)
  }, [zweeft])
  const bit = druk ? 1 : zweeft ? ruis : 0
  return (
    <Speeltuin label={s.label} meting={String(bit)} toon={zweeft ? 'dicht' : druk ? 'aan' : 'onder'} tekst={druk ? s.in : zweeft ? s.zweeft : s.los}
      bediening={<Rij>
        <Houd aan={druk} zet={setDruk}>{s.houd}</Houd>
        <AanUit naam={s.weerstand} aan={weerstand} zet={setWeerstand} woorden={[s.met, s.zonder]} />
      </Rij>}>
      <Pin x={20} y={36} naam="3V3" waarde="3,3 V" aan />
      <path d="M92,60 H180 M256,60 H430" className="kring-draad" />
      <circle cx="180" cy="60" r="5" fill="var(--tekst)" /><circle cx="256" cy="60" r="5" fill="var(--tekst)" />
      <line x1="180" y1="60" x2="256" y2="60" stroke="var(--tekst)" strokeWidth="5" strokeLinecap="round" style={{ transform: `rotate(${druk ? 0 : -24}deg)`, transformOrigin: '180px 60px', transition: 'transform 0.12s' }} />
      {druk && <Kring pad="M92,60 H430" mA={4} />}
      <Pin x={430} y={36} naam="IO14" waarde={`${s.leest} ${bit}`} b={90} aan={bit === 1} />
      {weerstand && <>
        <Kring pad="M340,60 V170 H112" mA={druk ? 4 : 0} />
        <rect x="292" y="92" width="96" height="40" rx="10" className="kring-blok" /><text x="340" y="117" className="kring-blok-tekst">10 kΩ</text>
      </>}
      <circle cx="340" cy="60" r="4" fill="var(--tekst-3)" />
      <Pin x={40} y={146} naam="GND" waarde="0 V" />
    </Speeltuin>
  )
}

// ── Kantelschakelaar ─────────────────────────────────────────────────────────

export function KantelSpeeltuin() {
  const s = t.speeltuin.kantel
  const [hoek, setHoek] = useState(0)
  const dicht = hoek < 45
  // Waar het balletje ligt, gezien vanuit het busje: op de contacten, tegen de wand, of aan het andere eind.
  const [bx, by] = dicht ? [0, 34] : hoek <= 90 ? [22, 22] : [hoek > 150 ? 0 : 22, -42]
  return (
    <Speeltuin label={s.label} meting={dicht ? '1' : '0'} eenheid={dicht ? s.dicht : s.open} toon={dicht ? 'aan' : 'onder'} tekst={dicht ? s.contact : s.weg}
      bediening={<Schuif label={s.hoek} toont={`${hoek}°`} waarde={hoek} zet={setHoek} min={0} max={180} stap={5} />}>
      <g transform="translate(150,110)">
        <g style={{ transform: `rotate(${hoek}deg)`, transition: 'transform 0.2s' }}>
          <rect x="-42" y="-66" width="84" height="122" rx="14" fill="#c9cdd3" opacity="0.35" stroke="#85888f" strokeWidth="3" />
          <path d="M-12,50 V88 M12,50 V88" stroke="#85888f" strokeWidth="5" strokeLinecap="round" />
          <circle r="18" fill="#9aa0a9" stroke="#5d626a" strokeWidth="2" style={{ transform: `translate(${bx}px,${by}px)`, transition: 'transform 0.35s cubic-bezier(0.5,0,0.9,0.6)' }} />
        </g>
      </g>
      <Kring pad="M380,56 H460 V164 H380" mA={dicht ? 10 : 0} />
      <Pin x={308} y={32} naam="3V3" />
      <Pin x={308} y={140} naam="IO14" waarde={dicht ? '1' : '0'} aan={dicht} />
      <rect x="448" y="92" width="24" height="36" fill="var(--vlak)" />
      <circle cx="460" cy="92" r="4" fill="var(--tekst)" /><circle cx="460" cy="128" r="4" fill="var(--tekst)" />
      <line x1="460" y1="128" x2="460" y2="92" stroke="var(--tekst)" strokeWidth="4" strokeLinecap="round" style={{ transform: `rotate(${dicht ? 0 : 30}deg)`, transformOrigin: '460px 128px', transition: 'transform 0.2s' }} />
    </Speeltuin>
  )
}

// ── Draaiknop ────────────────────────────────────────────────────────────────

export function PotmeterSpeeltuin() {
  const s = t.speeltuin.potmeter
  const [stand, setStand] = useState(30)
  const volt = 3.3 * (stand / 100)
  const y = 182 - stand * 1.44
  return (
    <Speeltuin label={s.label} meting={String(adc(volt))} toon={stand > 0 ? 'aan' : 'onder'} tekst={s.uitleg(ohmTekst(10_000 * (1 - stand / 100)), ohmTekst(10_000 * (stand / 100)))}
      bediening={<Schuif label={s.stand} toont={`${stand}%`} waarde={stand} zet={setStand} min={0} max={100} />}>
      <g transform={`translate(96,110) rotate(${-135 + stand * 2.7})`}>
        <circle r="58" fill="#3a3a40" stroke="#85888f" strokeWidth="3" /><path d="M0,-18 V-50" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      </g>
      <rect x="240" y="38" width="26" height="144" rx="6" className="sp-baan" />
      <rect x="240" y={y} width="26" height={182 - y} rx="6" className="sp-vulling" />
      <Label x={253} y={26}>3,3 V</Label>
      <Label x={253} y={204}>GND</Label>
      <path d={`M270,${y} l14,-8 v16 Z`} fill="var(--tekst)" />
      <path d={`M284,${y} H320 V56 H420`} className="kring-draad" />
      <Label x={326} y={Math.min(176, Math.max(84, y + 4))} links>{s.loper}</Label>
      <Pin x={420} y={32} naam="IO35" waarde={`${getal(volt, 2)} V`} aan={volt > 0} b={100} />
      <Meter x={380} y={140} b={140} deel={stand / 100} naam={s.leest} waarde={String(adc(volt))} />
    </Speeltuin>
  )
}

// ── Joystick ─────────────────────────────────────────────────────────────────

export function JoystickSpeeltuin() {
  const s = t.speeltuin.joystick
  const [x, setX] = useState(50)
  const [y, setY] = useState(50)
  const [druk, setDruk] = useState(false)
  const [sleept, setSleept] = useState(false)
  const zet = (nx: number, ny: number) => {
    const dx = nx - 50, dy = ny - 50
    const k = Math.min(1, 50 / (Math.hypot(dx, dy) || 1))
    setX(Math.round(50 + dx * k)); setY(Math.round(50 + dy * k))
  }
  const beweeg = (e: PointerEvent<SVGElement>) => { const p = plekIn(e); zet(50 + (p.x - 120) * 0.7, 50 - (p.y - 110) * 0.7) }
  const los = () => { setSleept(false); zet(50, 50) }
  const toets = (e: KeyboardEvent) => {
    const stap = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key]
    if (stap) { e.preventDefault(); zet(x + stap[0], y + stap[1]) }
  }
  const getallen = [x, y].map((v) => adc(3.3 * (v / 100)))
  const dx = x - 50, dy = y - 50
  const kant = [Math.abs(dy) > 12 && (dy > 0 ? s.boven : s.onder), Math.abs(dx) > 12 && (dx > 0 ? s.rechts : s.links)].filter(Boolean).join(' ')
  return (
    <Speeltuin label={s.label} meting={getallen.join(', ')} toon={druk || kant ? 'aan' : 'onder'} tekst={druk ? s.ingedrukt : kant ? s.richting(kant) : s.rust}
      bediening={<>
        <Schuif label={s.x} toont={`${x}%`} waarde={x} zet={(v) => zet(v, y)} min={0} max={100} />
        <Schuif label={s.y} toont={`${y}%`} waarde={y} zet={(v) => zet(x, v)} min={0} max={100} />
        <Rij><Houd aan={druk} zet={setDruk}>{s.druk}</Houd><Knop onClick={los}>{s.midden}</Knop></Rij>
      </>}>
      <g className="sp-tik" role="application" aria-label={s.hendel} tabIndex={0} style={{ touchAction: 'none' }} onKeyDown={toets}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setSleept(true); beweeg(e) }}
        onPointerMove={(e) => { if (sleept) beweeg(e) }} onPointerUp={los} onPointerCancel={los}>
        <circle cx="120" cy="110" r="102" className="sp-veld" />
        <path d="M120,18 V202 M28,110 H212" className="sp-as" />
        <circle cx={120 + dx * 1.43} cy={110 - dy * 1.43} r={druk ? 27 : 31} fill="#3a3a40" stroke={druk ? 'var(--stroom)' : '#85888f'} strokeWidth="4" style={{ transition: sleept ? 'none' : 'cx 0.2s, cy 0.2s' }} />
      </g>
      <Meter x={270} y={42} b={240} deel={x / 100} naam="VRX" waarde={String(getallen[0])} />
      <Meter x={270} y={98} b={240} deel={y / 100} naam="VRY" waarde={String(getallen[1])} />
      <Pin x={270} y={146} naam="SW" waarde={druk ? '0' : '1'} aan={druk} />
    </Speeltuin>
  )
}

// ── IR-ontvanger ─────────────────────────────────────────────────────────────

/** Het getal van de cijfertoetsen, zoals in de code van les 5.14. */
const IR_CODES = [0x16, 0x0c, 0x18, 0x5e, 0x08, 0x1c, 0x5a, 0x42, 0x52, 0x4a]

export function IrSpeeltuin() {
  const s = t.speeltuin.ir
  const [toets, setToets] = useState<number | null>(null)
  const [bit, setBit] = useState(8)
  useEffect(() => {
    if (toets === null || bit >= 8) return
    const klok = setTimeout(() => setBit(bit + 1), 260)
    return () => clearTimeout(klok)
  }, [toets, bit])
  const code = toets === null ? 0 : IR_CODES[toets]
  const bits = Array.from({ length: 8 }, (_, i) => (code >> i) & 1)
  // Een 0 is een flits met een korte pauze (1), een 1 een flits met een lange pauze (3).
  const breed = 500 / (8 + bits.reduce((som, b) => som + (b ? 3 : 1), 1))
  const zichtbaar = toets === null ? [] : bits.slice(0, bit)
  let x = 20
  const plekken = zichtbaar.map((b) => { const begin = x; x += (b ? 4 : 2) * breed; return (begin + x) / 2 })
  const stukken = [...zichtbaar.flatMap((b): [boolean, number][] => [[true, breed], [false, (b ? 3 : 1) * breed]]), ...(toets !== null && bit >= 8 ? [[true, breed] as [boolean, number]] : [])]
  const bezig = toets !== null && bit < 8
  const hex = `0x${code.toString(16).toUpperCase().padStart(2, '0')}`
  return (
    <Speeltuin label={s.label} meting={toets === null ? '–' : hex} toon={toets === null ? 'onder' : 'aan'} tekst={toets === null ? s.kies : s.bericht(String(toets), hex)}
      bediening={<Rij>
        <span className="sr-label">{s.toets}</span>
        {IR_CODES.map((_, i) => <button key={i} type="button" className="ringchip sr-patroon" aria-pressed={toets === i} onClick={() => { setToets(i); setBit(0) }}>{i}</button>)}
      </Rij>}>
      <rect x="20" y="20" width="150" height="56" rx="12" fill="#26272c" stroke="#55565c" />
      <circle cx="170" cy="48" r="10" fill={bezig ? '#ff5d8f' : '#55565c'} />
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={40 + i * 24} cy="48" r="7" fill="#85888f" />)}
      {bezig && <path d="M186,40 H410 M186,48 H410 M186,56 H410" className="sp-licht" />}
      <Onderdeel sleutel="ir" x={420} y={6} b={100} />
      <Label x={20} y={114} links>{s.flitsen}</Label>
      <path d="M20,180 H520" className="sp-as" />
      {stukken.length > 0 && <path d={golf(stukken, 20, 180, 46)} className="sp-lijn" />}
      {plekken.map((px, i) => <text key={i} x={px} y="204" className="kring-blok-tekst">{bits[i]}</text>)}
    </Speeltuin>
  )
}

// ── LDR en thermistor: een spanningsdeler ────────────────────────────────────

function Deler({ ohm, naam, leest, children }: { ohm: number; naam: string; leest: string; children: ReactNode }) {
  const volt = (3.3 * ohm) / (10_000 + ohm)
  return (
    <>
      <Kring pad="M92,40 H448" mA={(3300 / (10_000 + ohm)) * 30} />
      <Pin x={20} y={16} naam="3V3" aan />
      <rect x="126" y="16" width="92" height="48" rx="10" className="kring-blok" /><text x="172" y="45" className="kring-blok-tekst">10 kΩ</text>
      <path d="M252,40 V132 H300" className="kring-draad" /><circle cx="252" cy="40" r="4" fill="var(--tekst-3)" />
      <g transform="translate(286,16)">
        <rect width="126" height="48" rx="10" className="kring-blok sp-blok--aan" />
        <text x="63" y="20" className="kring-blok-tekst">{naam}</text><text x="63" y="38" className="kring-blok-waarde">{ohmTekst(ohm)}</text>
      </g>
      <Pin x={448} y={16} naam="GND" />
      <Pin x={300} y={108} naam="IO35" waarde={`${getal(volt, 2)} V`} />
      <Meter x={300} y={190} b={220} deel={volt / 3.3} naam={leest} waarde={String(adc(volt))} />
      {children}
    </>
  )
}

export function LdrSpeeltuin() {
  const s = t.speeltuin.ldr
  const [licht, setLicht] = useState(20)
  const ohm = ldrOhm(licht)
  return (
    <Speeltuin label={s.label} meting={ohmTekst(ohm)} toon={licht > 33 ? 'aan' : 'onder'} tekst={licht < 33 ? s.isDonker : licht < 75 ? s.isMidden : s.isFel}
      bediening={<Schuif label={s.licht} toont={`${licht}%`} waarde={licht} zet={setLicht} min={0} max={100} schaal={[s.donker, s.fel]} />}>
      <Deler ohm={ohm} naam="LDR" leest={s.leest}>
        <Onderdeel sleutel="ldr" x={50} y={88} b={160} />
        <rect x="50" y="88" width="160" height="120" rx="10" fill={licht < 50 ? '#0b0c0f' : '#ffd75e'} opacity={licht < 50 ? 0.7 - licht * 0.014 : (licht - 50) * 0.009} />
      </Deler>
    </Speeltuin>
  )
}

export function ThermistorSpeeltuin() {
  const s = t.speeltuin.thermistor
  const [graden, setGraden] = useState(20)
  const ohm = thermistorOhm(graden)
  const deel = (graden + 10) / 90
  return (
    <Speeltuin label={s.label} meting={ohmTekst(ohm)} toon="aan" tekst={graden === 25 ? s.midden : graden < 10 ? s.koud : graden > 50 ? s.warm : s.gewoon}
      bediening={<Schuif label={s.temperatuur} toont={`${graden} °C`} waarde={graden} zet={setGraden} min={-10} max={80} />}>
      <Deler ohm={ohm} naam="NTC" leest={s.leest}>
        <Onderdeel sleutel="thermistor" x={20} y={100} b={136} />
        <rect x="186" y="84" width="16" height="96" rx="8" className="sp-baan" />
        <rect x="189" y={174 - 84 * deel} width="10" height={84 * deel + 8} rx="5" fill="#e0484c" /><circle cx="194" cy="190" r="14" fill="#e0484c" />
      </Deler>
    </Speeltuin>
  )
}

// ── DHT11 ────────────────────────────────────────────────────────────────────

export function DhtSpeeltuin() {
  const s = t.speeltuin.dht
  const [graden, setGraden] = useState(21)
  const [vocht, setVocht] = useState(45)
  const [storing, setStoring] = useState(false)
  const controle = (vocht + graden) & 255
  // De storing laat één bit in de temperatuur omvallen; het controlegetal weet daar niets van.
  const bytes = [vocht, 0, storing ? graden ^ 8 : graden, 0, controle]
  const som = (bytes[0] + bytes[1] + bytes[2] + bytes[3]) & 255
  const sommetje = `${bytes.slice(0, 4).join(' + ')} = ${som}`
  const goed = som === controle
  return (
    <Speeltuin label={s.label} meting={goed ? s.goed : s.mis} toon={goed ? 'aan' : 'dicht'} tekst={goed ? s.klopt(sommetje) : s.fout(sommetje, controle)}
      bediening={<>
        <Schuif label={s.temperatuur} toont={`${graden} °C`} waarde={graden} zet={setGraden} min={0} max={60} />
        <Schuif label={s.vocht} toont={`${vocht}%`} waarde={vocht} zet={setVocht} min={20} max={90} />
        <AanUit naam={s.storing} aan={storing} zet={setStoring} />
      </>}>
      <Onderdeel sleutel="dht11" x={214} y={4} b={112} />
      {bytes.map((byte, i) => (
        <g key={i} transform={`translate(${10 + i * 105},100)`}>
          <rect width="100" height="100" rx="12" className={`kring-blok${i === 4 ? ' sp-blok--aan' : ''}`} style={storing && i === 2 ? { stroke: 'var(--fout)', strokeWidth: 2 } : undefined} />
          <text x="50" y="24" className="kring-label">{s.bytes[i]}</text>
          <text x="50" y="58" className="kring-blok-tekst" style={{ fontSize: 24 }}>{byte}</text>
          <text x="50" y="84" className="kring-blok-waarde">{byte.toString(2).padStart(8, '0')}</text>
        </g>
      ))}
    </Speeltuin>
  )
}

// ── Bewegingssensor ──────────────────────────────────────────────────────────

const STROOK = 45

export function PirSpeeltuin() {
  const s = t.speeltuin.pir
  const [wie, setWie] = useState<'mens' | 'doos'>('mens')
  const [loopt, setLoopt] = useState(false)
  /** Afstand die is afgelegd; de plek gaat daarmee heen en weer. */
  const [weg, setWeg] = useState(2 * STROOK)
  useEffect(() => {
    if (!loopt) return
    const klok = setInterval(() => setWeg((w) => (w + 3) % 900), 40)
    return () => clearInterval(klok)
  }, [loopt])
  // Wie stilstaat, staat precies op een grens: dan zien beide vakjes evenveel.
  const afgelegd = loopt ? weg : Math.round(weg / STROOK) * STROOK
  const x = 45 + (afgelegd > 450 ? 900 - afgelegd : afgelegd)
  // Hoeveel van het lichaam (één strook breed) in de even stroken zit.
  const binnen = ((x - STROOK / 2) % (2 * STROOK)) / STROOK
  const even = Math.abs(1 - binnen)
  const warm = wie === 'mens' ? [even, 1 - even] : [0, 0]
  const alarm = loopt && wie === 'mens'
  return (
    <Speeltuin label={s.label} meting={alarm ? '1' : '0'} toon={alarm ? 'aan' : 'onder'} tekst={alarm ? s.alarm : wie === 'doos' && loopt ? s.koud : s.stil}
      bediening={<Rij>
        <Keuze naam={s.wie} waarde={wie} zet={setWie} opties={[{ id: 'mens', label: s.mens }, { id: 'doos', label: s.doos }]} />
        <Keuze naam={s.doet} waarde={loopt ? 'loopt' : 'staat'} zet={(v) => setLoopt(v === 'loopt')} opties={[{ id: 'loopt', label: s.loopt }, { id: 'staat', label: s.staat }]} />
      </Rij>}>
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * STROOK} y="4" width={STROOK} height="106" fill={i % 2 ? '#3d8bff' : '#ffa32b'} opacity="0.16" />)}
      <g transform={`translate(${x},0)`}>
        {wie === 'mens'
          ? <g fill="#e0484c"><circle cy="30" r="13" /><rect x="-15" y="46" width="30" height="36" rx="9" /><path d="M-7,78 V106 M7,78 V106" stroke="#e0484c" strokeWidth="9" strokeLinecap="round" style={loopt ? { transform: `skewX(${Math.sin(weg / 9) * 14}deg)`, transformOrigin: '0 78px' } : undefined} /></g>
          : <rect x="-20" y="62" width="40" height="44" rx="4" fill="#a98a5c" stroke="#7a6240" />}
      </g>
      <Onderdeel sleutel="pir" x={20} y={122} b={120} />
      <Label x={290} y={136}>{s.vakjes}</Label>
      {warm.map((w, i) => (
        <g key={i} transform={`translate(${218 + i * 78},146)`}>
          <rect width="66" height="56" rx="10" className="sp-veld" style={{ stroke: i ? '#3d8bff' : '#ffa32b', strokeWidth: 3 }} />
          <rect width="66" height="56" rx="10" fill="#e0484c" opacity={w * 0.85} />
        </g>
      ))}
      <Pin x={430} y={150} naam="OUT" waarde={alarm ? '1' : '0'} aan={alarm} b={90} />
    </Speeltuin>
  )
}

// ── Lijnvolger ───────────────────────────────────────────────────────────────

const PAPIER = { x: 20, b: 350 }
const LIJNEN: [number, number][] = [[90, 34], [200, 56], [312, 20]]

export function LijnSpeeltuin() {
  const s = t.speeltuin.lijn
  const [plek, setPlek] = useState(8)
  const [laag, setLaag] = useState(true)
  const x = PAPIER.x + (plek / 100) * PAPIER.b
  const opZwart = LIJNEN.some(([lx, b]) => x >= lx && x <= lx + b)
  const terug = !laag ? 0.05 : opZwart ? 0.1 : 0.9
  const zwart = terug < 0.4
  const y = laag ? 0 : -76
  return (
    <Speeltuin label={s.label} meting={zwart ? '1' : '0'} toon={zwart ? 'aan' : 'onder'} tekst={!laag ? s.lucht : opZwart ? s.zwart : s.wit}
      bediening={<>
        <Schuif label={s.plek} toont={`${plek}%`} waarde={plek} zet={setPlek} min={0} max={100} />
        <Keuze naam={s.hoogte} waarde={laag ? 'laag' : 'hoog'} zet={(v) => setLaag(v === 'laag')} opties={[{ id: 'laag', label: s.laag }, { id: 'hoog', label: s.hoog }]} />
      </>}>
      <rect x={PAPIER.x} y="178" width={PAPIER.b} height="26" rx="3" fill="#fbfaf7" stroke="#cfccc3" />
      {LIJNEN.map(([lx, b]) => <rect key={lx} x={lx} y="178" width={b} height="26" fill="#17181b" />)}
      <g transform={`translate(${x},${y})`} style={{ transition: 'transform 0.2s' }}>
        <path d={`M-11,140 L0,${178 - y}`} className="sp-licht" />
        {terug > 0.5 && <path d="M0,178 L11,140" className="sp-licht" />}
        <rect x="-32" y="92" width="64" height="34" rx="6" fill="#26272c" stroke="#55565c" />
        <rect x="-19" y="124" width="16" height="17" rx="4" fill="#5b7fd9" /><rect x="3" y="124" width="16" height="17" rx="4" fill="#17181b" stroke="#55565c" />
      </g>
      <Meter x={404} y={50} b={120} deel={terug} naam={s.terug} waarde={`${Math.round(terug * 100)}%`} grens={0.4} />
      <Label x={404 + 48} y={82}>{s.grens}</Label>
      <Pin x={428} y={128} naam="S" waarde={zwart ? '1' : '0'} aan={zwart} />
    </Speeltuin>
  )
}

// ── Bodemvocht ───────────────────────────────────────────────────────────────

export function GrondSpeeltuin() {
  const s = t.speeltuin.grond
  const [vocht, setVocht] = useState(25)
  const volt = 2.6 - 1.4 * (vocht / 100)
  const slap = vocht < 30 ? (30 - vocht) * 1.6 : 0
  return (
    <Speeltuin label={s.label} meting={String(adc(volt))} toon={vocht < 30 || vocht > 85 ? 'dicht' : 'aan'} tekst={vocht < 30 ? s.isDroog : vocht > 85 ? s.isNat : s.isGoed}
      bediening={<Schuif label={s.vocht} toont={`${vocht}%`} waarde={vocht} zet={setVocht} min={0} max={100} schaal={[s.droog, s.nat]} />}>
      <path d="M44,104 H236 L214,210 H66 Z" fill="#c4693c" />
      <path d="M52,112 H228 L222,140 H58 Z" fill={`color-mix(in oklab, #2f1d12 ${vocht}%, #a3764d)`} />
      <path d="M58,140 H222 L210,202 H70 Z" fill={`color-mix(in oklab, #2f1d12 ${vocht}%, #a3764d)`} />
      {/* De plant laat zijn bladeren hangen als de aarde droog is. */}
      <path d="M100,114 V50" stroke="#3f9a4d" strokeWidth="6" strokeLinecap="round" />
      {[-1, 1].map((k) => <ellipse key={k} cx={100 + k * 26} cy="58" rx="26" ry="11" fill="#4fb85f" style={{ transform: `rotate(${k * (slap - 20)}deg)`, transformOrigin: '100px 62px', transition: 'transform 0.3s' }} />)}
      <path d="M172,40 H204 V166 L188,186 L172,166 Z" fill="#26272c" stroke="#55565c" /><path d="M172,106 H204" stroke="#fff" strokeWidth="2" />
      <path d="M188,40 V24 H330 V46" className="kring-draad" />
      <Pin x={290} y={46} naam="IO35" waarde={`${getal(volt, 2)} V`} b={84} />
      <Meter x={290} y={150} b={224} deel={adc(volt) / 4095} naam={s.leest} waarde={String(adc(volt))} />
    </Speeltuin>
  )
}

// ── Obstakelsensor ───────────────────────────────────────────────────────────

export function ObstakelSpeeltuin() {
  const s = t.speeltuin.obstakel
  const [afstand, setAfstand] = useState(30)
  const [bereik, setBereik] = useState(15)
  const [kleur, setKleur] = useState<'wit' | 'zwart'>('wit')
  // Zwart kaatst zo weinig licht terug dat de sensor het pas veel dichterbij ziet.
  const ziet = afstand <= bereik * (kleur === 'wit' ? 1 : 0.35)
  const x = 150 + afstand * 7
  return (
    <Speeltuin label={s.label} meting={ziet ? '0' : '1'} toon={ziet ? 'aan' : 'onder'} tekst={ziet ? s.ziet : kleur === 'zwart' && afstand <= bereik ? s.zwartVrij : s.vrij}
      bediening={<>
        <Schuif label={s.afstand} toont={`${afstand} cm`} waarde={afstand} zet={setAfstand} min={2} max={40} />
        <Schuif label={s.gevoelig} toont={`${bereik} cm`} waarde={bereik} zet={setBereik} min={2} max={30} />
        <Keuze naam={s.kleur} waarde={kleur} zet={setKleur} opties={[{ id: 'wit', label: s.wit }, { id: 'zwart', label: s.zwart }]} />
      </>}>
      <rect x="20" y="66" width="104" height="76" rx="8" fill="#2f6fd9" />
      <circle cx="46" cy="104" r="7" fill={ziet ? '#35e07a' : '#1d3f78'} />
      <rect x="120" y="76" width="30" height="18" rx="9" fill="#dfe9f7" stroke="#85888f" /><rect x="120" y="114" width="30" height="18" rx="9" fill="#17181b" stroke="#55565c" />
      <path d={`M154,85 H${x - 2}`} className="sp-licht" />
      {ziet && <path d={`M${x - 2},123 H154`} className="sp-licht" />}
      <path d={`M${150 + bereik * 7},40 V166`} stroke="var(--tekst-3)" strokeWidth="1.5" strokeDasharray="4 5" />
      <Label x={150 + bereik * 7} y={32}>{bereik} cm</Label>
      <rect x={x} y="52" width="46" height="104" rx="6" fill={kleur === 'wit' ? '#fbfaf7' : '#17181b'} stroke="#85888f" strokeWidth="2" />
      <path d={`M150,178 v10 H${x} v-10`} className="sp-as" fill="none" />
      <Label x={(150 + x) / 2} y={206}>{afstand} cm</Label>
    </Speeltuin>
  )
}

// ── Ultrasoon ────────────────────────────────────────────────────────────────

/** Microseconden per centimeter, heen en terug. */
const US_PER_CM = 58

export function UltrasoonSpeeltuin() {
  const s = t.speeltuin.ultrasoon
  const [cm, setCm] = useState(100)
  /** Hoe ver de piep is: 0 tot 1 is heen, 1 tot 2 is terug. null = nog niet geroepen. */
  const [reis, setReis] = useState<number | null>(null)
  const onderweg = reis !== null && reis < 2
  useEffect(() => {
    if (!onderweg) return
    // Op ware verhouding: naar een muur die twee keer zo ver staat, duurt het twee keer zo lang.
    const klok = setInterval(() => setReis((r) => Math.min(2, (r ?? 2) + 3 / cm + 0.002)), 30)
    return () => clearInterval(klok)
  }, [onderweg, cm])
  const muur = 130 + cm * 0.95
  const heen = reis === null || reis <= 1
  const plek = reis === null ? 0 : heen ? reis : 2 - reis
  const x = 122 + plek * (muur - 130)
  const us = Math.round((reis ?? 0) * (cm * US_PER_CM) / 2)
  return (
    <Speeltuin label={s.label} meting={t.duizend(us)} eenheid="µs" toon={reis === null ? 'onder' : 'aan'} tekst={reis === null ? s.klaar : onderweg ? s.onderweg : s.uitkomst(t.duizend(us), String(cm))}
      bediening={<>
        <Schuif label={s.afstand} toont={`${cm} cm`} waarde={cm} zet={(v) => { setCm(v); setReis(null) }} min={2} max={400} />
        <Rij><Knop soort="hoofd" disabled={onderweg} onClick={() => setReis(0)}>{s.roep}</Knop></Rij>
      </>}>
      <rect x="20" y="20" width="62" height="130" rx="8" fill="#2f6fd9" />
      {[54, 116].map((cy, i) => <g key={cy}><rect x="72" y={cy - 24} width="42" height="48" rx="6" fill="#b9bec6" stroke="#85888f" /><text x="50" y={cy + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">{'TR'[i]}</text></g>)}
      <rect x={muur} y="10" width="22" height="150" fill="#b5654a" stroke="#8a4a35" />
      {onderweg && [0, 1, 2].map((i) => {
        const gx = x + (heen ? -i : i) * 8
        return gx > 116 && gx < muur && <path key={i} d={heen ? `M${gx},62 q12,23 0,46` : `M${gx},62 q-12,23 0,46`} fill="none" stroke="var(--stroom)" strokeWidth="3" strokeLinecap="round" opacity={1 - i * 0.28} />
      })}
      <text x="20" y="196" className="kring-blok-tekst" style={{ textAnchor: 'start' }}>Echo</text>
      <path d={golf([[false, 20], [true, Math.max(2, ((reis ?? 0) / 2) * cm * 0.95)], [false, 20]], 90, 206, reis === null ? 0 : 26)} className={`sp-lijn${reis === null ? ' sp-lijn--rust' : ''}`} />
    </Speeltuin>
  )
}
