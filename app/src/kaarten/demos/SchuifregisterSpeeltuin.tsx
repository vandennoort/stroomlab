import { useEffect, useRef, useState } from 'react'
import { LED_KLEUR_HEX } from '../../model/elektriciteit'
import { t } from '../../taal'

/** Een bit in het schuifregister, met een vaste id, zodat hij zichtbaar door de plekken schuift. */
interface Passagier { id: number; aan: boolean }
interface Trein { wagons: Passagier[]; uit: Passagier | null }

const PATRONEN = [129, 170, 240, 15]
const DOEL = 129
const STAP_MS = 380

const celX = (i: number) => 196 + i * 46
const RIJ_TREIN = 82
const RIJ_PERRON = 166
const binair = (n: number) => n.toString(2).padStart(8, '0')
const waardeVan = (bits: boolean[]) => bits.reduce((som, b, i) => som + (b ? 1 << i : 0), 0)

function legeTrein(): Trein {
  return { wagons: Array.from({ length: 8 }, (_, i) => ({ id: -1 - i, aan: false })), uit: null }
}

export function SchuifregisterSpeeltuin() {
  const [ds, setDs] = useState(true)
  const [trein, setTrein] = useState<Trein>(legeTrein)
  const [perron, setPerron] = useState<boolean[]>(() => Array(8).fill(false))
  const [puls, setPuls] = useState<'shcp' | 'stcp' | null>(null)
  const [bezig, setBezig] = useState(false)
  const [fluitTik, setFluitTik] = useState(0)
  const volgnummer = useRef(0)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const flits = (welke: 'shcp' | 'stcp') => {
    setPuls(welke)
    timers.current.push(window.setTimeout(() => setPuls(null), 260))
  }

  // Het schuifregister staat ook in een ref: de tijdgestuurde acties van "verstuur" lezen zo altijd de laatste stand.
  const treinRef = useRef(trein)
  const zetTrein = (nieuw: Trein) => {
    treinRef.current = nieuw
    setTrein(nieuw)
  }

  const schuif = (bit: boolean) => {
    const oud = treinRef.current
    zetTrein({ wagons: [{ id: volgnummer.current++, aan: bit }, ...oud.wagons.slice(0, 7)], uit: oud.wagons[7] })
    flits('shcp')
  }

  const fluit = () => {
    setPerron(treinRef.current.wagons.map((w) => w.aan))
    setFluitTik((n) => n + 1)
    flits('stcp')
  }

  const verstuur = (waarde: number) => {
    setBezig(true)
    const acties: (() => void)[] = []
    for (let bit = 7; bit >= 0; bit--) {
      const aan = ((waarde >> bit) & 1) === 1
      acties.push(() => setDs(aan), () => schuif(aan))
    }
    acties.push(fluit, () => setBezig(false))
    acties.forEach((actie, i) => timers.current.push(window.setTimeout(actie, (i + 1) * (STAP_MS / 2))))
  }

  const leegmaken = () => {
    zetTrein(legeTrein())
    setPerron(Array(8).fill(false))
  }

  const treinBits = trein.wagons.map((w) => w.aan)
  const wachtOpFluit = treinBits.some((b, i) => b !== perron[i])
  const waarde = waardeVan(perron)
  const gelukt = waarde === DOEL && !wachtOpFluit

  return (
    <div className="speeltuin">
      <svg viewBox="0 0 600 290" className="speeltuin-svg sr" role="img" aria-label={t.speeltuin.schuifregister.leds(binair(waarde))}>
        <defs>
          <filter id="sr-gloed" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="7" /></filter>
        </defs>

        {/* ESP32 met drie draden */}
        <rect x="14" y="60" width="78" height="150" rx="10" className="kring-blok" />
        <text x="53" y="84" className="kring-blok-tekst">ESP32</text>
        {([['DS', 'IO25', 112, null], ['SHcp', 'IO26', 144, 'shcp'], ['STcp', 'IO27', 176, 'stcp']] as const).map(([naam, pin, y, soort]) => (
          <g key={naam}>
            <text x="53" y={y + 4} className="kring-label">{pin}</text>
            <path d={`M92,${y} H150`} className={`sr-draad${(soort && puls === soort) || (!soort && ds) ? ' sr-draad--aan' : ''}`} />
            <text x="121" y={y - 6} className="sr-draadnaam">{naam}</text>
          </g>
        ))}

        {/* De nieuwe bit die bij DS klaarstaat */}
        <g transform={`translate(${celX(0) - 40}, ${RIJ_TREIN})`}>
          <g className="sr-wachtend"><circle r="9" className={`sr-passagier${ds ? ' sr-passagier--aan' : ''}`} /></g>
        </g>

        {/* Rijlabels */}
        <text x="168" y={RIJ_TREIN - 30} className="sr-rijlabel">{t.speeltuin.schuifregister.trein}</text>
        <text x="168" y={RIJ_PERRON - 30} className="sr-rijlabel">{t.speeltuin.schuifregister.perron}</text>

        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            <rect x={celX(i) - 19} y={RIJ_TREIN - 19} width="38" height="38" rx="9" className={`sr-cel${puls === 'shcp' ? ' sr-cel--tik' : ''}`} />
            <rect x={celX(i) - 19} y={RIJ_PERRON - 19} width="38" height="38" rx="9" className={`sr-cel sr-cel--perron${perron[i] ? ' sr-cel--vol' : ''}`} />
            <text x={celX(i)} y={RIJ_PERRON + 34} className="sr-q">Q{i}</text>
          </g>
        ))}

        {/* Elke bit houdt zijn id, dus hij schuift zichtbaar op */}
        {trein.wagons.map((w, i) => (
          <g key={w.id} className="sr-rijder" style={{ transform: `translate(${celX(i)}px, ${RIJ_TREIN}px)` }}>
            <circle r="9" className={`sr-passagier${w.aan ? ' sr-passagier--aan' : ''}`} />
          </g>
        ))}
        {trein.uit && (
          <g key={trein.uit.id} className="sr-rijder sr-rijder--weg" style={{ transform: `translate(${celX(8)}px, ${RIJ_TREIN}px)` }}>
            <circle r="9" className={`sr-passagier${trein.uit.aan ? ' sr-passagier--aan' : ''}`} />
          </g>
        )}
        <text x={celX(8) - 6} y={RIJ_TREIN + 34} className="sr-q">Q7′</text>

        {/* Doorzetten naar de uitgangen: korte golf bij elke puls op STcp */}
        {fluitTik > 0 && <rect key={fluitTik} x={celX(0) - 22} y={RIJ_TREIN - 22} width={46 * 7 + 44} height={RIJ_PERRON - RIJ_TREIN + 44} rx="12" className="sr-fluit" />}

        {/* De LEDs */}
        {perron.map((aan, i) => (
          <g key={i} transform={`translate(${celX(i)}, 248)`}>
            <circle r="16" fill={LED_KLEUR_HEX.rood} filter="url(#sr-gloed)" className="sr-led-gloed" style={{ opacity: aan ? 0.75 : 0 }} />
            <path d="M-9,12 V0 A9,9 0 0 1 9,0 V12 Z" fill={LED_KLEUR_HEX.rood} className="sr-led" style={{ opacity: aan ? 1 : 0.25 }} />
          </g>
        ))}
      </svg>

      <div className="speeltuin-bediening sr-bediening">
        <div className="sr-knoppen">
          <div className="segment" role="group" aria-label={t.speeltuin.schuifregister.wat}>
            <button className={!ds ? 'actief' : ''} onClick={() => setDs(false)} disabled={bezig}>{t.speeltuin.schuifregister.ds0}</button>
            <button className={ds ? 'actief' : ''} onClick={() => setDs(true)} disabled={bezig}>{t.speeltuin.schuifregister.ds1}</button>
          </div>
          <button className="knop-wissel" onClick={() => schuif(ds)} disabled={bezig}><span>→</span> {t.speeltuin.schuifregister.schuif} <code>SHcp</code></button>
          <button className="knop-wissel knop-wissel--fluit" onClick={fluit} disabled={bezig}><span>♪</span> {t.speeltuin.schuifregister.fluitsignaal} <code>STcp</code></button>
          <button className="link" onClick={leegmaken} disabled={bezig}>{t.speeltuin.schuifregister.leegmaken}</button>
        </div>
        <div className="sr-knoppen">
          <span className="sr-label">{t.speeltuin.schuifregister.versturen}</span>
          {PATRONEN.map((p) => (
            <button key={p} className="ringchip sr-patroon" onClick={() => verstuur(p)} disabled={bezig}>{binair(p)}</button>
          ))}
        </div>
      </div>

      <div className={`speeltuin-status${gelukt ? ' speeltuin-status--aan' : ''}`} aria-live="polite">
        <span className="meting"><strong>{waarde}</strong> <span className="sr-binair">{binair(waarde)}</span></span>
        <p>
          {bezig
            ? t.speeltuin.schuifregister.bezig
            : gelukt
              ? t.speeltuin.schuifregister.gelukt
              : wachtOpFluit
                ? t.speeltuin.schuifregister.wacht
                : t.speeltuin.schuifregister.start}
        </p>
      </div>
    </div>
  )
}
