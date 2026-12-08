/**
 * Het startscherm: alle 34 lessen per hoofdstuk, met waar je bent. Rustig en overzichtelijk;
 * een wereldkaart kan hier later op voortbouwen.
 */
import { BorderBeam } from 'border-beam'
import { KIT } from '../kaarten'
import { DELEN } from '../les/delen'
import { HOOFDSTUKKEN, OVERZICHT, type LesKort } from '../lessen/overzicht'
import type { Voortgang } from '../voortgang'
import './overzicht.css'

function status(l: LesKort, v: Voortgang): 'gebouwd' | 'bezig' | 'open' | 'later' {
  if (!l.les) return 'later'
  if (v.gebouwd.includes(l.les.id)) return 'gebouwd'
  if ((v.delen[l.les.id] ?? []).length > 0) return 'bezig'
  return 'open'
}

function DeelStippen({ gezien }: { gezien: string[] }) {
  return (
    <span className="ov-stippen" aria-label={`${gezien.length} van ${DELEN.length} delen bekeken`}>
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
          <p className="bovenschrift">ESP32 Starter Kit · MicroPython</p>
          <h1>Wat gaan we bouwen?</h1>
          <p className="intro-tekst">
            34 lessen, van één knipperend lampje tot een plant die zichzelf in de gaten houdt. Elke les bouw je echt,
            op je eigen breadboard; het scherm laat zien hoe.
          </p>
          <div className="ov-tellers">
            <span><strong>{gebouwd}</strong> van {OVERZICHT.length} lessen gebouwd</span>
            <span><strong>{voortgang.begrepen.length}</strong> van {KIT.length} onderdelen begrepen</span>
          </div>
        </div>

        {eerste?.les && (
          <BorderBeam size="md" duration={6} strength={0.7}>
            <button className="ov-verder" onClick={() => onOpen(eerste.les!.id)}>
              <span className="ov-verder-boven">{laatste ? 'Verder waar je was' : 'Begin hier'}</span>
              <span className="ov-verder-nr">{eerste.nummer}</span>
              <span className="ov-verder-titel">{eerste.titel}</span>
              <span className="ov-verder-wat">{eerste.wat}</span>
              {laatste && <DeelStippen gezien={voortgang.delen[eerste.les.id] ?? []} />}
              <span className="ov-verder-knop">{laatste ? 'Verder' : 'Start'} <span aria-hidden>→</span></span>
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
                          {s === 'gebouwd' ? '✓ Gebouwd' : s === 'bezig' ? 'Bezig' : s === 'open' ? 'Klaar om te bouwen' : 'Komt nog'}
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
        <span>{beschikbaar.length} van de {OVERZICHT.length} lessen staan er al in. De rest volgt.</span>
        <button className="link" onClick={onWerk}>Werkmenu: controleweergave</button>
      </footer>
    </div>
  )
}
