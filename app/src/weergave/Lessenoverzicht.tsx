/**
 * Het startscherm: alle 34 lessen per hoofdstuk, met waar je bent. Rustig en overzichtelijk;
 * een wereldkaart kan hier later op voortbouwen.
 */
import { BorderBeam } from 'border-beam'
import { KIT } from '../kaarten'
import { DELEN, isDeel } from '../les/delen'
import { HOOFDSTUKKEN, OVERZICHT, type LesKort } from '../lessen/overzicht'
import { t } from '../taal'
import type { Voortgang } from '../voortgang'
import './overzicht.css'

function status(l: LesKort, v: Voortgang): 'gebouwd' | 'bezig' | 'open' | 'later' {
  if (!l.les) return 'later'
  if (v.gebouwd.includes(l.les.id)) return 'gebouwd'
  if ((v.delen[l.les.id] ?? []).length > 0) return 'bezig'
  return 'open'
}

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
          <p className="bovenschrift">{t.overzicht.boven}</p>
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
              <span className="ov-verder-nr">{eerste.nummer}</span>
              <span className="ov-verder-titel">{eerste.titel}</span>
              <span className="ov-verder-wat">{eerste.wat}</span>
              {laatste && <DeelStippen gezien={voortgang.delen[eerste.les.id] ?? []} />}
              <span className="ov-verder-knop">{laatste ? t.overzicht.verder : t.overzicht.start} <span aria-hidden>→</span></span>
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
              <span className="ov-hoofdstuk-nr">{h.nummer}</span>
              <div>
                <h2>{h.titel}</h2>
                <p>{h.kort}</p>
              </div>
              <span className="ov-hoofdstuk-teller">{klaar}/{lessen.length}</span>
            </header>
            <ul className="ov-lessen">
              {lessen.map((l) => {
                const s = status(l, voortgang)
                return (
                  <li key={l.nummer}>
                    <button className={`ov-les ov-les--${s}`} disabled={s === 'later'} onClick={() => l.les && onOpen(l.les.id)}>
                      <span className="ov-les-kop">
                        <span className="ov-les-nr">{l.nummer}</span>
                        <span className="ov-les-status">
                          {t.overzicht.status[s]}
                        </span>
                      </span>
                      <span className="ov-les-titel">{l.titel}</span>
                      <span className="ov-les-wat">{l.wat}</span>
                      {s === 'bezig' && l.les && <DeelStippen gezien={voortgang.delen[l.les.id] ?? []} />}
                    </button>
                  </li>
                )
              })}
            </ul>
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
