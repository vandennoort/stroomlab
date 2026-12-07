import { useState } from 'react'
import { formatOhm, kleurcode } from '../../hardware/onderdelen'
import { RING_HEX } from '../../weergave/kleuren'
import { LED_KLEUR_HEX, MAX_LED_MA, STANDAARD_WAARDEN, helderheid, ledStroom, stroomDuur } from '../../model/elektriciteit'

const komma = (n: number, d = 1) => n.toFixed(d).replace('.', ',')
const START = STANDAARD_WAARDEN.indexOf(220)

export function WeerstandSpeeltuin() {
  const [index, setIndex] = useState(START)
  const ohm = STANDAARD_WAARDEN[index]
  const mA = ledStroom(3.3, 'rood', ohm)
  const licht = helderheid(mA)
  const teVeel = mA > MAX_LED_MA
  const ringen = kleurcode(ohm)

  // Hoe smal de slang is: logaritmisch van 10 Ω (wijd) naar 10 kΩ (bijna dicht).
  const t = Math.log10(ohm / 10) / 3
  const opening = 46 - t * 40

  return (
    <div className="speeltuin">
      <svg viewBox="0 0 540 220" className="speeltuin-svg" role="img" aria-label={`Weerstand van ${formatOhm(ohm)}`}>
        <defs>
          <filter id="led-gloed-w" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="14" /></filter>
          <clipPath id="slang-clip">
            <path d={`M20,60 H190 C215,60 215,${110 - opening / 2} 240,${110 - opening / 2} H300 C325,${110 - opening / 2} 325,60 350,60 H430 V160 H350 C325,160 325,${110 + opening / 2} 300,${110 + opening / 2} H240 C215,${110 + opening / 2} 215,160 190,160 H20 Z`} />
          </clipPath>
        </defs>

        {/* De tuinslang met een vernauwing: de weerstand */}
        <g clipPath="url(#slang-clip)">
          <rect x="0" y="0" width="540" height="220" className="slang-binnen" />
          {Array.from({ length: 7 }, (_, rij) => (
            <line key={rij} x1="0" x2="540" y1={72 + rij * 13} y2={72 + rij * 13} className="slang-stroom" style={{ animationDuration: `${stroomDuur(mA)}s`, animationDelay: `${-rij * 0.13}s` }} />
          ))}
        </g>
        <path d={`M20,60 H190 C215,60 215,${110 - opening / 2} 240,${110 - opening / 2} H300 C325,${110 - opening / 2} 325,60 350,60 H430`} className="slang-wand" />
        <path d={`M20,160 H190 C215,160 215,${110 + opening / 2} 240,${110 + opening / 2} H300 C325,${110 + opening / 2} 325,160 350,160 H430`} className="slang-wand" />

        {/* De weerstand zelf, met kleurringen die meeschuiven */}
        <g transform="translate(270,30)">
          <line x1="-70" x2="70" y1="0" y2="0" className="tekening-poot" strokeWidth="3" />
          <rect x="-40" y="-11" width="80" height="22" rx="11" className="weerstand-lijf" />
          {ringen.map((r, i) => (
            <rect key={i} x={(i < 4 ? -27 + i * 11 : 26) - 3} y="-11" width="6" height="22" fill={RING_HEX[r]} className="ring" />
          ))}
        </g>

        {/* LED aan het eind */}
        <g transform="translate(480,110)">
          {licht > 0 && <circle r={30 + licht * 20} fill={LED_KLEUR_HEX.rood} opacity={0.2 + licht * 0.55} filter="url(#led-gloed-w)" className={teVeel ? 'kring-gloed kring-gloed--stress' : 'kring-gloed'} />}
          <path d="M-14,20 V0 A14,14 0 0 1 14,0 V20 Z" fill={LED_KLEUR_HEX.rood} opacity={0.35 + licht * 0.65} className="kring-led-kop" />
          <line x1="-6" x2="-6" y1="20" y2="40" className="tekening-poot" strokeWidth="2.5" />
          <line x1="6" x2="6" y1="20" y2="46" className="tekening-poot" strokeWidth="2.5" />
        </g>
      </svg>

      <div className="speeltuin-bediening">
        <label className="schuif">
          <span className="schuif-kop"><span>Weerstand</span><strong>{formatOhm(ohm)}</strong></span>
          <input type="range" min={0} max={STANDAARD_WAARDEN.length - 1} step={1} value={index} onChange={(e) => setIndex(Number(e.target.value))} aria-valuetext={formatOhm(ohm)} />
          <span className="schuif-schaal"><span>slang wijd open</span><span>bijna dicht</span></span>
        </label>
        <p className="ringtekst">
          {ringen.map((r, i) => <span key={i} className="ringchip"><i style={{ background: RING_HEX[r] }} />{r}</span>)}
        </p>
      </div>

      <div className={`speeltuin-status speeltuin-status--${teVeel ? 'gevaar' : 'aan'}`} aria-live="polite">
        <span className="meting"><strong>{komma(mA, 1)}</strong> mA</span>
        <p>
          {teVeel
            ? `Te veel stroom! Een LED kan zo'n ${MAX_LED_MA} mA aan, en de pin van de ESP32 ook niet veel meer. Kies een grotere weerstand.`
            : ohm >= 2200
              ? 'Weinig stroom: de LED brandt nog, maar zwak. Veilig, maar misschien te zuinig.'
              : 'Veilige hoeveelheid stroom: de LED brandt goed en gaat lang mee.'}
        </p>
      </div>
    </div>
  )
}
