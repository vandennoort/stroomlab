/**
 * Het startscherm: alle 34 lessen per hoofdstuk, met waar je bent. Rustig en overzichtelijk;
 * een wereldkaart kan hier later op voortbouwen.
 */
import { BorderBeam } from 'border-beam'
import { KIT } from '../kaarten'
import { DELEN, isDeel } from '../les/delen'
import { HOOFDSTUKKEN, OVERZICHT, type LesKort } from '../lessen/overzicht'
import { t } from '../taal'
import type { Les, Onderdeel } from '../model/types'
import { Icoon } from '../ui/Icoon'
import type { Voortgang } from '../voortgang'
import { KitPlaatje } from './KitPlaatje'
import './overzicht.css'

type MetLes = LesKort & { les: Les }
const speelbaar = (l: LesKort): l is MetLes => !!l.les

function status(l: MetLes, v: Voortgang): 'gebouwd' | 'bezig' | 'open' {
  if (v.gebouwd.includes(l.les.id)) return 'gebouwd'
  if ((v.delen[l.les.id] ?? []).length > 0) return 'bezig'
  return 'open'
}

/** De sleutel van een onderdeel in de kit, voor zijn plaatje. */
const kitSleutel = (o: Onderdeel) => (o.type === 'chip' ? o.model : o.type)

function DeelStippen({ gezien: bewaard }: { gezien: string[] }) {
  // In de opslag kunnen nog stappen staan die er niet meer zijn (Snappen, Verder).
  const gezien = bewaard.filter(isDeel)
  return (
    <span className="ov-stippen" aria-label={t.overzicht.delenBekeken(gezien.length, DELEN.length)}>
      {DELEN.map((d) => <i key={d.id} className={gezien.includes(d.id) ? 'aan' : ''} />)}
    </span>
  )
}

export function Lessenoverzicht({ voortgang, onOpen, onWerk }: { voortgang: Voortgang; onOpen(id: string): void; onWerk(): void }) {
  const beschikbaar = OVERZICHT.filter((l) => l.les)
  const laatste = OVERZICHT.find((l) => l.les && l.les.id === voortgang.laatsteLes)
  const eerste = laatste ?? beschikbaar.find((l) => !voortgang.gebouwd.includes(l.les!.id)) ?? beschikbaar[0]
  const gebouwd = voortgang.gebouwd.length

  return (
    <div className="overzicht">
      <section className="ov-held">
        <div className="ov-held-tekst">
          <h1>{t.overzicht.titel}</h1>
          <p className="intro-tekst">{t.overzicht.intro}</p>
          <div className="ov-tellers">
            <span>{t.overzicht.lessenGebouwd(gebouwd, OVERZICHT.length)}</span>
            <span>{t.overzicht.onderdelenBegrepen(voortgang.begrepen.length, KIT.length)}</span>
          </div>
        </div>

        {eerste?.les && (
          <BorderBeam size="md" duration={6} strength={0.7}>
            <button className="ov-verder" onClick={() => onOpen(eerste.les!.id)}>
              <span className="ov-verder-boven">{laatste ? t.overzicht.verderWaarJeWas : t.overzicht.beginHier}</span>
              <span className="ov-verder-titel"><span className="ov-nr">{eerste.nummer}</span>{eerste.titel}</span>
              <span className="ov-verder-wat">{eerste.wat}</span>
              {laatste && <DeelStippen gezien={voortgang.delen[eerste.les.id] ?? []} />}
              <span className="k k--hoofd ov-verder-knop">{laatste ? t.overzicht.verder : t.overzicht.start}<Icoon naam="verder" /></span>
            </button>
          </BorderBeam>
        )}
      </section>

      {HOOFDSTUKKEN.map((h) => {
        const lessen = OVERZICHT.filter((l) => l.hoofdstuk === h.id)
        const klaar = lessen.filter((l) => l.les && voortgang.gebouwd.includes(l.les.id)).length
        return (
          <section key={h.id} className="ov-hoofdstuk">
            <header className="ov-hoofdstuk-kop">
              <h2><span className="ov-nr">{h.nummer}</span>{h.titel}</h2>
              <p>{h.kort}</p>
              <span className="ov-hoofdstuk-teller">{klaar}/{lessen.length}</span>
            </header>
            {lessen.some(speelbaar) && (
              <ul className="ov-lessen">
                {lessen.filter(speelbaar).map((l) => {
                  const s = status(l, voortgang)
                  return (
                    <li key={l.nummer}>
                      <button className={`ov-les ov-les--${s}`} onClick={() => onOpen(l.les.id)}>
                        <span className="ov-les-kop">
                          <span className="ov-nr">{l.nummer}</span>
                          <span className="ov-les-status">{s === 'gebouwd' && <Icoon naam="vink" />}{t.overzicht.status[s]}</span>
                        </span>
                        <span className="ov-les-titel">{l.titel}</span>
                        <span className="ov-les-wat">{l.wat}</span>
                        <span className="ov-les-voet">
                          <span className="ov-les-delen">{[...new Set(l.les.onderdelen.map(kitSleutel))].map((k) => <KitPlaatje key={k} sleutel={k} />)}</span>
                          {s === 'bezig' && <DeelStippen gezien={voortgang.delen[l.les.id] ?? []} />}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
            {lessen.some((l) => !l.les) && (
              <div className="ov-later">
                <h3>{t.overzicht.komtNog}</h3>
                <ul>
                  {lessen.filter((l) => !l.les).map((l) => <li key={l.nummer}><span className="ov-nr">{l.nummer}</span><span>{l.titel}</span></li>)}
                </ul>
              </div>
            )}
          </section>
        )
      })}

      <footer className="ov-voet">
        <span>{t.overzicht.voet(beschikbaar.length, OVERZICHT.length)}</span>
        <button className="link" onClick={onWerk}>{t.overzicht.werkmenu}</button>
      </footer>
    </div>
  )
}
