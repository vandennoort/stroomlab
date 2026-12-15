import { useEffect, useRef } from 'react'

/**
 * Eén tooltip voor de hele pagina. Elk element met `data-tip` krijgt hem, met `data-toets` erbij als er
 * een sneltoets is. De eerste laat even op zich wachten; daarna schuift hij direct mee naar de volgende.
 * Op een aanraakscherm kun je niet aanwijzen: daar staat de naam van een knop zonder tekst er even bij
 * als je hem aantikt.
 */
export function Tips() {
  const doos = useRef<HTMLDivElement>(null)
  const tekst = useRef<HTMLSpanElement>(null)
  const toets = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = doos.current
    if (!el || !tekst.current || !toets.current) return
    let wacht: ReturnType<typeof setTimeout> | undefined
    let warmTot = 0
    /** Geopend door een tik: dan sluit hij vanzelf, niet doordat de vinger of de focus weggaat. */
    let doorTik = false
    const open = () => el.dataset.open === 'true'
    const sluit = () => {
      clearTimeout(wacht)
      if (open()) warmTot = performance.now() + 300
      el.dataset.open = 'false'
      doorTik = false
    }
    const toon = (bij: HTMLElement) => {
      if (!bij.isConnected || !bij.dataset.tip) return
      // Staat de naam er al, dan voegt de tip niets toe.
      if (bij.innerText.trim() === bij.dataset.tip) return
      tekst.current!.textContent = bij.dataset.tip
      toets.current!.textContent = bij.dataset.toets ?? ''
      toets.current!.hidden = !bij.dataset.toets
      const r = bij.getBoundingClientRect()
      const x = Math.max(8, Math.min(innerWidth - el.offsetWidth - 8, r.left + r.width / 2 - el.offsetWidth / 2))
      const onder = r.bottom + 8
      const y = onder + el.offsetHeight > innerHeight - 8 ? r.top - el.offsetHeight - 8 : onder
      // Net nog open: erheen schuiven. Anders op zijn plek verschijnen.
      el.dataset.schuif = String(open() || performance.now() < warmTot)
      el.style.translate = `${Math.round(x)}px ${Math.round(y)}px`
      void el.offsetWidth
      el.dataset.open = 'true'
    }
    const doel = (e: Event) => (e.target instanceof Element ? e.target.closest<HTMLElement>('[data-tip]') : null)
    let huidig: HTMLElement | null = null
    const over = (e: PointerEvent) => {
      const bij = e.pointerType === 'touch' ? null : doel(e)
      if (bij === huidig) return
      huidig = bij
      clearTimeout(wacht)
      if (!bij) { sluit(); return }
      wacht = setTimeout(() => toon(bij), open() || performance.now() < warmTot ? 0 : 400)
    }
    const tik = (e: PointerEvent) => {
      const bij = e.pointerType === 'touch' ? doel(e) : null
      if (!bij?.matches('.k') || bij.innerText.trim()) return
      toon(bij)
      doorTik = true
      toets.current!.hidden = true
      wacht = setTimeout(sluit, 1200)
    }
    const focus = (e: FocusEvent) => { const bij = doel(e); if (bij?.matches(':focus-visible')) toon(bij) }
    const neer = () => sluit()
    const weg = () => { if (!doorTik) sluit() }
    document.addEventListener('pointerover', over)
    document.addEventListener('pointerdown', neer)
    document.addEventListener('pointerup', tik)
    document.documentElement.addEventListener('pointerleave', weg)
    document.addEventListener('focusin', focus)
    document.addEventListener('focusout', weg)
    document.addEventListener('keydown', neer)
    return () => {
      clearTimeout(wacht)
      document.removeEventListener('pointerover', over)
      document.removeEventListener('pointerdown', neer)
      document.removeEventListener('pointerup', tik)
      document.documentElement.removeEventListener('pointerleave', weg)
      document.removeEventListener('focusin', focus)
      document.removeEventListener('focusout', weg)
      document.removeEventListener('keydown', neer)
    }
  }, [])
  // De knop zelf heeft al een naam; voor schermlezers zou dit dubbel zijn.
  return <div ref={doos} className="tip" data-open="false" aria-hidden><span ref={tekst} /><kbd ref={toets} className="toets" /></div>
}
