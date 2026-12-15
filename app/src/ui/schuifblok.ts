import { useLayoutEffect, useRef } from 'react'

/**
 * Het blok dat naar de gekozen knop schuift. Zet `houder` op het element om de knoppen, `blok` op een
 * lege span erin, en `data-actief="true"` op de gekozen knop. Is er niets gekozen, dan vervaagt het blok.
 * De beweging zelf is CSS; hier wordt alleen gemeten.
 */
export function useSchuifblok<H extends HTMLElement>(actief: string | null) {
  const houder = useRef<H>(null)
  const blok = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const h = houder.current
    const b = blok.current
    if (!h || !b) return
    const zet = (direct: boolean) => {
      const el = h.querySelector<HTMLElement>('[data-actief="true"]')
      if (!el) { b.style.opacity = '0'; return }
      // Verschijnt het blok net, of verandert de maat van de balk: meteen goed, niet erheen schuiven.
      const spring = direct || b.style.opacity !== '1'
      if (spring) b.style.transition = 'none'
      b.style.opacity = '1'
      b.style.width = `${el.offsetWidth}px`
      b.style.height = `${el.offsetHeight}px`
      b.style.translate = `${el.offsetLeft}px ${el.offsetTop}px`
      if (spring) { void b.offsetWidth; b.style.transition = '' }
    }
    zet(false)
    let eerste = true
    const ro = new ResizeObserver(() => { if (eerste) eerste = false; else zet(true) })
    ro.observe(h)
    // De tekst wordt breder of smaller als het lettertype binnen is.
    let weg = false
    void document.fonts?.ready.then(() => { if (!weg) zet(true) })
    return () => { weg = true; ro.disconnect() }
  }, [actief])
  return { houder, blok }
}
