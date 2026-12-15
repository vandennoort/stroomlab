import { describe, expect, it } from 'vitest'
import { halloLed } from '../taal/nl/lessen/2.1-hallo-led'
import { schuifregister } from '../taal/nl/lessen/2.4-schuifregister'
import { metWaarden, pythonGetal } from './speelknoppen'

describe('speelknoppen', () => {
  it('past code en knippertijd samen aan', () => {
    const les = metWaarden(halloLed, [0.2, 0.25])
    const regels = les.code.bron.split('\n')
    expect(regels[7]).toBe('    time.sleep(0.2)')
    expect(regels[9]).toBe('    time.sleep(0.25)')
    expect(les.gedrag).toMatchObject({ soort: 'knipper', aan: 0.2, uit: 0.25 })
    expect(halloLed.gedrag).toMatchObject({ aan: 1, uit: 0.5 })
  })
  it('vervangt ook het getal in het commentaar, en de wachttijd van het patroon', () => {
    const les = metWaarden(schuifregister, [80])
    expect(les.code.bron.split('\n')[35]).toContain('time.sleep_ms(80)  # Wait 80 milliseconds')
    expect(les.gedrag).toMatchObject({ soort: 'patroon', stapMs: 80 })
  })
  it('laat de les ongemoeid zonder wijziging', () => {
    expect(metWaarden(halloLed, [])).toBe(halloLed)
    expect(pythonGetal(0.30000000000000004)).toBe('0.3')
  })
})
