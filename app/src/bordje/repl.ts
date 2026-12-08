/**
 * Praten met MicroPython via de "raw REPL", zoals Thonny en mpremote dat ook doen.
 *
 * Het protocol in het kort:
 *   Ctrl-C Ctrl-C  stopt wat er draait
 *   Ctrl-A         naar de raw REPL  → "raw REPL; CTRL-B to exit\r\n>"
 *   Ctrl-D (leeg)  soft reset, schone lei → "soft reboot\r\n … raw REPL; CTRL-B to exit\r\n>"
 *   code + Ctrl-D  voer uit → "OK", dan de uitvoer, Ctrl-D, de foutmelding, Ctrl-D, ">"
 *
 * Deze klasse weet niets van USB: ze krijgt tekst binnen via `ontvang` en schrijft via `schrijf`.
 * Zo is ze te testen met een nagebootst bordje.
 */

export type UitvoerSoort = 'uit' | 'fout' | 'info'
export type ReplStatus = 'vrij' | 'bezig' | 'draait'

export interface ReplEvents {
  uitvoer(tekst: string, soort: UitvoerSoort): void
  status(s: ReplStatus): void
}

const PROMPT = 'raw REPL; CTRL-B to exit\r\n>'
const CTRL_A = '\x01', CTRL_B = '\x02', CTRL_C = '\x03', CTRL_D = '\x04'

const pauze = (ms: number) => new Promise((r) => setTimeout(r, ms))

export class ReplFout extends Error {}

export class Repl {
  private buffer = ''
  /** Waar zitten we in het antwoord op een run? */
  private fase: 'stil' | 'uit' | 'fout' | 'einde' = 'stil'
  private foutTekst = ''
  private gestopt = false
  private wachter: { marker: string; klaar(tekst: string): void } | null = null
  private eindeWachters: (() => void)[] = []
  private bezig = false

  private schrijf: (tekst: string) => Promise<void>
  private events: ReplEvents

  constructor(schrijf: (tekst: string) => Promise<void>, events: ReplEvents) {
    this.schrijf = schrijf
    this.events = events
  }

  /** Alles wat het bordje stuurt komt hier binnen. */
  ontvang(stuk: string) {
    this.buffer += stuk
    this.verwerk()
  }

  private verwerk() {
    // Wacht iemand op een vast stukje tekst (prompt, "OK")?
    if (this.wachter) {
      const i = this.buffer.indexOf(this.wachter.marker)
      if (i < 0) return
      const voor = this.buffer.slice(0, i)
      this.buffer = this.buffer.slice(i + this.wachter.marker.length)
      const w = this.wachter
      this.wachter = null
      w.klaar(voor)
    }

    while (this.buffer) {
      if (this.fase === 'uit') {
        const i = this.buffer.indexOf(CTRL_D)
        const tekst = i < 0 ? this.buffer : this.buffer.slice(0, i)
        if (tekst) this.events.uitvoer(tekst.replace(/\r\n/g, '\n'), 'uit')
        if (i < 0) { this.buffer = ''; return }
        this.buffer = this.buffer.slice(i + 1)
        this.fase = 'fout'
        this.foutTekst = ''
      } else if (this.fase === 'fout') {
        const i = this.buffer.indexOf(CTRL_D)
        if (i < 0) { this.foutTekst += this.buffer; this.buffer = ''; return }
        this.foutTekst += this.buffer.slice(0, i)
        this.buffer = this.buffer.slice(i + 1)
        this.fase = 'einde'
      } else if (this.fase === 'einde') {
        const i = this.buffer.indexOf('>')
        if (i < 0) return
        this.buffer = this.buffer.slice(i + 1)
        this.klaar()
      } else return
    }
  }

  private klaar() {
    const fout = this.foutTekst.replace(/\r\n/g, '\n').trim()
    this.fase = 'stil'
    if (this.gestopt) this.events.uitvoer('Gestopt.\n', 'info')
    else if (fout) this.events.uitvoer(fout + '\n', 'fout')
    else this.events.uitvoer('Klaar.\n', 'info')
    this.gestopt = false
    this.events.status('vrij')
    for (const w of this.eindeWachters.splice(0)) w()
  }

  private tot(marker: string, ms: number): Promise<string> {
    return new Promise((klaar, mis) => {
      const t = setTimeout(() => { this.wachter = null; mis(new ReplFout(`Geen antwoord van het bordje (wachtte op ${JSON.stringify(marker)}).`)) }, ms)
      this.wachter = { marker, klaar: (s) => { clearTimeout(t); klaar(s) } }
      this.verwerk()
    })
  }

  get draait() { return this.fase !== 'stil' }

  /** Stop wat er draait (Ctrl-C) en wacht tot het bordje weer vrij is. */
  async stop() {
    if (!this.draait) return
    this.gestopt = true
    const vrij = new Promise<void>((r) => this.eindeWachters.push(r))
    await this.schrijf(CTRL_C)
    const t = await Promise.race([vrij.then(() => true), pauze(1500).then(() => false)])
    if (!t) {
      // Het bordje reageert niet netjes: forceer een schone start bij de volgende run.
      this.fase = 'stil'
      this.gestopt = false
      this.events.status('vrij')
    }
  }

  /**
   * Voer code uit op het bordje. Begint met een schone lei (soft reset), zodat er niets van een
   * vorige run blijft hangen. Komt terug zodra de code draait; uitvoer komt via de events.
   */
  async run(code: string) {
    if (this.bezig) return
    this.bezig = true
    try {
      if (this.draait) await this.stop()
      this.events.status('bezig')
      this.buffer = ''
      this.fase = 'stil'
      // Stop alles (ook een main.py die al liep) en ga naar de raw REPL.
      await this.schrijf('\r' + CTRL_C + CTRL_C)
      await pauze(60)
      this.buffer = ''
      await this.schrijf('\r' + CTRL_A)
      await this.tot(PROMPT, 2500)
      // Soft reset: schone lei.
      await this.schrijf(CTRL_D)
      await this.tot('soft reboot', 2500)
      await this.tot(PROMPT, 4000)
      // De code in stukjes, zodat de buffer van het bordje niet overloopt.
      const bron = code.replace(/\r\n/g, '\n')
      for (let i = 0; i < bron.length; i += 256) {
        await this.schrijf(bron.slice(i, i + 256))
        await pauze(8)
      }
      await this.schrijf(CTRL_D)
      await this.tot('OK', 2500)
      // Laat zien dat het gelukt is, ook als de code zelf niets print (zoals een knipperlicht).
      this.events.uitvoer('De code staat op je ESP32 en draait.\n', 'info')
      this.fase = 'uit'
      this.events.status('draait')
      this.verwerk()
    } catch (e) {
      this.fase = 'stil'
      this.events.status('vrij')
      throw e
    } finally {
      this.bezig = false
    }
  }

  /** Netjes uit de raw REPL, zodat Thonny of een terminal daarna gewoon werkt. */
  async verlaat() {
    try { await this.stop(); await this.schrijf(CTRL_B) } catch { /* poort is al weg */ }
  }
}
