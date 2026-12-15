/**
 * De verbinding met de echte ESP32 via USB (Web Serial, Chrome/Edge/Brave op de laptop).
 * Eén verbinding voor de hele app: hij blijft staan als je van les of deel wisselt.
 */
import { useSyncExternalStore } from 'react'
import { Repl, type ReplStatus, type UitvoerSoort } from './repl'

export type BordjeStatus = 'niet-ondersteund' | 'los' | 'verbinden' | 'verbonden' | 'bezig' | 'draait'

export interface Uitvoer { soort: UitvoerSoort; tekst: string }

interface Stand {
  status: BordjeStatus
  uitvoer: Uitvoer[]
  /** Een melding voor de gebruiker als er iets misging (verbinden, geen antwoord …). */
  melding: string | null
  /** Hoeveel keer er code is gestart sinds verbinden. */
  runs: number
}

const MAX_TEKENS = 20000

let stand: Stand = {
  status: typeof navigator !== 'undefined' && navigator.serial ? 'los' : 'niet-ondersteund',
  uitvoer: [],
  melding: null,
  runs: 0,
}
const luisteraars = new Set<() => void>()
const zet = (s: Partial<Stand>) => { stand = { ...stand, ...s }; for (const l of luisteraars) l() }

let poort: SerialPort | null = null
let schrijver: WritableStreamDefaultWriter<Uint8Array> | null = null
let lezer: ReadableStreamDefaultReader<Uint8Array> | null = null
let repl: Repl | null = null
let versturen = false
let wachtend: string | null = null
const encoder = new TextEncoder()

function voegToe(tekst: string, soort: UitvoerSoort) {
  if (!tekst) return
  const lijst = [...stand.uitvoer]
  const laatste = lijst[lijst.length - 1]
  if (laatste && laatste.soort === soort) lijst[lijst.length - 1] = { soort, tekst: laatste.tekst + tekst }
  else lijst.push({ soort, tekst })
  // Niet eindeloos groeien bij een programma dat blijft printen.
  let totaal = lijst.reduce((n, u) => n + u.tekst.length, 0)
  while (totaal > MAX_TEKENS && lijst.length) {
    const eerste = lijst[0]
    const weg = Math.min(eerste.tekst.length, totaal - MAX_TEKENS)
    if (weg >= eerste.tekst.length) lijst.shift()
    else lijst[0] = { ...eerste, tekst: eerste.tekst.slice(weg) }
    totaal -= weg
  }
  zet({ uitvoer: lijst })
}

function vertaalFout(e: unknown): string | null {
  const naam = e instanceof DOMException ? e.name : ''
  const bericht = e instanceof Error ? e.message : String(e)
  if (naam === 'NotFoundError') return null // geen poort gekozen: niets aan de hand
  if (naam === 'NetworkError' || naam === 'InvalidStateError' || /open/i.test(bericht))
    return 'De poort is bezet. Staat Thonny nog open? Sluit Thonny (of klik daar op Stop) en probeer het opnieuw.'
  return bericht
}

async function leesLus(p: SerialPort) {
  const decoder = new TextDecoder()
  while (p.readable && poort === p) {
    lezer = p.readable.getReader()
    try {
      for (;;) {
        const { value, done } = await lezer.read()
        if (done) break
        if (value) repl?.ontvang(decoder.decode(value, { stream: true }))
      }
    } catch {
      break // kabel eruit of poort dicht
    } finally {
      lezer.releaseLock()
      lezer = null
    }
  }
  if (poort === p) await opruimen('De verbinding met de ESP32 is verbroken. Zit de USB-kabel er nog in?')
}

async function opruimen(melding: string | null) {
  const p = poort
  poort = null
  repl = null
  try { await lezer?.cancel() } catch { /* al weg */ }
  try { schrijver?.releaseLock() } catch { /* al weg */ }
  schrijver = null
  try { await p?.close() } catch { /* al dicht */ }
  zet({ status: navigator.serial ? 'los' : 'niet-ondersteund', melding })
}

export const bordje = {
  async verbind() {
    if (!navigator.serial || poort) return
    zet({ status: 'verbinden', melding: null })
    try {
      const p = await navigator.serial.requestPort()
      await p.open({ baudRate: 115200 })
      // DTR en RTS gelijk houden: dan reset of blokkeert het auto-reset-circuit van de ESP32 niet.
      try { await p.setSignals({ dataTerminalReady: false, requestToSend: false }) } catch { /* niet elke ESP32-variant */ }
      poort = p
      schrijver = p.writable!.getWriter()
      repl = new Repl(
        async (t) => { await schrijver?.write(encoder.encode(t)) },
        {
          uitvoer: voegToe,
          status: (s: ReplStatus) => zet({ status: s === 'vrij' ? 'verbonden' : s }),
        },
      )
      zet({ status: 'verbonden', uitvoer: [], runs: 0 })
      void leesLus(p)
    } catch (e) {
      await opruimen(vertaalFout(e))
    }
  },

  async verbreek() {
    if (!poort) return
    await repl?.verlaat()
    await opruimen(null)
  },

  async run(code: string) {
    if (!repl) return
    // Komt er nieuwe code terwijl de vorige nog verstuurd wordt (snel schuiven)? Dan die daarna.
    if (versturen) { wachtend = code; return }
    versturen = true
    try {
      let volgende: string | null = code
      while (volgende !== null && repl) {
        wachtend = null
        zet({ melding: null, runs: stand.runs + 1 })
        voegToe(stand.uitvoer.length ? '\n' : '', 'info')
        await repl.run(volgende)
        volgende = wachtend
      }
    } catch (e) {
      zet({ melding: e instanceof Error ? e.message + ' Druk op de RST-knop van de ESP32, of haal de kabel er even uit.' : String(e) })
    } finally {
      versturen = false
      wachtend = null
    }
  },

  async stop() { await repl?.stop() },

  wis() { zet({ uitvoer: [] }) },
}

if (typeof navigator !== 'undefined' && navigator.serial) {
  navigator.serial.addEventListener('disconnect', (e) => {
    if ((e.target as SerialPort) === poort) void opruimen('De ESP32 is losgekoppeld.')
  })
}

export function useBordje(): Stand {
  return useSyncExternalStore(
    (l) => { luisteraars.add(l); return () => { luisteraars.delete(l) } },
    () => stand,
  )
}
