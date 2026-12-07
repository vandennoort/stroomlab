import { useState } from 'react'
import type { LedKleur } from '../../model/types'
import { DREMPEL, LED_KLEUR_HEX, helderheid, ledStroom, stroomDuur } from '../../model/elektriciteit'

const KLEUREN: LedKleur[] = ['rood', 'geel', 'groen', 'blauw', 'wit']
const MAX_V = 3.3
const OHM = 220

const komma = (n: number, d = 1) => n.toFixed(d).replace('.', ',')

export function LedSpeeltuin() {
  const [spanning, setSpanning] = useState(1.2)
  const [kleur, setKleur] = useState<LedKleur>('rood')
  const [omgekeerd, setOmgekeerd] = useState(false)

  const drempel = DREMPEL[kleur]
  const mA = ledStroom(spanning, kleur, OHM, omgekeerd)
  const licht = helderheid(mA)
  const hex = LED_KLEUR_HEX[kleur]

  const status = omgekeerd
    ? { toon: 'dicht', tekst: 'Verkeerd om: de deur zit op slot. Er loopt geen stroom, en er gaat niets stuk.' }
    : mA === 0
      ? { toon: 'onder', tekst: `Onder de drempel van ${komma(drempel)} V: de stroom komt er niet overheen. De LED blijft donker.` }
      : { toon: 'aan', tekst: `Over de drempel! Er blijft ${komma(spanning - drempel, 2)} V over om stroom door de weerstand te duwen.` }

  // Kring: bron links, weerstand, LED, terug naar GND onderlangs.
  const pad = 'M76,70 H200 M260,70 H344 M376,70 H470 V170 H76'

  return (
    <div className="speeltuin">
      <svg viewBox="0 0 540 220" className="speeltuin-svg" role="img" aria-label="Stroomkring met LED">
        <defs>
          <filter id="led-gloed-st" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="14" /></filter>
        </defs>
        <path d={pad} className="kring-draad" />
        {mA > 0 && <path d={pad} className="kring-stroom" style={{ animationDuration: `${stroomDuur(mA)}s` }} />}

        {/* Bron */}
        <rect x="20" y="44" width="56" height="52" rx="10" className="kring-blok" />
        <text x="48" y="66" className="kring-blok-tekst">IO26</text>
        <text x="48" y="84" className="kring-blok-waarde">{komma(spanning, 2)} V</text>
        <rect x="20" y="146" width="56" height="48" rx="10" className="kring-blok" />
        <text x="48" y="175" className="kring-blok-tekst">GND</text>

        {/* Weerstand */}
        <rect x="200" y="58" width="60" height="24" rx="12" className="kring-weerstand" />
        <text x="230" y="105" className="kring-label">220 Ω</text>

        {/* LED-symbool: driehoek + streep; draait mee als hij omgekeerd is */}
        <g transform={`translate(360,70) ${omgekeerd ? 'rotate(180)' : ''}`} className="kring-led-symbool">
          <path d="M-16,-18 L16,0 L-16,18 Z" fill={mA > 0 ? hex : 'none'} fillOpacity={mA > 0 ? 0.35 + licht * 0.6 : 0} />
          <path d="M16,-18 V18" strokeWidth="3" />
        </g>
        {omgekeerd && (
          <g transform="translate(360,112)" className="kring-slot">
            <rect x="-9" y="-3" width="18" height="14" rx="3" />
            <path d="M-5,-3 V-8 A5,5 0 0 1 5,-8 V-3" fill="none" />
          </g>
        )}

        {/* Echte LED die oplicht */}
        <g transform="translate(360,0)">
          {licht > 0 && <circle cx="0" cy="22" r={28 + licht * 18} fill={hex} opacity={0.25 + licht * 0.5} filter="url(#led-gloed-st)" className="kring-gloed" />}
          <path d="M-13,36 V18 A13,13 0 0 1 13,18 V36 Z" fill={hex} opacity={0.35 + licht * 0.65} className="kring-led-kop" />
        </g>
      </svg>

      <div className="drempelmeter" aria-hidden>
        <div className="drempelmeter-baan">
          <div className={`drempelmeter-vulling${spanning > drempel && !omgekeerd ? ' drempelmeter-vulling--over' : ''}`} style={{ width: `${(spanning / MAX_V) * 100}%` }} />
          <div className="drempelmeter-drempel" style={{ left: `${(drempel / MAX_V) * 100}%` }}>
            <span>drempel {komma(drempel)} V</span>
          </div>
        </div>
      </div>

      <div className="speeltuin-bediening">
        <label className="schuif">
          <span className="schuif-kop"><span>Spanning op de pin</span><strong>{komma(spanning, 2)} V</strong></span>
          <input type="range" min={0} max={MAX_V} step={0.05} value={spanning} onChange={(e) => setSpanning(Number(e.target.value))} />
        </label>
        <div className="keuzes">
          <div className="kleurkeuze" role="radiogroup" aria-label="Kleur LED">
            {KLEUREN.map((k) => (
              <button key={k} role="radio" aria-checked={kleur === k} aria-label={k} className={kleur === k ? 'actief' : ''} style={{ ['--kleur' as string]: LED_KLEUR_HEX[k] }} onClick={() => setKleur(k)} />
            ))}
          </div>
          <button className={`knop-wissel${omgekeerd ? ' actief' : ''}`} onClick={() => setOmgekeerd((v) => !v)}>
            <span aria-hidden>⇄</span> {omgekeerd ? 'Terugdraaien' : 'Draai de LED om'}
          </button>
        </div>
      </div>

      <div className={`speeltuin-status speeltuin-status--${status.toon}`} aria-live="polite">
        <span className="meting"><strong>{komma(mA, 1)}</strong> mA</span>
        <p>{status.tekst}</p>
      </div>
    </div>
  )
}
