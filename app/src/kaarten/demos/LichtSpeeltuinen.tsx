/** Speeltuinen: RGB-LED, 7-segmentdisplay, LCD en ledstrip. */
import { useEffect, useState } from 'react'
import { SEGMENTEN } from '../../hardware/cijfer'
import { t } from '../../taal'
import { Knop } from '../../ui/Knop'
import { Keuze, Label, Rij, Schuif, Speeltuin } from './bouwstenen'

// ── RGB-LED ──────────────────────────────────────────────────────────────────

function kleurTekst(r: number, g: number, b: number): string {
  const s = t.speeltuin.rgb
  const aan = [r, g, b].filter((v) => v > 12)
  if (!aan.length) return s.uit
  if (aan.length === 1) return s.een
  if (Math.max(r, g, b) - Math.min(r, g, b) < 30) return s.wit
  const gelijk = Math.max(...aan) - Math.min(...aan) < 40
  if (aan.length === 2 && gelijk) return b <= 12 ? s.geel : g <= 12 ? s.paars : s.cyaan
  return s.mengsel
}

export function RgbSpeeltuin() {
  const s = t.speeltuin.rgb
  const [kleur, setKleur] = useState({ r: 255, g: 120, b: 0 })
  const { r, g, b } = kleur
  const cirkels = [[240, 78, `rgb(${r} 0 0)`], [300, 78, `rgb(0 ${g} 0)`], [270, 128, `rgb(0 0 ${b})`]] as const
  return (
    <Speeltuin label={s.label} meting={`${r}, ${g}, ${b}`} toon={r + g + b > 36 ? 'aan' : 'onder'} tekst={kleurTekst(r, g, b)}
      bediening={(['r', 'g', 'b'] as const).map((k) => <Schuif key={k} label={s.kleuren[k]} toont={String(kleur[k])} waarde={kleur[k]} zet={(v) => setKleur({ ...kleur, [k]: v })} min={0} max={255} />)}>
      <rect x="130" y="6" width="280" height="208" rx="14" fill="#0b0c0f" />
      {/* Licht tel je op: waar de cirkels elkaar raken, mengen ze. */}
      <g style={{ isolation: 'isolate' }}>{cirkels.map(([cx, cy, vul]) => <circle key={cx} cx={cx} cy={cy} r="58" fill={vul} style={{ mixBlendMode: 'screen' }} />)}</g>
      <rect x="430" y="60" width="96" height="96" rx="14" fill={`rgb(${r} ${g} ${b})`} stroke="var(--rand)" />
    </Speeltuin>
  )
}

// ── 7-segment ────────────────────────────────────────────────────────────────

const CIJFERS = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f]
const LETTERS: Record<number, string> = { 0x77: 'A', 0x7c: 'b', 0x39: 'C', 0x5e: 'd', 0x79: 'E', 0x71: 'F', 0x76: 'H', 0x38: 'L', 0x73: 'P', 0x3e: 'U' }
const VORM: Record<(typeof SEGMENTEN)[number], string> = {
  a: 'M108,30 H172', b: 'M180,38 V98', c: 'M180,114 V174', d: 'M108,182 H172', e: 'M100,114 V174', f: 'M100,38 V98', g: 'M108,106 H172', dp: 'M204,183 h0.1',
}

export function SegmentSpeeltuin() {
  const s = t.speeltuin.segment
  const [byte, setByte] = useState(0x06)
  const wissel = (i: number) => setByte((v) => v ^ (1 << i))
  const zonderPunt = byte & 0x7f
  const cijfer = CIJFERS.indexOf(zonderPunt)
  const tekst = byte === 0 ? s.uit : cijfer >= 0 ? s.cijfer(String(cijfer)) : LETTERS[zonderPunt] ? s.letter(LETTERS[zonderPunt]) : s.eigen
  return (
    <Speeltuin label={s.label} meting={`0x${byte.toString(16).toUpperCase().padStart(2, '0')}`} toon={byte ? 'aan' : 'onder'} tekst={tekst}
      bediening={<Rij>
        <span className="sr-label">{s.voorbeeld}</span>
        {CIJFERS.map((c, i) => <button key={c} type="button" className="ringchip sr-patroon" onClick={() => setByte(c)}>{i}</button>)}
        <Knop icoon="opnieuw" onClick={() => setByte(0)}>{s.leeg}</Knop>
      </Rij>}>
      <rect x="66" y="4" width="160" height="212" rx="12" fill="#26272c" />
      {SEGMENTEN.map((naam, i) => {
        const aan = Boolean(byte & (1 << i))
        return (
          <g key={naam} className="sp-tik" role="switch" aria-checked={aan} aria-label={s.streepje(naam)} tabIndex={0} onClick={() => wissel(i)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wissel(i) } }}>
            <path d={VORM[naam]} stroke="transparent" strokeWidth="26" strokeLinecap="round" />
            <path d={VORM[naam]} stroke={aan ? '#ff4d4d' : '#4a3236'} strokeWidth="13" strokeLinecap="round" style={aan ? { filter: 'drop-shadow(0 0 5px #ff4d4d)' } : undefined} />
          </g>
        )
      })}
      {[...SEGMENTEN].reverse().map((naam, k) => {
        const aan = Boolean(byte & (1 << (7 - k)))
        return (
          <g key={naam} transform={`translate(${262 + k * 33},80)`}>
            <text x="14" y="-8" className="kring-label">{naam}</text>
            <rect width="28" height="40" rx="7" className={`kring-blok${aan ? ' sp-blok--aan' : ''}`} />
            <text x="14" y="26" className="kring-blok-tekst">{aan ? 1 : 0}</text>
          </g>
        )
      })}
    </Speeltuin>
  )
}

// ── LCD ──────────────────────────────────────────────────────────────────────

export function LcdSpeeltuin() {
  const s = t.speeltuin.lcd
  const [tekst, setTekst] = useState(s.begin)
  const [contrast, setContrast] = useState(55)
  const tekens = [...tekst]
  // Onder de 30 zie je de letters niet, boven de 75 zie je ook de lege vakjes.
  const letter = Math.max(0, Math.min(1, (contrast - 15) / 35))
  const vak = Math.max(0, (contrast - 70) / 30) * 0.6
  const status = contrast < 30 ? s.laag : contrast > 78 ? s.hoog : tekens.length > 32 ? s.vol : s.past
  return (
    <Speeltuin label={s.label} meting={`${Math.min(32, tekens.length)}/32`} eenheid={s.tekens} toon={contrast < 30 || contrast > 78 || tekens.length > 32 ? 'dicht' : 'aan'} tekst={status}
      bediening={<>
        <label className="schuif"><span className="schuif-kop"><span>{s.tekst}</span></span><input className="sp-invoer" type="text" value={tekst} maxLength={40} onChange={(e) => setTekst(e.target.value)} /></label>
        <Schuif label={s.contrast} toont={`${contrast}%`} waarde={contrast} zet={setContrast} min={0} max={100} schaal={[s.licht, s.donker]} />
      </>}>
      <rect x="14" y="12" width="512" height="196" rx="10" fill="#1f7a4d" />
      <rect x="36" y="34" width="468" height="152" rx="8" fill="#26272c" />
      <rect x="50" y="48" width="440" height="124" rx="4" fill="#2f6fe0" />
      {Array.from({ length: 32 }, (_, i) => {
        const x = 60 + (i % 16) * 26.4
        const y = 60 + Math.floor(i / 16) * 54
        return (
          <g key={i}>
            <rect x={x} y={y} width="23" height="44" fill="#fff" fillOpacity={0.06 + vak} />
            <text x={x + 11.5} y={y + 29} className="sp-lcd" opacity={letter}>{tekens[i] ?? ''}</text>
          </g>
        )
      })}
    </Speeltuin>
  )
}

// ── Ledstrip ─────────────────────────────────────────────────────────────────

const VERF = ['#ff4d4d', '#ffa32b', '#2fc46b', '#3d8bff', '#b45cff', '#17181b']
const UIT = VERF.length - 1
const ACHT = Array.from({ length: 8 }, (_, i) => i)

export function StripSpeeltuin() {
  const s = t.speeltuin.strip
  const [verf, setVerf] = useState(0)
  const [lijst, setLijst] = useState<number[]>([0, 1, 2, 3, UIT, UIT, UIT, UIT])
  const [strip, setStrip] = useState<number[]>(ACHT.map(() => UIT))
  /** Bij welke LED het bericht nu is; null = niet onderweg. */
  const [bij, setBij] = useState<number | null>(null)
  useEffect(() => {
    if (bij === null) return
    const klok = setTimeout(() => {
      if (bij < 7) setBij(bij + 1)
      // Pas na het laatste bit nemen alle LEDs tegelijk hun kleur aan.
      else { setStrip(lijst); setBij(null) }
    }, 320)
    return () => clearTimeout(klok)
  }, [bij, lijst])
  const gelijk = lijst.every((k, i) => k === strip[i])
  return (
    <Speeltuin label={s.label} meting={String(bij === null ? 192 : (8 - bij) * 24)} eenheid={s.bits} toon={gelijk && bij === null ? 'aan' : 'onder'}
      tekst={bij !== null ? s.bezig(bij + 1) : gelijk ? s.gelijk : s.anders}
      bediening={<Rij>
        <Keuze naam={s.kleur} waarde={String(verf)} zet={(v) => setVerf(Number(v))} opties={s.kleuren.map((label, i) => ({ id: String(i), label }))} />
        <Knop soort="hoofd" disabled={bij !== null || gelijk} onClick={() => setBij(0)}>{s.versturen}</Knop>
        <Knop disabled={bij !== null} onClick={() => setLijst(ACHT.map(() => UIT))}>{s.wissen}</Knop>
      </Rij>}>
      <Label x={20} y={20} links>{s.geheugen}</Label>
      {ACHT.map((i) => {
        const zet = () => { if (bij === null) setLijst((l) => l.map((k, j) => (j === i ? verf : k))) }
        return (
          <g key={i} className="sp-tik" role="button" tabIndex={0} aria-label={s.led(i, s.kleuren[lijst[i]])} onClick={zet}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zet() } }}>
            <rect x={20 + i * 63} y="32" width="54" height="44" rx="9" fill={VERF[lijst[i]]} stroke={bij !== null && i >= bij ? 'var(--stroom)' : 'var(--rand)'} strokeWidth="2" />
            <text x={47 + i * 63} y="59" textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff" fontFamily="'JetBrains Mono', monospace">{i}</text>
          </g>
        )
      })}
      <Label x={20} y={122} links>{s.strip}</Label>
      <rect x="10" y="134" width="520" height="72" rx="8" fill="#f6f6f4" stroke="#cfccc3" />
      {ACHT.map((i) => (
        <g key={i}>
          <rect x={26 + i * 63} y="149" width="42" height="42" rx="6" fill="#fff" stroke={bij === i ? '#ffb020' : '#bdbab0'} strokeWidth={bij === i ? 4 : 1.5} />
          <circle cx={47 + i * 63} cy="170" r="15" fill={strip[i] === UIT ? '#dcdad3' : VERF[strip[i]]} style={strip[i] === UIT ? undefined : { filter: `drop-shadow(0 0 8px ${VERF[strip[i]]})` }} />
        </g>
      ))}
    </Speeltuin>
  )
}
