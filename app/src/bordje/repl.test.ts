import { describe, expect, it } from 'vitest'
import { Repl, type UitvoerSoort } from './repl'

/** Een nagebootste ESP32 met MicroPython, net genoeg om het raw-REPL-protocol te spelen. */
function nepBordje(gedrag: (code: string, stuur: (s: string) => void) => 'klaar' | 'blijft') {
  const uit: { tekst: string; soort: UitvoerSoort }[] = []
  const statussen: string[] = []
  let raw = false, code = '', draait = false
  let repl: Repl
  const stuur = (s: string) => setTimeout(() => repl.ontvang(s), 1)
  const einde = (fout = '') => { draait = false; stuur('\x04' + fout + '\x04>') }
  repl = new Repl(async (t) => {
    for (const c of t) {
      if (c === '\x03') { if (draait) einde('Traceback (most recent call last):\r\nKeyboardInterrupt: \r\n'); code = ''; continue }
      if (c === '\x01') { raw = true; code = ''; stuur('raw REPL; CTRL-B to exit\r\n>'); continue }
      if (c === '\x02') { raw = false; continue }
      if (!raw) continue
      if (c === '\x04') {
        if (!code) { stuur('MPY: soft reboot\r\nraw REPL; CTRL-B to exit\r\n>'); continue }
        const c2 = code; code = ''; draait = true
        stuur('OK')
        if (gedrag(c2, stuur) === 'klaar') setTimeout(() => einde(), 5)
        continue
      }
      code += c
    }
  }, { uitvoer: (tekst, soort) => uit.push({ tekst, soort }), status: (s) => statussen.push(s) })
  return { repl: () => repl, uit, statussen }
}

const wacht = (ms: number) => new Promise((r) => setTimeout(r, ms))

describe('raw REPL', () => {
  it('voert code uit en geeft de uitvoer door', async () => {
    const b = nepBordje((code, stuur) => { expect(code).toContain('print'); stuur('hallo\r\nwereld\r\n'); return 'klaar' })
    await b.repl().run('print("hallo")\nprint("wereld")\n')
    await wacht(40)
    const tekst = b.uit.filter((u) => u.soort === 'uit').map((u) => u.tekst).join('')
    expect(tekst).toBe('hallo\nwereld\n')
    expect(b.uit.at(-1)).toEqual({ tekst: 'Klaar.\n', soort: 'info' })
    expect(b.statussen).toEqual(['bezig', 'draait', 'vrij'])
  })

  it('stopt een programma dat blijft lopen, zonder foutmelding', async () => {
    const b = nepBordje((_, stuur) => { stuur('00000001\r\n'); return 'blijft' })
    await b.repl().run('while True:\n    pass\n')
    await wacht(20)
    expect(b.repl().draait).toBe(true)
    // Ook zonder print zie je dat de code op het bordje staat.
    expect(b.uit[0]).toEqual({ tekst: 'De code staat op je ESP32 en draait.\n', soort: 'info' })
    await b.repl().stop()
    expect(b.repl().draait).toBe(false)
    expect(b.uit.some((u) => u.soort === 'fout')).toBe(false)
    expect(b.uit.at(-1)?.tekst).toBe('Gestopt.\n')
  })

  it('toont een foutmelding uit Python', async () => {
    const b = nepBordje(() => 'blijft')
    await b.repl().run('x = 1/0\n')
    b.repl().ontvang('\x04Traceback (most recent call last):\r\nZeroDivisionError: divide by zero\r\n\x04>')
    await wacht(10)
    expect(b.uit.at(-1)).toEqual({ tekst: 'Traceback (most recent call last):\nZeroDivisionError: divide by zero\n', soort: 'fout' })
  })

  it('een nieuwe run stopt eerst de vorige', async () => {
    const b = nepBordje((code, stuur) => { stuur(code.includes('A') ? 'A\r\n' : 'B\r\n'); return 'blijft' })
    await b.repl().run('print("A")\n')
    await b.repl().run('print("B")\n')
    await wacht(20)
    const tekst = b.uit.filter((u) => u.soort === 'uit').map((u) => u.tekst).join('')
    expect(tekst).toBe('A\nB\n')
  })
})
