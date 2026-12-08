/**
 * "Op je ESP32": de code van deze les direct op het echte bordje zetten via USB (Web Serial).
 * Kan de browser dat niet (Safari, iPad), dan de stappen voor Thonny.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { bordje, useBordje } from '../bordje/bordje'
import type { LesStaat } from './staat'

const OMSCHRIJVING: Record<string, string> = {
  los: 'Niet verbonden',
  verbinden: 'Verbinden…',
  verbonden: 'Verbonden',
  bezig: 'Code versturen…',
  draait: 'Draait op je ESP32',
}

export function BordjeBlok({ staat, terugval, onder }: { staat: LesStaat; terugval: ReactNode; onder?: ReactNode }) {
  const b = useBordje()
  const code = staat.les.code.bron
  const [meteen, setMeteen] = useState(true)
  const doos = useRef<HTMLPreElement>(null)

  // Schuif je aan een speelknop terwijl de code draait: meteen opnieuw naar het bordje.
  const vorige = useRef(code)
  // (De stand lezen we via een ref: een statuswissel mag de geplande run niet afbreken.)
  const nu = useRef(b)
  useEffect(() => { nu.current = b })
  useEffect(() => {
    if (code === vorige.current) return
    vorige.current = code
    const { runs, status } = nu.current
    if (!meteen || runs === 0 || status === 'los' || status === 'verbinden') return
    const t = setTimeout(() => void bordje.run(code), 450)
    return () => clearTimeout(t)
  }, [code, meteen])

  // De console scrolt mee met nieuwe uitvoer.
  useEffect(() => {
    const el = doos.current
    if (el) el.scrollTop = el.scrollHeight
  }, [b.uitvoer])

  if (b.status === 'niet-ondersteund') return <>{terugval}</>

  const verbonden = b.status !== 'los' && b.status !== 'verbinden'
  return (
    <>
    <div className={`ld-blok ld-esp ld-esp--${b.status}`}>
      <div className="ld-kop-rij">
        <h2 className="ld-kop">Op je ESP32</h2>
        <span className="ld-esp-status"><i aria-hidden />{OMSCHRIJVING[b.status]}</span>
      </div>

      {!verbonden ? (
        <>
          <p className="ld-klein">
            Sluit het bordje met de USB-kabel aan en klik op <b>Verbind</b>. Kies dan de poort van het bordje
            (vaak iets met <i>USB Serial</i>, <i>CP210x</i> of <i>CH340</i>). Thonny moet dicht zijn: er kan maar één programma tegelijk met het bordje praten.
          </p>
          <div className="ld-esp-knoppen">
            <button className="knop-hoofd" onClick={() => void bordje.verbind()} disabled={b.status === 'verbinden'}>
              <UsbIcoon /> Verbind met ESP32
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="ld-esp-knoppen">
            {b.status === 'draait' ? (
              <button className="knop-rand ld-esp-stop" onClick={() => void bordje.stop()}><span aria-hidden>■</span> Stop</button>
            ) : null}
            <button className="knop-hoofd" onClick={() => void bordje.run(code)} disabled={b.status === 'bezig'}>
              <span aria-hidden>▶</span> {b.status === 'draait' ? 'Opnieuw' : 'Run'}
            </button>
            <span className="ld-esp-ruimte" />
            <button className="knop-tekst" onClick={() => void bordje.verbreek()}>Verbreek</button>
          </div>
          {(staat.les.code.speelknoppen?.length ?? 0) > 0 && (
            <label className="ld-esp-meteen">
              <input type="checkbox" checked={meteen} onChange={(e) => setMeteen(e.target.checked)} />
              Schuif je aan een knop, dan gaat de nieuwe code meteen naar het bordje
            </label>
          )}
          <div className="ld-esp-console">
            <div className="ld-esp-console-kop">
              <span>Wat het bordje zegt</span>
              {b.uitvoer.length > 0 && <button onClick={bordje.wis}>Wis</button>}
            </div>
            <pre ref={doos} aria-live="polite">
              {b.uitvoer.length === 0
                ? <span className="leeg">Klik op Run. Wat de code print, verschijnt hier.</span>
                : b.uitvoer.map((u, i) => <span key={i} className={`u-${u.soort}`}>{u.tekst}</span>)}
            </pre>
          </div>
        </>
      )}
      {b.melding && <p className="ld-esp-melding" role="alert">{b.melding}</p>}
    </div>
    {onder}
    </>
  )
}

function UsbIcoon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3v14M12 3l-2.5 3M12 3l2.5 3M7 10v2.5l5 3M17 8v3l-5 3" /><circle cx="12" cy="19" r="2" />
    </svg>
  )
}
