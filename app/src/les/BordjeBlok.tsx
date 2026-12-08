/**
 * "Op je ESP32": de code die je ziet direct op het echte bordje zetten via USB (Web Serial).
 * Een run-balk onder de code, met daaronder "Wat het bordje zegt" als inklapbare console: dicht
 * tenzij je hem nodig hebt, en vanzelf open bij een fout.
 * Kan de browser dat niet (Safari, iPad), dan de stappen voor Thonny.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { bordje, useBordje } from '../bordje/bordje'

const OMSCHRIJVING: Record<string, string> = {
  los: 'Niet verbonden',
  verbinden: 'Verbinden…',
  verbonden: 'Verbonden',
  bezig: 'Code versturen…',
  draait: 'Draait op je ESP32',
}

export function BordjeBlok({ code, versieNaam, meteenMag, terugval, onder }: {
  /** De code die Run verstuurt: wat je nu ziet. */
  code: string
  /** "uit het boek" of "jouw versie", voor in de status. */
  versieNaam: string
  /** Mag een verandering (schuifje) meteen opnieuw naar het bordje? Niet bij zelf typen. */
  meteenMag: boolean
  terugval: ReactNode
  onder?: ReactNode
}) {
  const b = useBordje()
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
    if (!meteenMag || !meteen || runs === 0 || status === 'los' || status === 'verbinden') return
    const t = setTimeout(() => void bordje.run(code), 450)
    return () => clearTimeout(t)
  }, [code, meteen, meteenMag])

  // De console: dicht, tenzij je hem opent of er een fout komt.
  const [open, setOpen] = useState(false)
  const laatste = b.uitvoer.at(-1)
  const fout = laatste?.soort === 'fout'
  const [vorigeFout, setVorigeFout] = useState(fout)
  if (fout !== vorigeFout) {
    setVorigeFout(fout)
    if (fout) setOpen(true)
  }
  // Wat er binnenkwam terwijl hij dicht was (open of gewist: alles gezien).
  const [gezien, setGezien] = useState(0)
  const regels = b.uitvoer.reduce((n, u) => n + (u.soort === 'uit' ? u.tekst.split('\n').filter(Boolean).length : 0), 0)
  if ((open || regels < gezien) && gezien !== regels) setGezien(regels)
  const nieuw = open ? 0 : regels - gezien

  // De console scrolt mee met nieuwe uitvoer.
  useEffect(() => {
    const el = doos.current
    if (el && open) el.scrollTop = el.scrollHeight
  }, [b.uitvoer, open])

  if (b.status === 'niet-ondersteund') return <>{terugval}</>

  const verbonden = b.status !== 'los' && b.status !== 'verbinden'
  const laatsteRegel = laatste?.tekst.trim().split('\n').at(-1) ?? ''
  return (
    <>
    <div className={`ld-blok ld-esp ld-esp--${b.status}`}>
      {!verbonden ? (
        <>
          <div className="ld-kop-rij">
            <h2 className="ld-kop">Op je ESP32</h2>
            <span className="ld-esp-status"><i aria-hidden />{OMSCHRIJVING[b.status]}</span>
          </div>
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
            <button className="knop-hoofd" onClick={() => void bordje.run(code)} disabled={b.status === 'bezig'}>
              <span aria-hidden>▶</span> {b.status === 'draait' ? 'Opnieuw' : 'Run op ESP32'}
            </button>
            {b.status === 'draait' && (
              <button className="knop-rand ld-esp-stop" onClick={() => void bordje.stop()}><span aria-hidden>■</span> Stop</button>
            )}
            <span className="ld-esp-status">
              <i aria-hidden />{OMSCHRIJVING[b.status]}{b.status === 'draait' || b.status === 'bezig' ? ` · ${versieNaam}` : ''}
            </span>
            <span className="ld-esp-ruimte" />
            <button className="knop-tekst" onClick={() => void bordje.verbreek()}>Verbreek</button>
          </div>
          {meteenMag && (
            <label className="ld-esp-meteen">
              <input type="checkbox" checked={meteen} onChange={(e) => setMeteen(e.target.checked)} />
              Schuif je aan een knop, dan gaat de nieuwe code meteen naar het bordje
            </label>
          )}
          <details className={`ld-esp-console${fout ? ' is-fout' : ''}`} open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
            <summary>
              <span className="ld-esp-console-pijl" aria-hidden>›</span>
              <span>Wat het bordje zegt</span>
              {!open && laatsteRegel && <span className={`ld-esp-console-laatste u-${laatste!.soort}`}>{laatsteRegel}</span>}
              {nieuw > 0 && <span className="ld-esp-console-nieuw" aria-label={`${nieuw} nieuwe regels`}>{nieuw > 99 ? '99+' : nieuw}</span>}
            </summary>
            <div className="ld-esp-console-kop">
              <span>Wat de code print, en foutmeldingen</span>
              {b.uitvoer.length > 0 && <button onClick={bordje.wis}>Wis</button>}
            </div>
            <pre ref={doos} aria-live="polite">
              {b.uitvoer.length === 0
                ? <span className="leeg">Klik op Run. Wat de code print, verschijnt hier.</span>
                : b.uitvoer.map((u, i) => <span key={i} className={`u-${u.soort}`}>{u.tekst}</span>)}
            </pre>
          </details>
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
