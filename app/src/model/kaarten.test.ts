/**
 * Elk onderdeel uit de kit heeft een complete kaart: teksten, een speeltuin en een tekening waarin elk
 * herkenpunt een plek heeft. "Gebruikt in" moet kloppen met wat er echt in de lessen zit.
 */
import { describe, expect, it } from 'vitest'
import { KAARTEN, KIT, gebruiktIn } from '../kaarten'
import { SPEELTUINEN, TEKENINGEN } from '../kaarten/demos'
import { PUNTEN } from '../kaarten/demos/KitTekening'
import { LESSEN } from '../lessen'

describe.each(KIT.map((k) => [k.sleutel, k] as const))('kaart %s', (sleutel, kit) => {
  const kaart = KAARTEN[sleutel]
  it('bestaat, met dezelfde naam en soort als in de kit', () => {
    expect(kaart).toBeDefined()
    expect([kaart.sleutel, kaart.naam, kaart.soort]).toEqual([sleutel, kit.naam, kit.soort])
  })
  it('heeft een speeltuin en een tekening', () => {
    expect(SPEELTUINEN[sleutel]).toBeDefined()
    expect(TEKENINGEN[sleutel]).toBeDefined()
  })
  it('geeft elk herkenpunt een plek in de tekening', () => {
    const punten = PUNTEN[sleutel]
    if (punten) expect(Object.keys(punten).sort()).toEqual(kaart.herkennen.map((h) => h.id).sort())
  })
  it('heeft vragen met een juist antwoord dat bestaat', () => {
    expect(kaart.vragen.length).toBeGreaterThanOrEqual(2)
    for (const v of kaart.vragen) expect(v.opties[v.juist]).toBeDefined()
  })
  it('noemt precies de lessen waarin het onderdeel zit', () => {
    expect([...kaart.inHandleiding].sort()).toEqual(gebruiktIn(sleutel, LESSEN).map((l) => l.nummer).sort())
  })
})
