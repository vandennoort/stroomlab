/**
 * De ESP32 in de kopbalk: rustig, want hier gaat het om bouwen. Niet verbonden is het een knop om te
 * verbinden; daarna zie je de status en kun je de code starten of stoppen. Bij de stap Code staat de
 * grote Run-knop (RunKnoppen), en dan is dit weg.
 */
import { AnimatePresence, motion } from 'motion/react'
import { bordje, useBordje } from '../bordje/bordje'
import { t } from '../taal'
import { Knop } from '../ui/Knop'
import { BordMelding } from './BordMelding'

export function EspStatus({ code }: { code: string }) {
  const b = useBordje()
  if (b.status === 'niet-ondersteund') return <span className="esp esp--tekst" data-tip={t.werkplek.chromeTip}><i /><span className="lp-lang">{t.esp.nietOndersteund}</span></span>
  const los = b.status === 'los' || b.status === 'verbinden'
  const draait = b.status === 'draait'
  return (
    <div className="esp-vak">
      {los ? (
        <Knop className={`esp esp--${b.status}`} tip={t.esp.verbindTip} aria-label={b.status === 'verbinden' ? undefined : t.esp.verbindTip}
          disabled={b.status === 'verbinden'} onClick={() => void bordje.verbind()}>
          <i aria-hidden /><span className="lp-lang">{b.status === 'verbinden' ? t.werkplek.status.verbinden : `${t.esp.verbind} ${t.esp.esp32}`}</span>
        </Knop>
      ) : (
        <>
          <span className={`esp esp--tekst esp--${b.status}`} role="status"><i aria-hidden />
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={b.status} className="lp-lang" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.18 }}>
                {t.werkplek.status[b.status]}
              </motion.span>
            </AnimatePresence>
          </span>
          <Knop icoon={draait ? 'stop' : 'run'} tip={draait ? t.esp.stop : t.esp.runKort} disabled={b.status === 'bezig'} onClick={() => void (draait ? bordje.stop() : bordje.run(code))} />
        </>
      )}
      <BordMelding />
    </div>
  )
}
