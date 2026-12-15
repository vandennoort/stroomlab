/**
 * De code-werkplek: één component voor alles rond de code.
 *   boven  een vaste balk: Boek | Jouw versie, "Hoe werkt het?", "Werkt het niet?", status en Run/Stop
 *   midden de code (boek: lezen met uitleg per regel; jouw versie: een echte editor)
 *   onder  de uitvoer van de ESP32 (ingeklapt) en het veld voor de AI-assistent
 * Geen scrollen buiten de code zelf.
 */
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { bordje, useBordje } from '../bordje/bordje'
import { CodeBeeld, CodeIdeeBlok } from './delen'
import { CodeEditor } from './CodeEditor'
import type { LesStaat } from './staat'
import { foutRegel, gewijzigdeRegels } from '../model/eigenCode'
import { pythonGetal } from '../model/speelknoppen'
import type { Les } from '../model/types'
import { t } from '../taal'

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
  const [ideeStap, setIdeeStap] = useState<number | null>(null)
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
  const markeer = !eigen && ideeOpen && ideeStap !== null ? les.code.idee?.stappen[ideeStap]?.regels : undefined

  return (
    <div className={`cw${eigen ? ' cw--eigen' : ''}`}>
      <div className="cw-balk">
        <Segment
          waarde={eigen ? 'eigen' : 'boek'}
          opties={[{ id: 'boek', label: t.code.uitHetBoek }, { id: 'eigen', label: t.code.jouwVersie, stip: gewijzigd.size > 0 }]}
          onKies={(v) => staat.zetVersie(v as 'boek' | 'eigen')}
        />
        {!eigen && les.code.idee && (
          <motion.button className={`cw-knop-licht${ideeOpen ? ' aan' : ''}`} whileTap={{ scale: 0.95 }} onClick={() => setLade(ideeOpen ? null : 'idee')} aria-expanded={ideeOpen} title={t.code.hoeWerktHet}>
            <span className="cw-i" aria-hidden>i</span> <span className="cw-lang">{t.code.hoeWerktHet}</span>
          </motion.button>
        )}
        {eigen && <TerugNaarBoek aangepast={gewijzigd.size > 0} onTerug={staat.naarBoek} />}
        <motion.button className={`cw-knop-licht${hulpOpen ? ' aan' : ''}`} whileTap={{ scale: 0.95 }} onClick={() => setLade(hulpOpen ? null : 'hulp')} aria-expanded={hulpOpen} aria-label={t.code.werktHetNiet} title={t.code.werktHetNiet}>
          <span className="cw-i cw-i--hulp" aria-hidden>?</span> <span className="cw-lang">{t.code.werktHetNiet}</span>
        </motion.button>
        <span className="cw-ruimte" />
        <RunKnoppen code={staat.actieveCode} />
      </div>

      <AnimatePresence initial={false}>
        {!eigen && ideeOpen && les.code.idee && (
          <motion.div className="cw-idee" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={zacht}>
            <div className="cw-idee-binnen">
              <CodeIdeeBlok les={les} verdieping={verdieping} gekozen={ideeStap} onKies={setIdeeStap} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {hulpOpen && (
          <motion.div className="cw-idee" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={zacht}>
            <div className="cw-idee-binnen"><Hulp les={les} verdieping={verdieping} /></div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {!eigen && knoppen.length > 0 && (
          <motion.div className="cw-schuifjes" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={zacht}>
            {knoppen.map((k, i) => (
              <label key={k.regel} className="cw-schuif">
                <span>{k.label}</span>
                <input type="range" min={k.bereik[0]} max={k.bereik[1]} step={k.stap ?? 0.1} value={staat.waarden[i]}
                  onChange={(e) => staat.zetWaarde(i, Number(e.target.value))} />
                <motion.output key={staat.waarden[i]} initial={{ scale: 1.25, color: 'var(--stroom)' }} animate={{ scale: 1, color: 'var(--let-op)' }} transition={veer}>
                  {pythonGetal(staat.waarden[i])}
                </motion.output>
              </label>
            ))}
            {knoppen.some((k, i) => staat.waarden[i] !== k.waarde) && (
              <button className="cw-tekstknop" onClick={staat.herstelWaarden}>{t.code.zoalsInBoek}</button>
            )}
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
    <div className="cw-hulp">
      <p><b>{t.code.zoHoortHet}</b> {verdieping && les.verwachting.verdieping ? les.verwachting.verdieping : les.verwachting.simpel}</p>
      {les.probleemoplossing.map((p) => (
        <div key={p.symptoom}>
          <h3>{p.symptoom}</h3>
          <ul>{p.controleer.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
      ))}
      {b.status === 'los' && (
        <div>
          <h3>{t.werkplek.verbindKop}</h3>
          <p>{t.esp.verbindUitleg}</p>
        </div>
      )}
      <div>
        <h3>{t.werkplek.thonnyKop}</h3>
        <ol>
          <li>{t.code.thonny1}</li>
          <li>{t.code.thonny2}</li>
          <li>{t.code.thonny3(les.code.bestand)}</li>
        </ol>
        {b.status === 'niet-ondersteund' && <p>{t.code.directKanOok}</p>}
        {verbonden && <p>{t.werkplek.verbreekUitleg} <button className="cw-hulp-knop" onClick={() => void bordje.verbreek()}>{t.esp.verbreek}</button></p>}
      </div>
    </div>
  )
}

/** Een segment met een glijdend blokje onder de gekozen optie. */
export function Segment({ waarde, opties, onKies, klein }: {
  waarde: string
  opties: { id: string; label: string; stip?: boolean }[]
  onKies(id: string): void
  klein?: boolean
}) {
  const id = useId()
  return (
    <div className={`cw-segment${klein ? ' cw-segment--klein' : ''}`} role="radiogroup">
      {opties.map((o) => (
        <button key={o.id} role="radio" aria-checked={waarde === o.id} className={waarde === o.id ? 'actief' : ''} onClick={() => onKies(o.id)}>
          {waarde === o.id && <motion.span layoutId={id} className="cw-segment-blok" transition={veer} />}
          <span className="cw-segment-label">{o.label}{o.stip && <i className="cw-stip" aria-label={t.code.aangepast} />}</span>
        </button>
      ))}
    </div>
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
        <motion.button layout className="cw-hoofdknop" whileTap={{ scale: 0.95 }} onClick={() => void bordje.verbind()} disabled={b.status === 'verbinden'}>
          <UsbIcoon /> <span>{t.esp.verbind} <span className="cw-lang">{t.esp.esp32}</span></span>
        </motion.button>
      ) : (
        <>
          <AnimatePresence initial={false}>
            {draait && (
              <motion.button key="opnieuw" className="cw-rondknop" title={t.esp.opnieuwStarten} aria-label={t.esp.opnieuwStarten}
                initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={veer}
                whileTap={{ rotate: -180, scale: 0.9 }} onClick={() => void bordje.run(code)}>
                <svg viewBox="0 0 24 24" aria-hidden><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5" /></svg>
              </motion.button>
            )}
          </AnimatePresence>
          <motion.button layout className={`cw-hoofdknop${draait ? ' cw-hoofdknop--stop' : ''}`} whileTap={{ scale: 0.95 }}
            disabled={b.status === 'bezig'} onClick={() => void (draait ? bordje.stop() : bordje.run(code))}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={draait ? 'stop' : 'run'} className="cw-hoofdknop-inhoud"
                initial={{ opacity: 0, scale: 0.5, rotate: -90 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.5, rotate: 90 }} transition={veer}>
                {draait
                  ? <><svg viewBox="0 0 24 24" aria-hidden><rect x="6" y="6" width="12" height="12" rx="2" /></svg> {t.esp.stop}</>
                  : <><svg viewBox="0 0 24 24" aria-hidden><path d="M8 5.5v13l11-6.5z" /></svg> {t.esp.runKort}</>}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </>
      )}
      <AnimatePresence>
        {b.melding && (
          <motion.div className="cw-melding" role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={veer}>
            <span>{b.melding}</span>
            <button onClick={bordje.sluitMelding} aria-label={t.werkplek.meldingSluiten}>×</button>
          </motion.div>
        )}
      </AnimatePresence>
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
      <button className="cw-console-kop" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <motion.span className="cw-console-pijl" animate={{ rotate: open ? 90 : 0 }} transition={veer} aria-hidden>›</motion.span>
        <span>{t.esp.uitvoer}</span>
        {!open && laatsteRegel && (
          <motion.span key={b.uitvoer.length + laatsteRegel} className={`cw-console-laatste u-${laatste!.soort}`}
            initial={{ opacity: 0.35 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            {laatsteRegel}
          </motion.span>
        )}
        {open && b.uitvoer.length > 0 && <span className="cw-console-wis" role="button" tabIndex={0} onClick={(e) => { e.stopPropagation(); bordje.wis() }}>{t.esp.wis}</span>}
      </button>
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
        <span className="cw-ai-vonk" aria-hidden>✦</span>
        <input value={tekst} onChange={(e) => setTekst(e.target.value)} placeholder={t.werkplek.aiPlaceholder} aria-label={t.werkplek.aiLabel} />
        <motion.button type="submit" className="cw-ai-stuur" disabled={!tekst.trim()} whileTap={{ scale: 0.9 }} aria-label={t.werkplek.versturen}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h13M13 6l6 6-6 6" /></svg>
        </motion.button>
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
    <AnimatePresence mode="popLayout" initial={false}>
      {zeker ? (
        <motion.button key="zeker" className="cw-knop-licht cw-knop-gevaar" onClick={onTerug} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
          {t.code.gooiWeg}
        </motion.button>
      ) : (
        <motion.button key="terug" className="cw-knop-licht" onClick={() => (aangepast ? setZeker(true) : onTerug())} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          ↺ {t.code.terugNaarBoek}
        </motion.button>
      )}
    </AnimatePresence>
  )
}

function UsbIcoon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M12 3v14M12 3l-2.5 3M12 3l2.5 3M7 10v2.5l5 3M17 8v3l-5 3" /><circle cx="12" cy="19" r="2" />
    </svg>
  )
}
