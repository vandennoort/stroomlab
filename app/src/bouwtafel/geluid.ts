/**
 * Kleine geluidjes, live gemaakt met Web Audio (geen bestanden). Zacht en kort: een klik als iets
 * vastzit, een akkoordje als de kring sluit.
 */
let ctx: AudioContext | null = null
let aan = true

export function geluidAan(ja: boolean) {
  aan = ja
  if (!ja) zoemer(null)
}

function context() {
  if (!aan) return null
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function toon(freq: number, start: number, duur: number, volume = 0.08, type: OscillatorType = 'sine') {
  const c = context()
  if (!c) return
  const t = c.currentTime + start
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(volume, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + duur)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + duur + 0.02)
}

/** Het "klik" van een pootje dat in het breadboard schiet. */
export function klik(toonhoogte = 0) {
  const c = context()
  if (!c) return
  const t = c.currentTime
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.03), c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3
  const bron = c.createBufferSource()
  bron.buffer = buf
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 2600 + toonhoogte * 300
  filter.Q.value = 3
  const g = c.createGain()
  g.gain.value = 0.5
  bron.connect(filter).connect(g).connect(c.destination)
  bron.start(t)
  toon(880 + toonhoogte * 60, 0, 0.06, 0.025, 'triangle')
}

export function goed() {
  toon(660, 0, 0.12, 0.06)
  toon(990, 0.07, 0.18, 0.05)
}

export function fout() {
  toon(220, 0, 0.14, 0.06, 'triangle')
  toon(196, 0.08, 0.16, 0.05, 'triangle')
}

/** De kring is gesloten: een opgaand akkoordje. */
export function kring() {
  ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => toon(f, i * 0.07, 0.5 - i * 0.05, 0.05))
}

// ── De zoemer ─────────────────────────────────────────────────────────────────

let zoem: { o: OscillatorNode; g: GainNode } | null = null

/**
 * Laat de zoemer klinken op deze toonhoogte, of zet hem stil (null). Een blokgolf, zacht en door een
 * filter, zodat het op een zoemer lijkt maar niet schril wordt. Blijft klinken tot de volgende aanroep.
 */
export function zoemer(freq: number | null) {
  const c = freq ? context() : ctx
  if (!c) return
  const t = c.currentTime
  if (!freq) {
    if (zoem) {
      zoem.g.gain.setTargetAtTime(0, t, 0.01)
      const oud = zoem
      setTimeout(() => oud.o.stop(), 80)
      zoem = null
    }
    return
  }
  if (!zoem) {
    const o = c.createOscillator()
    const filter = c.createBiquadFilter()
    const g = c.createGain()
    o.type = 'square'
    filter.type = 'lowpass'
    filter.frequency.value = 3200
    g.gain.setValueAtTime(0, t)
    o.connect(filter).connect(g).connect(c.destination)
    o.start(t)
    zoem = { o, g }
  }
  zoem.o.frequency.setValueAtTime(freq, t)
  zoem.g.gain.setTargetAtTime(0.03, t, 0.005)
}
