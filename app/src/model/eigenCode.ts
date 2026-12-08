/**
 * Jouw versie van de code: wat is er anders dan in het boek, en waar zit een fout?
 * Puur en zonder React, zodat het te testen is.
 */

/**
 * De regelnummers (vanaf 1) in `eigen` die niet in het boek staan: nieuw of veranderd.
 * Een gewone regel-diff (langste gemeenschappelijke reeks), zodat een ingevoegde regel niet alle
 * regels eronder als "veranderd" markeert.
 */
export function gewijzigdeRegels(boek: string, eigen: string): Set<number> {
  const a = regels(boek)
  const b = regels(eigen)
  // lcs[i][j] = lengte van de langste gemeenschappelijke reeks van a[i..] en b[j..]
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])

  const anders = new Set<number>()
  let i = 0, j = 0
  while (j < b.length) {
    if (i < a.length && a[i] === b[j]) { i++; j++ }
    else if (i < a.length && lcs[i + 1][j] >= lcs[i][j + 1]) i++
    else { anders.add(j + 1); j++ }
  }
  return anders
}

function regels(code: string): string[] {
  return code.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n').map((r) => r.trimEnd())
}

/**
 * Het regelnummer uit een MicroPython-foutmelding, als die over jouw code gaat.
 * De code gaat via de raw REPL naar het bordje, dus de fout noemt `File "<stdin>", line 7`.
 * Bij een fout in een geïmporteerde module telt de laatste regel die over `<stdin>` gaat.
 */
export function foutRegel(fout: string): number | null {
  const treffers = [...fout.matchAll(/File "<stdin>", line (\d+)/g)]
  const laatste = treffers.at(-1)
  return laatste ? Number(laatste[1]) : null
}
