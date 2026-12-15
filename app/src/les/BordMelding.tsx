import { AnimatePresence, motion } from 'motion/react'
import { bordje, useBordje } from '../bordje/bordje'
import { t } from '../taal'
import { Knop } from '../ui/Knop'

/** Een melding van de verbinding met de ESP32 (poort bezet, kabel los), onder de knop waar hij bij hoort. */
export function BordMelding() {
  const b = useBordje()
  if (b.status === 'niet-ondersteund') return null
  return (
    <AnimatePresence>
      {b.melding && (
        <motion.div className="cw-melding" role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ type: 'spring', stiffness: 420, damping: 34 }}>
          <span>{b.melding}</span>
          <Knop icoon="sluit" aria-label={t.werkplek.meldingSluiten} onClick={bordje.sluitMelding} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
