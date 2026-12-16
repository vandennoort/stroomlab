/** Speeltuinen: zoemer, speaker, motor, servo en waterpomp. */
import { useEffect, useState } from 'react'
import { zoemer } from '../../bouwtafel/geluid'
import { t } from '../../taal'
import { Knop } from '../../ui/Knop'
import { AanUit, Keuze, Label, Meter, Onderdeel, Rij, Schuif, Speeltuin, getal, golf } from './bouwstenen'

// ── Zoemer ───────────────────────────────────────────────────────────────────

/** De vaste toon van de actieve zoemer, in hertz. */
const EIGEN_TOON = 2300

export function ZoemerSpeeltuin() {
  const s = t.speeltuin.zoemer
  const [soort, setSoort] = useState<'passief' | 'actief'>('passief')
  const [freq, setFreq] = useState(440)
  const [speelt, setSpeelt] = useState(false)
  const klinkt = soort === 'actief' ? EIGEN_TOON : freq
  useEffect(() => { zoemer(speelt ? klinkt : null) }, [speelt, klinkt])
  useEffect(() => () => zoemer(null), [])
  // In de tekening past 10 milliseconde; daarboven is het toch één vlak.
  const n = Math.max(1, Math.round(klinkt / 100))
  const b = 280 / n / 2
  const signaal = soort === 'actief' ? golf([[speelt, 280]], 240, 160, 70) : golf(speelt ? Array.from({ length: n * 2 }, (_, i) => [i % 2 === 0, b]) : [[false, 280]], 240, 160, 70)
  return (
    <Speeltuin label={s.label} meting={speelt ? String(klinkt) : '0'} eenheid="Hz" toon={speelt ? 'aan' : 'onder'} tekst={!speelt ? s.stil : soort === 'actief' ? s.actiefAan : s.passiefAan}
      bediening={<>
        <Schuif label={s.toon} toont={`${freq} Hz`} waarde={freq} zet={setFreq} min={100} max={3000} stap={20} schaal={[s.laag, s.hoog]} />
        <Rij>
          <Keuze naam={s.soort} waarde={soort} zet={setSoort} opties={[{ id: 'passief', label: s.passief }, { id: 'actief', label: s.actief }]} />
          <Knop soort="hoofd" aan={speelt} onClick={() => setSpeelt(!speelt)}>{speelt ? s.stop : s.speel}</Knop>
        </Rij>
      </>}>
      <g className={speelt ? 'sp-trilt' : undefined}><Onderdeel sleutel="buzzer" x={24} y={46} b={176} /></g>
      <Label x={240} y={70} links>{s.signaal}</Label>
      <path d="M240,160 H520" className="sp-as" />
      <path d={signaal} className={`sp-lijn${speelt ? '' : ' sp-lijn--rust'}`} style={{ strokeWidth: Math.min(2.5, b * 0.6 + 0.6) }} />
      <Label x={240} y={184} links>0 ms</Label>
      <Label x={504} y={184}>10 ms</Label>
    </Speeltuin>
  )
}

// ── Speaker ──────────────────────────────────────────────────────────────────

/** Een geluidsgolf van 220 breed, met de toppen afgekapt op `max`. */
function sinus(x: number, y: number, hoogte: number, max = 60): string {
  return Array.from({ length: 111 }, (_, i) => {
    const h = Math.max(-max, Math.min(max, hoogte * Math.sin((i / 110) * Math.PI * 6)))
    return `${i ? 'L' : 'M'}${x + i * 2},${(y - h).toFixed(1)}`
  }).join(' ')
}

export function SpeakerSpeeltuin() {
  const s = t.speeltuin.speaker
  const [signaal, setSignaal] = useState(50)
  const [versterkt, setVersterkt] = useState(false)
  const klein = signaal * 0.1
  const groot = versterkt ? signaal * 0.8 : klein * 0.2
  const vervormd = versterkt && groot > 60
  const uit = Math.min(60, groot)
  const tekst = signaal === 0 ? s.niets : !versterkt ? s.fluister : vervormd ? s.vervormd : s.goed
  return (
    <Speeltuin label={s.label} meting={signaal === 0 ? '0' : versterkt ? `${getal(uit / klein, 0)}×` : '0,2×'} eenheid={s.keer} toon={vervormd ? 'dicht' : versterkt && signaal ? 'aan' : 'onder'} tekst={tekst}
      bediening={<>
        <Schuif label={s.signaal} toont={`${signaal}%`} waarde={signaal} zet={setSignaal} min={0} max={100} />
        <AanUit naam={s.versterker} aan={versterkt} zet={setVersterkt} />
      </>}>
      <Label x={20} y={24} links>{s.in}</Label>
      <path d={sinus(20, 110, klein)} className="sp-lijn sp-lijn--rust" transform="translate(0,0) scale(0.65,1) translate(11,0)" />
      <path d="M190,84 L232,110 L190,136 Z" className={`kring-blok${versterkt ? ' sp-blok--aan' : ''}`} />
      <Label x={250} y={24} links>{s.uit}</Label>
      <path d={sinus(250, 110, groot)} className="sp-lijn" transform="translate(250,0) scale(0.75,1) translate(-250,0)" />
      {/* De speaker van opzij: het vlies gaat heen en weer, en hoe harder hoe verder. */}
      <g transform="translate(452,110)">
        <rect x="-22" y="-26" width="20" height="52" rx="4" fill="#85888f" />
        <path d="M-2,-18 L26,-58 V58 L-2,18 Z" fill="#b9bec6" stroke="#85888f" />
        <g className={uit > 1 ? 'sp-vlies' : undefined} style={{ ['--uitslag' as string]: `${uit / 6}px` }}><path d="M27,-54 Q42,0 27,54 Z" fill="#3a3a40" /></g>
        {uit > 12 && [1, 2, 3].filter((i) => uit > i * 14).map((i) => <path key={i} d={`M${40 + i * 12},${-18 - i * 10} Q${52 + i * 14},0 ${40 + i * 12},${18 + i * 10}`} fill="none" stroke="var(--stroom)" strokeWidth="2.5" opacity={1 - i * 0.2} />)}
      </g>
    </Speeltuin>
  )
}

// ── Motor ────────────────────────────────────────────────────────────────────

export function MotorSpeeltuin() {
  const s = t.speeltuin.motor
  const [volt, setVolt] = useState(0)
  const sterk = Math.abs(volt)
  const draait = sterk >= 0.5
  // 19.000 toeren per minuut bij 3 V, en daaronder naar verhouding.
  const toeren = draait ? Math.round((19_000 * sterk) / 3 / 100) * 100 : 0
  const tekst = volt === 0 ? s.stil : !draait ? s.zwak : volt > 0 ? s.vooruit : s.achteruit
  return (
    <Speeltuin label={s.label} meting={t.duizend(toeren)} eenheid={s.toeren} toon={draait ? 'aan' : 'onder'} tekst={tekst}
      bediening={<Schuif label={s.spanning} toont={`${getal(volt)} V`} waarde={volt} zet={setVolt} min={-3} max={3} stap={0.1} schaal={[s.achter, s.voor]} />}>
      <path d="M40,80 H190 M40,140 H190" strokeWidth="5" fill="none" stroke="#85888f" />
      <path d="M40,80 H190" strokeWidth="5" stroke={volt >= 0 ? '#e0484c' : '#3d6fd9'} />
      <path d="M40,140 H190" strokeWidth="5" stroke={volt >= 0 ? '#3d6fd9' : '#e0484c'} />
      <text x="26" y="86" className="kring-blok-tekst" fontSize="20">{volt === 0 ? '0' : volt > 0 ? '+' : '−'}</text>
      <text x="26" y="146" className="kring-blok-tekst" fontSize="20">{volt === 0 ? '0' : volt > 0 ? '−' : '+'}</text>
      <rect x="190" y="62" width="130" height="96" rx="14" fill="#b9bec6" stroke="#85888f" strokeWidth="2" />
      <rect x="320" y="88" width="14" height="44" rx="3" fill="#85888f" />
      <path d="M334,110 H400" stroke="#85888f" strokeWidth="6" />
      {/* De propeller van voren gezien */}
      <g key={volt > 0 ? 1 : volt < 0 ? -1 : 0} className={draait ? 'sp-draait' : undefined} style={{ animationDuration: `${1.5 / Math.max(0.5, sterk)}s`, animationDirection: volt < 0 ? 'reverse' : 'normal' }}>
        <circle cx="430" cy="110" r="84" fill="transparent" />
        {[0, 120, 240].map((h) => <path key={h} d="M430,110 C402,78 412,34 440,30 C452,54 446,88 430,110 Z" fill="#f2a33c" stroke="#b9741a" transform={`rotate(${h} 430 110)`} />)}
        <circle cx="430" cy="110" r="10" fill="#7a5520" />
      </g>
    </Speeltuin>
  )
}

// ── Servo ────────────────────────────────────────────────────────────────────

export function ServoSpeeltuin() {
  const s = t.speeltuin.servo
  const [hoek, setHoek] = useState(45)
  const puls = 0.5 + (hoek / 180) * 2
  const ms = 10.5
  return (
    <Speeltuin label={s.label} meting={getal(puls, 2)} eenheid="ms" toon="aan" tekst={hoek === 90 ? s.midden : hoek < 90 ? s.kort : s.lang}
      bediening={<Schuif label={s.hoek} toont={`${hoek}°`} waarde={hoek} zet={setHoek} min={0} max={180} stap={5} schaal={['0°', '180°']} />}>
      <path d="M30,150 A100,100 0 0 1 230,150" className="sp-as" fill="none" strokeDasharray="3 6" />
      {[0, 45, 90, 135, 180].map((h) => {
        const r = (h * Math.PI) / 180
        return <Label key={h} x={130 + 114 * Math.cos(r)} y={154 - 114 * Math.sin(r)}>{h}°</Label>
      })}
      <rect x="84" y="118" width="92" height="84" rx="8" fill="#2f6fd9" />
      <g style={{ transform: `rotate(${-hoek}deg)`, transformOrigin: '130px 150px', transition: 'transform 0.35s var(--veer)' }}>
        <path d="M124,141 L214,145 Q222,150 214,155 L124,159 Z" fill="#f4f4f1" stroke="#a9a79e" strokeWidth="1.5" />
      </g>
      <circle cx="130" cy="150" r="8" fill="#85888f" />
      <path d="M286,160 H530" className="sp-as" />
      <path d={golf([[true, puls * ms], [false, (20 - puls) * ms], [true, puls * ms]], 288, 160, 80)} className="sp-lijn" />
      <Label x={288} y={68} links>{s.puls}: {getal(puls, 2)} ms</Label>
      <path d={`M288,176 v8 H${288 + 20 * ms} v-8`} className="sp-as" fill="none" />
      <Label x={288 + 10 * ms} y={202}>{s.ms20}</Label>
    </Speeltuin>
  )
}

// ── Waterpomp ────────────────────────────────────────────────────────────────

/** Onder dit peil (in %) steekt de pomp boven het water uit. */
const PEIL = 30

export function PompSpeeltuin() {
  const s = t.speeltuin.pomp
  const [aan, setAan] = useState(false)
  const [water, setWater] = useState(80)
  const [warmte, setWarmte] = useState(0)
  const onder = water >= PEIL
  const doel = aan ? (onder ? 12 : 100) : 0
  useEffect(() => {
    if (warmte === doel) return
    const klok = setTimeout(() => setWarmte((w) => (w < doel ? Math.min(doel, w + 2) : Math.max(doel, w - 3))), 60)
    return () => clearTimeout(klok)
  }, [warmte, doel])
  const pompt = aan && onder
  const peil = 190 - water * 1.4
  return (
    <Speeltuin label={s.label} meting={pompt ? s.aan : aan ? s.heet : s.uit} toon={aan && !onder ? 'gevaar' : pompt ? 'aan' : 'onder'}
      tekst={aan ? (onder ? s.pompt : s.droog) : onder ? s.rust : s.droogUit}
      bediening={<>
        <Schuif label={s.water} toont={`${water}%`} waarde={water} zet={setWater} min={0} max={100} stap={5} schaal={[s.leeg, s.vol]} />
        <AanUit naam={s.pomp} aan={aan} zet={setAan} />
      </>}>
      <rect x="30" y={peil} width="220" height={190 - peil} className="sp-water" />
      <path d="M30,30 V190 H250 V30" className="sp-buis" />
      {/* De slang: uit de pomp, over de rand, in het bakje ernaast */}
      <path d="M150,158 V18 H310 V122" fill="none" stroke="var(--tekst-3)" strokeWidth="13" opacity="0.35" strokeLinejoin="round" />
      {pompt && <path d="M150,158 V18 H310 V150" fill="none" stroke="#3d8bff" strokeWidth="6" strokeDasharray="10 8" strokeLinejoin="round" className="sp-stroomt" />}
      <path d="M284,130 V190 H340 V130" className="sp-buis" />
      <rect x="286" y={pompt ? 150 : 178} width="52" height={pompt ? 38 : 10} className="sp-water" style={{ transition: 'y 2s, height 2s' }} />
      <rect x="118" y="152" width="64" height="36" rx="8" fill={`color-mix(in oklab, #e0484c ${Math.max(0, warmte - 12)}%, #3a3a40)`} stroke="#85888f" />
      <Meter x={372} y={110} b={146} deel={warmte / 100} naam={s.warmte} waarde={`${warmte}%`} />
    </Speeltuin>
  )
}
