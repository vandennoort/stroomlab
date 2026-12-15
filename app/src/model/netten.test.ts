import { describe, expect, it } from 'vitest'
import { halloLed } from '../taal/nl/lessen/2.1-hallo-led'
import { LESSEN } from '../lessen'
import { kleurcode } from '../hardware/onderdelen'
import { analyseer } from './netten'
import type { Les } from './types'

describe('les 2.1 — Hallo, LED!', () => {
  const a = analyseer(halloLed)

  it('heeft geen fouten of waarschuwingen', () => {
    expect(a.controles.filter((c) => c.niveau !== 'ok')).toEqual([])
  })

  it('berekent drie netten: IO26, tussen weerstand en LED, en GND', () => {
    expect(a.netten.map((n) => n.naam).sort()).toEqual(['GND', 'IO26', 'Net 1'].sort())
    expect(a.netVan.get('r1.b')).toBe(a.netVan.get('led1.anode'))
    expect(a.netVan.get('led1.kathode')?.naam).toBe('GND')
    expect(a.netVan.get('r1.a')?.naam).toBe('IO26')
  })

  it('vindt het stroompad IO26 → r1 → led1 → GND', () => {
    const pad = a.stroompaden[0]
    expect(pad.stappen.map((s) => (s.soort === 'net' ? s.net.naam : s.onderdeel.id))).toEqual([
      'IO26', 'r1', 'Net 1', 'led1', 'GND',
    ])
  })
})

describe('controles', () => {
  const met = (wijzig: (l: Les) => void): Les => {
    const kopie = structuredClone(halloLed)
    wijzig(kopie)
    return kopie
  }

  it('LED verkeerd om → geen gesloten kring', () => {
    const les = met((l) => {
      const led = l.onderdelen.find((o) => o.id === 'led1')!
      if (led.type === 'led') led.pootjes = { anode: 'f25', kathode: 'f26' }
    })
    expect(analyseer(les).controles.some((c) => c.bericht.includes('Geen gesloten kring'))).toBe(true)
  })

  it('beide LED-pootjes in dezelfde kolom → kortgesloten', () => {
    const les = met((l) => {
      const led = l.onderdelen.find((o) => o.id === 'led1')!
      if (led.type === 'led') led.pootjes = { anode: 'f26', kathode: 'g26' }
    })
    expect(analyseer(les).controles.some((c) => c.bericht.includes('led1 is kortgesloten'))).toBe(true)
  })

  it('dubbel bezet gaatje, onbestaand gaatje en rail-tussenruimte', () => {
    const les = met((l) => {
      const r = l.onderdelen.find((o) => o.id === 'r1')!
      if (r.type === 'weerstand') r.pootjes = { a: 'f26', b: 'z99' as never }
      const d = l.onderdelen.find((o) => o.id === 'd3')!
      if (d.type === 'draad') d.van = 'onder-:26'
    })
    const berichten = analyseer(les).controles.map((c) => c.bericht).join('\n')
    expect(berichten).toContain('dubbel bezet')
    expect(berichten).toContain('geen geldig aansluitpunt')
    expect(berichten).toContain('geen gaatje bij kolom 26')
  })
})

describe('alle lessen', () => {
  it.each(LESSEN.map((l) => [l.nummer, l] as const))('les %s is foutloos', (_, les) => {
    expect(analyseer(les).controles.filter((c) => c.niveau === 'fout')).toEqual([])
  })
})

it('kleurcode 220 Ω = rood rood zwart zwart bruin', () => {
  expect(kleurcode(220)).toEqual(['rood', 'rood', 'zwart', 'zwart', 'bruin'])
  expect(kleurcode(10_000)).toEqual(['bruin', 'zwart', 'zwart', 'rood', 'bruin'])
})
