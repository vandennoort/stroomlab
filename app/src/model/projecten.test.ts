/**
 * Spelletjes en projecten (hoofdstuk 6): doet het nagebootste programma wat de code doet?
 * Een programma onthoudt zijn toestand tussen de tikken, dus elke test loopt de tikken in volgorde af.
 */
import { describe, expect, it } from 'vitest'
import { MODULES } from '../hardware/modules'
import { IR_TOETSEN } from '../hardware/sensoren'
import { LESSEN } from '../lessen'
import { fruitpiano } from '../taal/nl/lessen/6.1-fruitpiano'
import { stromendLicht } from '../taal/nl/lessen/6.2-stromend-licht'
import { theremin } from '../taal/nl/lessen/6.3-theremin'
import { parkeerhulp } from '../taal/nl/lessen/6.4-parkeerhulp'
import { kleurverloop } from '../taal/nl/lessen/6.5-kleurverloop'
import { dobbelsteen } from '../taal/nl/lessen/6.6-dobbelsteen'
import { raadHetGetal } from '../taal/nl/lessen/6.7-raad-het-getal'
import { plantenwachter } from '../taal/nl/lessen/6.8-plantenwachter'
import { analyseer } from './netten'
import { krijgtStroom, toestandVoor, uitvoerVan } from './simulatie'
import type { Les } from './types'
import { indelingVan, moduleHoek } from '../weergave/geometrie'

/** Een les die je tik voor tik laat lopen; sensoren en knoppen kun je onderweg veranderen. */
function loop(origineel: Les, sensoren: Record<string, number> = {}) {
  // Een eigen kopie: de simulatie onthoudt het programmageheugen per les.
  const les = { ...origineel }
  const s = new Map(Object.entries(sensoren))
  const ingedrukt = new Set<string>()
  let stap = 0
  const tik = () => {
    const t = toestandVoor(les, 'code', stap++, ingedrukt, s)
    const a = analyseer(les, t)
    return { t, a, uitvoer: uitvoerVan(les, a, 'code') }
  }
  const tot = (n: number) => {
    let r = tik()
    while (stap <= n) r = tik()
    return r
  }
  return { tik, tot, s, ingedrukt, get stap() { return stap } }
}

const regels = (t: ReturnType<typeof toestandVoor>, id: string) => (t.beeld.get(id) as { regels?: string[] } | undefined)?.regels

describe('hoofdstuk 6 — controles', () => {
  it.each([fruitpiano, stromendLicht, theremin, parkeerhulp, kleurverloop, dobbelsteen, raadHetGetal, plantenwachter])(
    'les $nummer heeft geen fouten of waarschuwingen',
    (les) => expect(analyseer(les).controles.filter((c) => c.niveau !== 'ok')).toEqual([]),
  )
})

describe('6.1 — fruitpiano', () => {
  const tik = (l: ReturnType<typeof loop>, toets: number, teller: number) => {
    l.s.set('fruit1.toets', toets)
    l.s.set('fruit1.toetsTeller', teller)
    return l.tik()
  }
  it('fruit aanraken speelt de noot van die pin, kort', () => {
    const l = loop(fruitpiano, { 'fruit1.toets': -1, 'fruit1.toetsTeller': 0 })
    expect(l.tik().t.toon).toBeNull()
    const r = tik(l, 4, 1)
    expect(r.t.toon).toBe(392)
    expect(r.uitvoer).toContain('4 80')
    l.tot(10)
    expect(l.tik().t.toon).toBeNull()
    expect(tik(l, 7, 2).t.toon).toBe(523)
  })
  it('zonder draad naar het fruit gebeurt er niets', () => {
    const zonderDraad = { ...fruitpiano, onderdelen: fruitpiano.onderdelen.filter((o) => o.id !== 'f5') }
    const l = loop(zonderDraad, { 'fruit1.toets': -1, 'fruit1.toetsTeller': 0 })
    l.tik()
    expect(tik(l, 4, 1).t.toon).toBeNull()
    expect(tik(l, 3, 2).t.toon).toBe(349)
  })
})

describe('6.2 — stromend licht', () => {
  const lit = (t: ReturnType<typeof toestandVoor>) => {
    const pixels = (t.beeld.get('strip1') as { pixels: string[] }).pixels
    return pixels.findIndex((p) => p !== '#000000')
  }
  it('vrij: heen; obstakel: terug (pas bij de volgende ronde)', () => {
    const l = loop(stromendLicht, { 'obst1.obstakel': 0 })
    expect([0, 1, 2].map(() => lit(l.tik().t))).toEqual([0, 1, 2])
    l.s.set('obst1.obstakel', 1)
    l.tot(7)
    expect([0, 1, 2].map(() => lit(l.tik().t))).toEqual([7, 6, 5])
  })
})

describe('6.3 — lichttheremin', () => {
  it('eerst 5 s ijken met de LED aan, dan een toon die met het licht verandert', () => {
    const l = loop(theremin, { 'ldr1.licht': 20 })
    expect(l.tik().t.hoog.has('IO26')).toBe(true)
    l.s.set('ldr1.licht', 80)
    l.tot(30)
    l.s.set('ldr1.licht', 40)
    const na = l.tot(51).t
    expect(na.hoog.has('IO26')).toBe(false)
    const toonDonker = na.toon
    l.s.set('ldr1.licht', 70)
    const toonLicht = l.tik().t.toon
    expect(toonDonker).not.toBeNull()
    expect(toonLicht).not.toBeNull()
    expect(toonDonker).not.toEqual(toonLicht)
  })
  it('op het lichtste ijkpunt blijft de zoemer stil (pitch > 50), op het donkerste piept hij het hoogst', () => {
    const l = loop(theremin, { 'ldr1.licht': 20 })
    l.tik()
    l.s.set('ldr1.licht', 80)
    l.tot(30)
    expect(l.tot(55).t.toon).toBeNull()
    l.s.set('ldr1.licht', 20)
    expect(l.tik().t.toon).toBe(6000)
  })
  it('zonder ijken (het licht verandert niet) deelt de code door 0', () => {
    const l = loop(theremin, { 'ldr1.licht': 50 })
    expect(l.tot(55).uitvoer.join('\n')).toContain('ZeroDivisionError')
  })
})

describe('6.4 — parkeerhulp', () => {
  const piepjes = (afstand: number) => {
    const l = loop(parkeerhulp, { 'us1.afstand': afstand })
    let n = 0
    let vorig = false
    for (let i = 0; i < 60; i++) {
      const aan = l.tik().t.hoog.has('IO14')
      if (aan && !vorig) n++
      vorig = aan
    }
    return n
  }
  it('dichterbij piept vaker', () => {
    expect(piepjes(5)).toBeGreaterThan(piepjes(30))
    expect(piepjes(30)).toBeGreaterThan(piepjes(150))
  })
  it('het scherm toont de afstand', () => {
    expect(regels(loop(parkeerhulp, { 'us1.afstand': 42 }).tot(6).t, 'lcd1')?.[0]).toContain('42')
  })
})

describe('6.5 — kleurverloop', () => {
  it('de draaiknop kiest de kleur', () => {
    const kleur = (stand: number) => (loop(kleurverloop, { 'pot1.stand': stand }).tik().t.beeld.get('strip1') as { pixels: string[] }).pixels[0]
    expect(kleur(0)).toBe('#ff0000')
    expect(kleur(50)).not.toBe(kleur(0))
  })
})

describe('6.6 — dobbelsteen', () => {
  it('rolt tot je drukt; dan blijft het getal staan', () => {
    const l = loop(dobbelsteen)
    const getoond = new Set<number>()
    for (let i = 0; i < 40; i++) getoond.add(l.tik().t.chips.get('ic1')!)
    expect(getoond.size).toBeGreaterThan(1)
    l.ingedrukt.add('knop1')
    l.tik()
    l.ingedrukt.delete('knop1')
    const vast = new Set<number>()
    for (let i = 0; i < 20; i++) vast.add(l.tik().t.chips.get('ic1')!)
    expect(vast.size).toBe(1)
  })
})

describe('6.7 — raad het getal', () => {
  it('te hoog en te laag maken het bereik kleiner', () => {
    const l = loop(raadHetGetal, { 'ir1.toets': -1, 'ir1.toetsTeller': 0 })
    const punt = Number(l.tik().uitvoer[0])
    let teller = 0
    const druk = (toets: string) => {
      l.s.set('ir1.toets', IR_TOETSEN.indexOf(toets))
      l.s.set('ir1.toetsTeller', ++teller)
      return l.tik()
    }
    const gok = (n: number) => {
      for (const c of String(n)) druk(c)
      return druk('+')
    }
    const hoog = Math.min(99, punt + 1)
    if (hoog !== punt) expect(regels(gok(hoog).t, 'lcd1')?.join(' ')).toContain(`${hoog}`)
    const r = gok(punt)
    expect(regels(r.t, 'lcd1')?.join(' ')).toMatch(/GAME OVER/i)
  })
})

describe('6.8 — plantenwachter', () => {
  it('de knop zet de pomp aan, bij de volgende ronde van 2 seconden', () => {
    const l = loop(plantenwachter)
    expect(krijgtStroom(l.tot(5).a, 'p1')).toBe(false)
    l.ingedrukt.add('knop1')
    l.tik()
    l.ingedrukt.delete('knop1')
    expect(l.tik().uitvoer).toContain('stop')
    const r = l.tot(21)
    expect(r.uitvoer).toContain('rotate')
    expect(krijgtStroom(r.a, 'p1')).toBe(true)
  })
  it('het scherm wisselt tussen vocht/licht en temperatuur', () => {
    const l = loop(plantenwachter)
    expect(regels(l.tot(21).t, 'lcd1')?.[0]).toMatch(/^(Temp|Moisture)/)
    const a = regels(l.tot(21).t, 'lcd1')![0].split(':')[0]
    const b = regels(l.tot(41).t, 'lcd1')![0].split(':')[0]
    expect(a).not.toBe(b)
  })
})

describe('modules naast het bord', () => {
  it.each(LESSEN.filter((l) => l.onderdelen.filter((o) => o.type === 'module').length > 1).map((l) => [l.nummer, l] as const))(
    'les %s: de modules liggen niet over elkaar',
    (_, les) => {
      const ind = indelingVan(les)
      const vakken = les.onderdelen.flatMap((o) => (o.type === 'module' ? [{ ...moduleHoek(o.model, ind), def: MODULES[o.model] }] : []))
      for (const [i, a] of vakken.entries()) {
        for (const b of vakken.slice(i + 1)) {
          const overlapt = a.y < b.y + b.def.hoogte && b.y < a.y + a.def.hoogte && a.kolom < b.kolom + b.def.breedte && b.kolom < a.kolom + a.def.breedte
          expect(overlapt, `${a.def.naam} en ${b.def.naam}`).toBe(false)
        }
      }
    },
  )
})
