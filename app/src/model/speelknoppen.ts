/**
 * Speelknoppen: getallen in de code die je met een schuifje kunt aanpassen. De code verandert mee,
 * en als de knop aan het gedrag hangt (knippertijd, wachttijd) de simulatie ook.
 */
import type { Les } from './types'

/** Een getal zoals je het in Python zou schrijven: 0.2, 1, 200. */
export function pythonGetal(n: number) {
  return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(3)))
}

/** De les met de waarden van de speelknoppen erin verwerkt (code én gedrag). */
export function metWaarden(les: Les, waarden: number[]): Les {
  const knoppen = les.code.speelknoppen ?? []
  if (!knoppen.length || knoppen.every((k, i) => waarden[i] === undefined || waarden[i] === k.waarde)) return les
  const regels = les.code.bron.split('\n')
  let gedrag = les.gedrag
  knoppen.forEach((k, i) => {
    const v = waarden[i] ?? k.waarde
    const oud = new RegExp(`(?<![\\w.])${pythonGetal(k.waarde).replace('.', '\\.')}(?![\\w.])`, 'g')
    regels[k.regel - 1] = regels[k.regel - 1].replace(oud, pythonGetal(v))
    if (k.gedrag && k.gedrag in gedrag) gedrag = { ...gedrag, [k.gedrag]: v } as typeof gedrag
  })
  return { ...les, gedrag, code: { ...les.code, bron: regels.join('\n') } }
}
