/**
 * Controles die voor elk bouwbestand gelden: verwijzingen naar regels en onderdelen moeten kloppen.
 * Fouten hierin zie je anders pas als iemand de les opent.
 */
import { describe, expect, it } from 'vitest'
import { LESSEN } from '../lessen'
import { pythonGetal } from './speelknoppen'
import { analyseer } from './netten'

/** Lessen waarin een waarschuwing juist de bedoeling is (de les laat zien wat er misgaat). */
const MET_WAARSCHUWING = new Set(['5.1'])

describe.each(LESSEN.map((l) => [l.nummer, l] as const))('bouwbestand %s', (nummer, les) => {
  const regels = les.code.bron.split('\n')
  const bestaat = (r: number) => r >= 1 && r <= regels.length && regels[r - 1].trim() !== ''

  it('heeft geen fouten, en alleen bedoelde waarschuwingen', () => {
    const niveaus = analyseer(les).controles.map((c) => c.niveau)
    expect(niveaus).not.toContain('fout')
    if (!MET_WAARSCHUWING.has(nummer)) expect(analyseer(les).controles.filter((c) => c.niveau !== 'ok')).toEqual([])
  })

  it('plaatst elk onderdeel in precies één bouwstap', () => {
    const geplaatst = les.bouwstappen.flatMap((s) => s.plaats)
    expect([...geplaatst].sort()).toEqual(les.onderdelen.map((o) => o.id).sort())
  })

  it('verwijst alleen naar regels met code', () => {
    // Een idee-stap mag een blok aanwijzen met een lege regel erin; een annotatie hoort bij echte code.
    expect(les.code.annotaties.flatMap((a) => a.regels).filter((r) => !bestaat(r))).toEqual([])
    expect((les.code.idee?.stappen ?? []).flatMap((s) => s.regels).filter((r) => r < 1 || r > regels.length)).toEqual([])
  })

  it('zet speelknoppen op een regel waar hun waarde staat', () => {
    for (const k of les.code.speelknoppen ?? []) {
      expect(bestaat(k.regel)).toBe(true)
      expect(regels[k.regel - 1]).toContain(pythonGetal(k.waarde))
    }
  })

  it('koppelt annotaties alleen aan pinnen die in de schakeling gebruikt worden', () => {
    const gebruikt = new Set(les.onderdelen.flatMap((o) => (o.type === 'draad' ? [o.van, o.naar] : [])))
    for (const a of les.code.annotaties) {
      for (const k of a.koppeling ?? []) if (k !== 'stroompad') expect(gebruikt).toContain(k)
    }
  })
})
