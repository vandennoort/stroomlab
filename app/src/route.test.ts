import { describe, expect, it } from 'vitest'
import { leesRoute } from './route'

describe('adressen', () => {
  it('opent een les bij een stap', () => {
    expect(leesRoute('#/les/2.1-hallo-led')).toEqual({ naam: 'les', id: '2.1-hallo-led', deel: null })
    expect(leesRoute('#/les/2.1-hallo-led/code')).toEqual({ naam: 'les', id: '2.1-hallo-led', deel: 'code' })
  })

  it('brengt stappen die er niet meer zijn naar hun nieuwe plek', () => {
    expect(leesRoute('#/les/2.1-hallo-led/snappen')).toMatchObject({ deel: 'bouwen' })
    expect(leesRoute('#/les/2.1-hallo-led/verder')).toMatchObject({ deel: 'code' })
  })

  it('opent de adressen van de prototypes als gewone les', () => {
    expect(leesRoute('#/proto/2.4-schuifregister')).toEqual({ naam: 'les', id: '2.4-schuifregister', deel: null })
    expect(leesRoute('#/proto/a/2.4-schuifregister')).toEqual({ naam: 'les', id: '2.4-schuifregister', deel: null })
    expect(leesRoute('#/proto')).toEqual({ naam: 'overzicht' })
  })
})
