import { describe, expect, it } from 'vitest'
import { foutRegel, gewijzigdeRegels } from './eigenCode'

const BOEK = 'import time\n\nwhile True:\n    led.value(1)\n    time.sleep(1)\n'

describe('gewijzigde regels', () => {
  it('niets veranderd: geen markering', () => {
    expect([...gewijzigdeRegels(BOEK, BOEK)]).toEqual([])
  })

  it('een veranderd getal markeert alleen die regel', () => {
    expect([...gewijzigdeRegels(BOEK, BOEK.replace('sleep(1)', 'sleep(0.2)'))]).toEqual([5])
  })

  it('een ingevoegde regel schuift de rest niet mee', () => {
    const eigen = BOEK.replace('while True:\n', 'while True:\n    print("aan")\n')
    expect([...gewijzigdeRegels(BOEK, eigen)]).toEqual([4])
  })

  it('spaties aan het eind tellen niet als verandering', () => {
    expect([...gewijzigdeRegels(BOEK, BOEK.replace('while True:', 'while True:   '))]).toEqual([])
  })
})

describe('foutregel', () => {
  it('haalt het regelnummer uit een Traceback van de raw REPL', () => {
    expect(foutRegel('Traceback (most recent call last):\n  File "<stdin>", line 7, in <module>\nNameError: name \'ld\' isn\'t defined')).toBe(7)
  })

  it('neemt de laatste regel over jouw code als de fout dieper zit', () => {
    const fout = 'Traceback (most recent call last):\n  File "<stdin>", line 9, in <module>\n  File "<stdin>", line 3, in knipper\nTypeError: x'
    expect(foutRegel(fout)).toBe(3)
  })

  it('geen regelnummer: null', () => {
    expect(foutRegel('KeyboardInterrupt:')).toBeNull()
  })
})
