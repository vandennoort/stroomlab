/** Kleurhulpjes voor de lessen met een ledstrip: kleuren als getal 0xRRGGBB, zodat een `Geheugen` ze kan bewaren. */

/** 0xRRGGBB → '#rrggbb'. */
export function hex(kleur: number): string {
  return `#${(kleur & 0xffffff).toString(16).padStart(6, '0')}`
}

/** (r, g, b), elk 0–255 → 0xRRGGBB. */
export function rgb(r: number, g: number, b: number): number {
  return (r << 16) | (g << 8) | b
}

/** Zoals `(random.randint(0, 255), random.randint(0, 255), random.randint(0, 255))`. */
export function willekeurigeKleur(): number {
  const kanaal = () => Math.floor(Math.random() * 256)
  return rgb(kanaal(), kanaal(), kanaal())
}

/** Precies `hsl_to_rgb(h, s, l)` uit les 6.5, met dezelfde afronding (`int()` kapt af). */
export function hslNaarRgb(h: number, s: number, l: number): number {
  const tint = (p: number, q: number, t: number) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  let r = l, g = l, b = l
  if (s !== 0) {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = tint(p, q, h + 1 / 3)
    g = tint(p, q, h)
    b = tint(p, q, h - 1 / 3)
  }
  return rgb(Math.trunc(r * 255), Math.trunc(g * 255), Math.trunc(b * 255))
}
