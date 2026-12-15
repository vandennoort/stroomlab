/**
 * De code-werkplek: één component voor alles rond de code.
 *   boven  een vaste balk: Boek | Jouw versie, "Hoe werkt het?", "Werkt het niet?", status en Run/Stop
 *   midden de code (boek: lezen met uitleg per regel; jouw versie: een echte editor)
 *   onder  de uitvoer van de ESP32 (ingeklapt) en het veld voor de AI-assistent
 * Geen scrollen buiten de code zelf.
 */
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { bordje, useBordje } from '../bordje/bordje'
import { CodeBeeld, CodeIdee, type IdeeKeuze } from './delen'
import { CodeEditor } from './CodeEditor'
import type { LesStaat } from './staat'
import { foutRegel, gewijzigdeRegels } from '../model/eigenCode'
import { pythonGetal } from '../model/speelknoppen'
import type { Les } from '../model/types'
import { t } from '../taal'
import { Icoon } from '../ui/Icoon'
import { Knop } from '../ui/Knop'
import { Meegroei } from '../ui/Meegroei'
import { Segment } from '../ui/Segment'
import { BordMelding } from './BordMelding'

const veer = { type: 'spring', stiffness: 420, damping: 34 } as const
const zacht = { type: 'spring', stiffness: 260, damping: 30 } as const

export function Codewerkplek({ staat, verdieping }: { staat: LesStaat; verdieping: boolean }) {
  const { les, basis } = staat
  const eigen = staat.versie === 'eigen' && staat.eigen !== null
  const eigenCode = staat.eigen ?? ''
  // Eén lade tegelijk boven de code: het idee erachter, of hulp als het niet werkt.
  const [lade, setLade] = useState<'idee' | 'hulp' | null>(null)
  const ideeOpen = lade === 'idee'
  const hulpOpen = lade === 'hulp'
  const [ideeKeuze, setIdeeKeuze] = useState<IdeeKeuze>('idee')
  const gewijzigd = useMemo(() => (staat.eigen !== null ? gewijzigdeRegels(basis.code.bron, staat.eigen) : new Set<number>()), [basis.code.bron, staat.eigen])

  // Een fout van de ESP32 op jouw code: die regel markeren tot je iets verandert.
  const b = useBordje()
  const laatste = b.uitvoer.at(-1)
  const foutTekst = laatste?.soort === 'fout' ? laatste.tekst : null
  const [foutBij, setFoutBij] = useState<{ tekst: string; code: string } | null>(null)
  const [vorigeFout, setVorigeFout] = useState(foutTekst)
  if (foutTekst !== vorigeFout) {
    setVorigeFout(foutTekst)
    setFoutBij(foutTekst && eigen ? { tekst: foutTekst, code: eigenCode } : null)
  }
  const foutLijn = foutBij && eigen && foutBij.code === eigenCode ? foutRegel(foutBij.tekst) : null

  // Schuifjes (alleen bij het boek): draait de code al, dan meteen opnieuw sturen.
  const vorige = useRef(staat.actieveCode)
  const nu = useRef(b)
  useEffect(() => { nu.current = b })
  useEffect(() => {
    const code = staat.actieveCode
    if (code === vorige.current) return
    vorige.current = code
    if (eigen || nu.current.status !== 'draait') return
    const timer = setTimeout(() => void bordje.run(code), 450)
    return () => clearTimeout(timer)
  }, [staat.actieveCode, eigen])

  const knoppen = les.code.speelknoppen ?? []
  const markeer = !eigen && ideeOpen ? les.code.idee?.stappen[Number(ideeKeuze)]?.regels : undefined

  return (
    <div className={`cw donker${eigen ? ' cw--eigen' : ''}`}>
      <div className="cw-balk">
        <div className="balkje">
          <Segment naam={t.code.welkeVersie} waarde={eigen ? 'eigen' : 'boek'} onKies={staat.zetVersie} opties={[
            { id: 'boek', label: t.code.uitHetBoek },
            { id: 'eigen', label: t.code.jouwVersie, extra: gewijzigd.size > 0 && <i className="cw-stip" aria-label={t.code.aangepast} /> },
          ]} />
        </div>
        {!eigen && les.code.idee && (
          <Knop icoon="info" aan={ideeOpen} aria-expanded={ideeOpen} aria-label={t.code.hoeWerktHet} tip={t.code.hoeWerktHet} onClick={() => setLade(ideeOpen ? null : 'idee')}>
            <span className="cw-lang">{t.code.hoeWerktHet}</span>
          </Knop>
        )}
        {eigen && <TerugNaarBoek aangepast={gewijzigd.size > 0} onTerug={staat.naarBoek} />}
        <Knop icoon="vraag" aan={hulpOpen} aria-expanded={hulpOpen} aria-label={t.code.werktHetNiet} tip={t.code.werktHetNiet} onClick={() => setLade(hulpOpen ? null : 'hulp')}>
          <span className="cw-lang">{t.code.werktHetNiet}</span>
        </Knop>
        <span className="cw-ruimte" />
        <RunKnoppen code={staat.actieveCode} />
      </div>

      <AnimatePresence initial={false}>
        {!eigen && ideeOpen && les.code.idee && (
          <motion.div key="idee" className="cw-lade" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={zacht}>
            <div className="cw-lade-kop">
              <Segment<IdeeKeuze> naam={t.code.hoeWerktHet} waarde={ideeKeuze} onKies={setIdeeKeuze} opties={[
                { id: 'idee', label: t.code.hetIdee },
                ...les.code.idee.stappen.map((st, i) => ({ id: `${i}` as const, label: `${i + 1}`, tip: t.code.stap(i + 1, st.titel) })),
                ...(les.code.idee.vragen?.length ? [{ id: 'vragen' as const, label: t.code.vragen }] : []),
              ]} />
              <Knop icoon="sluit" tip={t.werkplek.ladeSluiten} onClick={() => setLade(null)} />
            </div>
            <Meegroei className="cw-lade-rol">
              <div key={ideeKeuze} className="cw-lade-tekst" aria-live="polite"><CodeIdee les={les} verdieping={verdieping} keuze={ideeKeuze} /></div>
            </Meegroei>
          </motion.div>
        )}
        {hulpOpen && (
          <motion.div key="hulp" className="cw-lade" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={zacht}>
            <div className="cw-lade-kop">
              <h2>{t.code.werktHetNiet}</h2>
              <Knop icoon="sluit" tip={t.werkplek.ladeSluiten} onClick={() => setLade(null)} />
            </div>
            <Meegroei className="cw-lade-rol"><div className="cw-lade-tekst"><Hulp les={les} verdieping={verdieping} /></div></Meegroei>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {!eigen && knoppen.length > 0 && (
          <motion.div className="cw-schuifjes" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={zacht}>
            <div>
              {knoppen.map((k, i) => {
                const deel = (staat.waarden[i] - k.bereik[0]) / (k.bereik[1] - k.bereik[0])
                return (
                  <label key={k.regel} className="cw-schuif">
                    <span>{k.label}</span>
                    <input type="range" min={k.bereik[0]} max={k.bereik[1]} step={k.stap ?? 0.1} value={staat.waarden[i]} style={{ '--deel': deel } as CSSProperties}
                      onChange={(e) => staat.zetWaarde(i, Number(e.target.value))} />
                    <output>{pythonGetal(staat.waarden[i])}</output>
                  </label>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="cw-code">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={eigen ? 'eigen' : 'boek'} className="cw-code-vak"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
            {eigen
              ? <CodeEditor waarde={eigenCode} onWijzig={staat.zetEigen} gewijzigd={gewijzigd} fout={foutLijn} label={t.code.jouwVersieVan(les.code.bestand)} />
              : <CodeBeeld staat={staat} verdieping={verdieping} markeer={markeer} />}
          </motion.div>
        </AnimatePresence>
        <AnimatePresence>
          {eigen && foutLijn !== null && (
            <motion.p className="cw-fout" role="status" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={veer}>
              {t.werkplek.foutOpRegel(foutLijn)}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <Console />
      <AiVeld />
    </div>
  )
}

/** Als het niet werkt: hoe het hoort, wat je kunt nakijken, en de weg via Thonny. */
function Hulp({ les, verdieping }: { les: Les; verdieping: boolean }) {
  const b = useBordje()
  const verbonden = b.status !== 'niet-ondersteund' && b.status !== 'los' && b.status !== 'verbinden'
  return (
    <>
      <p><b>{t.code.zoHoortHet}</b> {verdieping && les.verwachting.verdieping ? les.verwachting.verdieping : les.verwachting.simpel}</p>
      <div>
        {les.probleemoplossing.map((p) => (
          <HulpRegel key={p.symptoom} kop={p.symptoom}><ul>{p.controleer.map((c) => <li key={c}>{c}</li>)}</ul></HulpRegel>
        ))}
        {b.status === 'los' && <HulpRegel kop={t.werkplek.verbindKop}><p>{t.esp.verbindUitleg}</p></HulpRegel>}
        <HulpRegel kop={t.werkplek.thonnyKop}>
          <ol>
            <li>{t.code.thonny1}</li>
            <li>{t.code.thonny2}</li>
            <li>{t.code.thonny3(les.code.bestand)}</li>
          </ol>
          {b.status === 'niet-ondersteund' && <p>{t.code.directKanOok}</p>}
          {verbonden && <p>{t.werkplek.verbreekUitleg} <Knop soort="zacht" onClick={() => void bordje.verbreek()}>{t.esp.verbreek}</Knop></p>}
        </HulpRegel>
      </div>
    </>
  )
}

/** Eén regel die openklapt; er staat er steeds maar één open. */
function HulpRegel({ kop, children }: { kop: string; children: ReactNode }) {
  return (
    <details name="code-hulp" className="uitklap">
      <summary>{kop}<Icoon naam="verder" /></summary>
      {children}
    </details>
  )
}

const STATUS = t.werkplek.status

/** Verbinden, Run, Stop en Opnieuw: altijd boven de code in beeld. */
export function RunKnoppen({ code }: { code: string }) {
  const b = useBordje()
  if (b.status === 'niet-ondersteund') {
    return <span className="cw-status cw-status--uit" title={t.werkplek.chromeTip}>{t.esp.nietOndersteund}</span>
  }
  const los = b.status === 'los' || b.status === 'verbinden'
  const draait = b.status === 'draait'
  return (
    <div className="cw-run">
      <AnimatePresence mode="popLayout" initial={false}>
        {!los && <motion.span key={b.status} className={`cw-status cw-status--${b.status}`}
          initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
          <i aria-hidden />{STATUS[b.status]}
        </motion.span>}
      </AnimatePresence>
      {los ? (
        <Knop soort="hoofd" icoon="usb" onClick={() => void bordje.verbind()} disabled={b.status === 'verbinden'}>
          <span>{t.esp.verbind} <span className="cw-lang">{t.esp.esp32}</span></span>
        </Knop>
      ) : (
        <>
          {draait && <Knop soort="zacht" icoon="opnieuw" tip={t.esp.opnieuwStarten} onClick={() => void bordje.run(code)} />}
          <Knop soort="hoofd" className={`cw-runknop${draait ? ' cw-runknop--stop' : ''}`} disabled={b.status === 'bezig'} onClick={() => void (draait ? bordje.stop() : bordje.run(code))}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={draait ? 'stop' : 'run'} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }} transition={veer}>
                <Icoon naam={draait ? 'stop' : 'run'} vol />{draait ? t.esp.stop : t.esp.runKort}
              </motion.span>
            </AnimatePresence>
          </Knop>
        </>
      )}
      <BordMelding />
    </div>
  )
}

/** Uitvoer van de ESP32: één regel als hij dicht is, en vanzelf open bij een fout. */
function Console() {
  const b = useBordje()
  const [open, setOpen] = useState(false)
  const doos = useRef<HTMLPreElement>(null)
  const laatste = b.uitvoer.at(-1)
  const fout = laatste?.soort === 'fout'
  const [vorigeFout, setVorigeFout] = useState(fout)
  if (fout !== vorigeFout) {
    setVorigeFout(fout)
    if (fout) setOpen(true)
  }
  useEffect(() => {
    const el = doos.current
    if (el && open) el.scrollTop = el.scrollHeight
  }, [b.uitvoer, open])
  if (b.status === 'niet-ondersteund') return null

  const laatsteRegel = laatste?.tekst.trim().split('\n').at(-1) ?? ''
  return (
    <div className={`cw-console${open ? ' open' : ''}${fout ? ' is-fout' : ''}`}>
      <div className="cw-console-kop">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <Icoon naam="verder" />
          <span>{t.esp.uitvoer}</span>
          {!open && laatsteRegel && (
            <motion.span key={b.uitvoer.length + laatsteRegel} className={`cw-console-laatste u-${laatste!.soort}`}
              initial={{ opacity: 0.35 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
              {laatsteRegel}
            </motion.span>
          )}
        </button>
        {open && b.uitvoer.length > 0 && <Knop onClick={bordje.wis}>{t.esp.wis}</Knop>}
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: 168 }} exit={{ height: 0 }} transition={zacht} style={{ overflow: 'hidden' }}>
            <pre ref={doos} aria-live="polite">
              {b.uitvoer.length === 0
                ? <span className="leeg">{t.esp.leeg}</span>
                : b.uitvoer.map((u, i) => <span key={i} className={`u-${u.soort}`}>{u.tekst}</span>)}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Het veld voor de AI-assistent. Doet nog niets: alleen om de plek en het gevoel te testen. */
function AiVeld() {
  const [tekst, setTekst] = useState('')
  const [melding, setMelding] = useState(false)
  useEffect(() => {
    if (!melding) return
    const timer = setTimeout(() => setMelding(false), 2600)
    return () => clearTimeout(timer)
  }, [melding])
  return (
    <div className="cw-ai-vak">
      <form className="cw-ai" onSubmit={(e) => { e.preventDefault(); if (tekst.trim()) setMelding(true) }}>
        <Icoon naam="vonk" />
        <input value={tekst} onChange={(e) => setTekst(e.target.value)} placeholder={t.werkplek.aiPlaceholder} aria-label={t.werkplek.aiLabel} />
        <Knop type="submit" soort="zacht" icoon="stuur" tip={t.werkplek.versturen} disabled={!tekst.trim()} />
      </form>
      <AnimatePresence>
        {melding && (
          <motion.span className="cw-ai-melding" initial={{ opacity: 0, y: 10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }} transition={veer}>
            {t.werkplek.aiKomt}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Terug naar het boek gooit jouw versie weg: eerst bevestigen. */
function TerugNaarBoek({ aangepast, onTerug }: { aangepast: boolean; onTerug(): void }) {
  const [zeker, setZeker] = useState(false)
  useEffect(() => {
    if (!zeker) return
    const timer = setTimeout(() => setZeker(false), 4000)
    return () => clearTimeout(timer)
  }, [zeker])
  return (
    zeker
      ? <Knop className="cw-gevaar" onClick={onTerug}>{t.code.gooiWeg}</Knop>
      : (
        <Knop icoon="opnieuw" tip={t.code.terugNaarBoek} aria-label={t.code.terugNaarBoek} onClick={() => (aangepast ? setZeker(true) : onTerug())}>
          <span className="cw-lang">{t.code.terugNaarBoek}</span>
        </Knop>
      )
  )
}
