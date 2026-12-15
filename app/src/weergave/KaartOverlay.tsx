/**
 * Een onderdeelkaart over de les heen. Je blijft in de les: sluiten (kruisje, Escape of ernaast
 * klikken) brengt je terug bij precies wat je aan het doen was.
 */
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef } from 'react'
import { KAARTEN, gebruiktIn } from '../kaarten'
import { LESSEN } from '../lessen'
import { t } from '../taal'
import type { Voortgang } from '../voortgang'
import { Kaart } from './Kaart'
import './kaartoverlay.css'

interface Props {
  /** Sleutel van de kaart, of `null` als er niets open is. */
  sleutel: string | null
  voortgang: Voortgang
  wijzig(f: (v: Voortgang) => Voortgang): void
  onSluit(): void
}

export function KaartOverlay({ sleutel, ...rest }: Props) {
  return <AnimatePresence>{sleutel && KAARTEN[sleutel] && <Venster key={sleutel} sleutel={sleutel} {...rest} />}</AnimatePresence>
}

function Venster({ sleutel, voortgang, wijzig, onSluit }: Props & { sleutel: string }) {
  const doos = useRef<HTMLDialogElement>(null)
  const kaart = KAARTEN[sleutel]
  useEffect(() => {
    const d = doos.current
    if (d && !d.open) d.showModal()
    return () => d?.close()
  }, [])
  // Vaste functie: de les eronder hertekent bij elke tik van de code, en de quiz wacht op deze.
  const begrijp = useCallback(() => wijzig((v) => (v.begrepen.includes(sleutel) ? v : { ...v, begrepen: [...v.begrepen, sleutel] })), [wijzig, sleutel])
  return (
    <motion.dialog ref={doos} className="ko" aria-label={kaart.naam}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
      // Escape: zelf sluiten, zodat de uitloop nog te zien is.
      onCancel={(e) => { e.preventDefault(); onSluit() }}
      // De sneltoetsen van de les en de tafel (pijltjes, Enter, Escape) gelden hier niet.
      onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); onSluit() } }}
      onClick={(e) => { if (e.target === e.currentTarget) onSluit() }}>
      <motion.div className="ko-venster" tabIndex={-1}
        initial={{ y: 36, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}>
        <button className="ko-sluit" autoFocus onClick={onSluit} aria-label={t.kaart.sluiten}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <div className="ko-inhoud">
          <Kaart kaart={kaart} lessen={gebruiktIn(kaart.type, LESSEN)} verdieping={voortgang.verdieping}
            begrepen={voortgang.begrepen.includes(sleutel)}
            onVerdieping={(aan) => wijzig((v) => ({ ...v, verdieping: aan }))}
            onBegrepen={begrijp} />
        </div>
      </motion.div>
    </motion.dialog>
  )
}
