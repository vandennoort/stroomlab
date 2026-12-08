import { BorderBeam } from 'border-beam'
import { KAARTEN, KIT } from '../kaarten'
import type { KitOnderdeel } from '../model/kaart'

interface Props {
  begrepen: string[]
  onOpen: (sleutel: string) => void
}

/** Eenvoudig icoon per soort onderdeel. */
export function Icoon({ soort }: { soort: KitOnderdeel['soort'] }) {
  const paden: Record<KitOnderdeel['soort'], string> = {
    lichtbron: 'M12 3a6 6 0 0 1 4 10.5V17H8v-3.5A6 6 0 0 1 12 3Zm-3 17h6',
    remmer: 'M2 12h4l2-4 3 8 3-8 3 8 2-4h3',
    verbinder: 'M4 18c4 0 4-12 8-12s4 12 8 12',
    sensor: 'M12 12m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14',
    chip: 'M7 5h10v14H7zM4 8h3M4 12h3M4 16h3M17 8h3M17 12h3M17 16h3',
    beweger: 'M12 12m-7 0a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 12l4-3',
    geluid: 'M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6',
    bord: 'M4 6h16v12H4zM8 6V3M12 6V3M16 6V3M8 21v-3M12 21v-3M16 21v-3',
  }
  return <svg viewBox="0 0 24 24" className="icoon" aria-hidden><path d={paden[soort]} /></svg>
}

export function Verzameling({ begrepen, onOpen }: Props) {
  const ontdekt = KIT.filter((k) => KAARTEN[k.sleutel]).length
  return (
    <section className="verzameling">
      <div className="intro">
        <p className="bovenschrift">Verzameling</p>
        <h1>Onderdelen</h1>
        <p className="intro-tekst">
          Alle {KIT.length} onderdelen uit de kit. Open een kaart om te ontdekken wat een onderdeel doet, speel ermee,
          en beantwoord de vragen om hem als begrepen te markeren.
        </p>
        <div className="voortgangsbalk" aria-label={`${begrepen.length} van ${KIT.length} begrepen`}>
          <div className="voortgangsbalk-ontdekt" style={{ width: `${(ontdekt / KIT.length) * 100}%` }} />
          <div className="voortgangsbalk-begrepen" style={{ width: `${(begrepen.length / KIT.length) * 100}%` }} />
        </div>
        <p className="voortgang-tekst"><strong>{begrepen.length}</strong> begrepen · <strong>{ontdekt}</strong> ontdekt · {KIT.length - ontdekt} nog te ontdekken</p>
      </div>

      <ul className="tegels">
        {KIT.map((k, i) => {
          const open = !!KAARTEN[k.sleutel]
          const isBegrepen = begrepen.includes(k.sleutel)
          const tegel = (
            <button className={`tegel${open ? ' tegel--open' : ' tegel--dicht'}${isBegrepen ? ' tegel--begrepen' : ''}`}
              disabled={!open} onClick={() => onOpen(k.sleutel)} style={{ animationDelay: `${i * 18}ms` }}>
              <Icoon soort={k.soort} />
              <span className="tegel-naam">{k.naam}</span>
              <span className="tegel-status">{isBegrepen ? 'Begrepen' : open ? 'Ontdekt' : 'Nog te ontdekken'}</span>
            </button>
          )
          return (
            <li key={k.sleutel}>
              {isBegrepen ? <BorderBeam size="md" duration={5} strength={0.85}>{tegel}</BorderBeam> : tegel}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
