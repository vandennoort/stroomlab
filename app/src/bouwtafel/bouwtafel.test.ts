import { describe, expect, it } from 'vitest'
import { halloLed } from '../taal/nl/lessen/2.1-hallo-led'
import { drukknop } from '../taal/nl/lessen/5.1-drukknop'
import { schuifregister } from '../taal/nl/lessen/2.4-schuifregister'
import { analyseer, volleToestand } from '../model/netten'
import type { Les } from '../model/types'
import { draadBanen, draadBoog, draadLijn, punt3d } from './ruimte'
import { stroomLijnen } from './stroomlijnen'
import { puntKort, steekplan } from './instructies'

/** Doorgang zonder 3D-model: recht van gaatje naar gaatje. */
const kaal = (les: Les) => (o: Les['onderdelen'][number], van: string, naar: string) => {
  if (o.type === 'draad') {
    const lijn = draadLijn(punt3d(o.van, les.bordKolom), punt3d(o.naar, les.bordKolom))
    return van === 'van' ? lijn : lijn.reverse()
  }
  const punten = Object.fromEntries(
    Object.entries('pootjes' in o ? o.pootjes : {}).map(([k, v]) => [k, punt3d(v, les.bordKolom)]),
  )
  return [punten[van], punten[naar]].filter(Boolean)
}

describe('stroomlijnen', () => {
  it('2.1: van IO26 door weerstand en LED naar GND, langs de echte draden', () => {
    const analyse = analyseer(halloLed)
    const [lijn] = stroomLijnen(analyse, kaal(halloLed), halloLed.bordKolom ?? 22)
    expect(lijn.sleutel).toBe('IO26')
    expect(lijn.punten.length).toBeGreaterThan(40)
    expect(lijn.punten[0].distanceTo(punt3d('esp32:IO26'))).toBeLessThan(1e-6)
    expect(lijn.punten.at(-1)!.distanceTo(punt3d('esp32:GND'))).toBeLessThan(1e-6)
    expect(lijn.mA).toBeGreaterThan(4)
    // Ergens hoog in de lucht: de boog van een draad.
    expect(Math.max(...lijn.punten.map((p) => p.y))).toBeGreaterThan(3)
  })

  it('5.1 en 2.4 geven ook lijnen, met een begin en eind', () => {
    for (const les of [drukknop, schuifregister]) {
      const lijnen = stroomLijnen(analyseer(les, volleToestand(les)), kaal(les), les.bordKolom ?? 22)
      expect(lijnen.length).toBeGreaterThan(0)
      for (const l of lijnen) expect(l.punten.length).toBeGreaterThan(3)
    }
  })
})

describe('instructies', () => {
  it('zegt per onderdeel waar elk pootje in moet', () => {
    expect(steekplan(halloLed.onderdelen[0])).toEqual([
      { punt: 'f26', soort: 'anode', wat: 'lange poot (+)' },
      { punt: 'f25', soort: 'kathode', wat: 'korte poot (−)' },
    ])
    expect(steekplan(drukknop.onderdelen[0]).map((s) => s.punt)).toEqual(['e25', 'f25', 'e27', 'f27'])
  })
  it('geeft gaatjes een korte naam', () => {
    expect(puntKort('onder-:25')).toBe('onder − · 25')
    expect(puntKort('esp32:IO26')).toBe('IO26')
    expect(puntKort('f26')).toBe('f26')
  })
})

describe('draadbanen', () => {
  it('geen twee draden raken elkaar, ook niet de acht uitgangen van 2.4', () => {
    for (const les of [halloLed, schuifregister, drukknop]) {
      const draden = les.onderdelen.filter((o) => o.type === 'draad')
      const banen = draadBanen(draden, les.bordKolom)
      const bogen = draden.map((d) => draadBoog(punt3d(d.van, les.bordKolom), punt3d(d.naar, les.bordKolom), banen.get(d.id)).getPoints(60))
      for (let i = 0; i < bogen.length; i++) {
        for (let j = i + 1; j < bogen.length; j++) {
          const min = Math.min(...bogen[i].flatMap((a) => bogen[j].map((b) => a.distanceTo(b))))
          expect(min, `${les.id}: ${draden[i].id} en ${draden[j].id}`).toBeGreaterThan(0.36)
        }
      }
    }
  })
})
