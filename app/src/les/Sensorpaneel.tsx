/**
 * Het sensorpaneel: schuifjes en schakelaars waarmee je doet alsof je een sensor kantelt, verlicht of
 * opwarmt, en wat de code dan zou printen. Zo zie je zonder echte ESP32 wat een sensor meet.
 */
import { regelaarsVan, type Regelaar } from '../hardware/sensoren'
import type { Les, Onderdeel } from '../model/types'
import { t } from '../taal'
import './sensorpaneel.css'

interface Props {
  les: Les
  sensoren: Map<string, number>
  zetSensor(sleutel: string, waarde: number): void
  /** Wat de code nu print; leeg als de stroom uit staat. */
  uitvoer: string[]
  stroomAan: boolean
  className?: string
}

export function Sensorpaneel({ les, sensoren, zetSensor, uitvoer, stroomAan, className = '' }: Props) {
  const delen = les.onderdelen.filter((o) => regelaarsVan(o).length > 0)
  if (!delen.length) return null
  return (
    <section className={`sensorpaneel ${className}`} aria-label={t.sensor.titel}>
      {delen.flatMap((o) => regelaarsVan(o).map((r) => (
        <RegelaarVeld key={`${o.id}.${r.sleutel}`} o={o} r={r} waarde={sensoren.get(`${o.id}.${r.sleutel}`) ?? r.standaard} zet={(v) => {
          zetSensor(`${o.id}.${r.sleutel}`, v)
          // Een toets kun je twee keer achter elkaar indrukken: tel daarom ook het aantal drukken.
          if (r.soort === 'toetsen') zetSensor(`${o.id}.${r.sleutel}Teller`, (sensoren.get(`${o.id}.${r.sleutel}Teller`) ?? 0) + 1)
        }} />
      )))}
      {(les.uitvoer || les.gedrag.soort === 'programma') && (
        <div className="sensorpaneel-shell">
          <span className="sensorpaneel-kop">{t.sensor.shell}</span>
          {stroomAan
            ? <pre aria-live="polite">{uitvoer.join('\n') || ' '}</pre>
            : <p>{t.sensor.stroomUit}</p>}
        </div>
      )}
    </section>
  )
}

function RegelaarVeld({ o, r, waarde, zet }: { o: Onderdeel; r: Regelaar; waarde: number; zet(v: number): void }) {
  const id = `regel-${o.id}-${r.sleutel}`
  switch (r.soort) {
    case 'schakelaar':
      return (
        <div className="sensorpaneel-regel">
          <span className="sensorpaneel-label">{r.label}</span>
          <div className="sensorpaneel-keuze" role="radiogroup" aria-label={r.label}>
            {([1, 0] as const).map((v, i) => (
              <button key={v} type="button" role="radio" aria-checked={waarde === v} className={waarde === v ? 'aan' : undefined} onClick={() => zet(v)}>
                {r.standen![i]}
              </button>
            ))}
          </div>
        </div>
      )
    case 'schuif':
      return (
        <div className="sensorpaneel-regel">
          <label className="sensorpaneel-label" htmlFor={id}>{r.label}</label>
          <input id={id} type="range" min={r.min} max={r.max} step={r.stap} value={waarde} onChange={(e) => zet(Number(e.target.value))} />
          <output htmlFor={id}>{waarde}{r.eenheid === '%' ? '%' : ` ${r.eenheid}`}</output>
        </div>
      )
    case 'toetsen':
      return (
        <div className="sensorpaneel-regel sensorpaneel-regel--toetsen">
          <span className="sensorpaneel-label">{r.label}</span>
          <div className="sensorpaneel-toetsen" style={r.rooster && { gridTemplateColumns: `repeat(${r.rooster.kolommen}, minmax(0, 1fr))` }}>
            {(r.rooster?.volgorde ?? r.toetsen!.map((_, i) => i)).map((i) => (
              <button key={i} type="button" className={waarde === i ? 'aan' : undefined} onClick={() => zet(i)}>{r.toetsen![i]}</button>
            ))}
          </div>
        </div>
      )
  }
}
