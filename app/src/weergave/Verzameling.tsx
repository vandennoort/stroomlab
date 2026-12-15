import { BorderBeam } from 'border-beam'
import { KAARTEN, KIT } from '../kaarten'
import { t } from '../taal'
import { Icoon } from '../ui/Icoon'
import { KitPlaatje } from './KitPlaatje'

/** Alle onderdelen uit de kit: de kaarten die je kunt openen groot, de rest compact eronder. */
export function Verzameling({ begrepen, onOpen }: { begrepen: string[]; onOpen: (sleutel: string) => void }) {
  const open = KIT.filter((k) => KAARTEN[k.sleutel])
  const later = KIT.filter((k) => !KAARTEN[k.sleutel])
  return (
    <section className="verzameling">
      <header className="vz-kop">
        <div>
          <h1>{t.verzameling.titel}</h1>
          <p>{t.verzameling.intro(KIT.length)}</p>
        </div>
        <div className="vz-voortgang">
          <span>{t.verzameling.voortgang(begrepen.length, KIT.length)}</span>
          <span className="vz-baan" aria-hidden><i style={{ scale: `${begrepen.length / KIT.length} 1` }} /></span>
        </div>
      </header>

      <ul className="tegels">
        {open.map((k) => {
          const isBegrepen = begrepen.includes(k.sleutel)
          const tegel = (
            <button className={`tegel${isBegrepen ? ' tegel--begrepen' : ''}`} onClick={() => onOpen(k.sleutel)}>
              <KitPlaatje sleutel={k.sleutel} groot />
              <span className="tegel-tekst">
                <span className="tegel-naam">{k.naam}</span>
                <span className="tegel-status">{isBegrepen && <Icoon naam="vink" />}{isBegrepen ? t.verzameling.status.begrepen : t.verzameling.status.open}</span>
              </span>
            </button>
          )
          return <li key={k.sleutel}>{isBegrepen ? <BorderBeam size="md" duration={5} strength={0.85}>{tegel}</BorderBeam> : tegel}</li>
        })}
      </ul>

      {later.length > 0 && (
        <>
          <h2 className="vz-later-kop">{t.verzameling.komtNog}</h2>
          <ul className="vz-later">
            {later.map((k) => <li key={k.sleutel}><KitPlaatje sleutel={k.sleutel} /><span>{k.naam}</span></li>)}
          </ul>
        </>
      )}
    </section>
  )
}
