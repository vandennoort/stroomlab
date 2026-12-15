import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/** Een vak dat vloeiend meegroeit met zijn inhoud, in plaats van te verspringen. De beweging is CSS. */
export function Meegroei({ className, children }: { className?: string; children: ReactNode }) {
  const binnen = useRef<HTMLDivElement>(null)
  const [hoogte, setHoogte] = useState<number>()
  useLayoutEffect(() => {
    const el = binnen.current
    if (!el) return
    const ro = new ResizeObserver(() => setHoogte(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return <div className={`meegroei${className ? ` ${className}` : ''}`} style={{ height: hoogte }}><div ref={binnen}>{children}</div></div>
}
