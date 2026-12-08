/**
 * De editor voor Jouw versie: CodeMirror 6 met Python-kleuring in de stijl van het codeblok.
 * Veranderde regels krijgen een streep in de kantlijn, de regel met een fout licht rood op.
 */
import { useEffect, useRef } from 'react'
import { basicSetup } from 'codemirror'
import { indentWithTab } from '@codemirror/commands'
import { python } from '@codemirror/lang-python'
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language'
import { EditorState, RangeSetBuilder, StateEffect, StateField } from '@codemirror/state'
import { Decoration, EditorView, keymap, type DecorationSet } from '@codemirror/view'
import { tags } from '@lezer/highlight'

interface Markeringen { gewijzigd: Set<number>; fout: number | null }

const zetMarkeringen = StateEffect.define<Markeringen>()

const regelVeranderd = Decoration.line({ class: 'cm-regel-anders' })
const regelFout = Decoration.line({ class: 'cm-regel-fout' })

const markeringVeld = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    deco = deco.map(tr.changes)
    for (const e of tr.effects) {
      if (!e.is(zetMarkeringen)) continue
      const { gewijzigd, fout } = e.value
      const b = new RangeSetBuilder<Decoration>()
      for (let n = 1; n <= tr.state.doc.lines; n++) {
        const regel = tr.state.doc.line(n)
        if (n === fout) b.add(regel.from, regel.from, regelFout)
        else if (gewijzigd.has(n)) b.add(regel.from, regel.from, regelVeranderd)
      }
      deco = b.finish()
    }
    return deco
  },
  provide: (f) => EditorView.decorations.from(f),
})

// Dezelfde kleuren als het codeblok "Uit het boek" (.py-* in les.css).
const kleuren = HighlightStyle.define([
  { tag: tags.comment, color: '#7b8494', fontStyle: 'italic' },
  { tag: [tags.string, tags.special(tags.string)], color: '#e6b673' },
  { tag: [tags.number, tags.bool, tags.null], color: '#7fd3c3' },
  { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword, tags.moduleKeyword, tags.operatorKeyword], color: '#c792ea' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#9ecbff' },
])

const thema = EditorView.theme({
  '&': { backgroundColor: '#15171b', color: '#e7e9ee', fontSize: '14.5px' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: "'JetBrains Mono', ui-monospace, monospace", lineHeight: '1.6' },
  '.cm-content': { padding: '8px 0', caretColor: '#ffd58a' },
  '.cm-cursor': { borderLeftColor: '#ffd58a', borderLeftWidth: '2px' },
  '.cm-gutters': { backgroundColor: '#15171b', color: '#5d636e', border: 'none' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: '#cfd3da' },
  '.cm-activeLine': { backgroundColor: '#1c1f25' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: '#2f3b52 !important' },
  '.cm-matchingBracket': { backgroundColor: '#2f3b52', outline: 'none' },
  '.cm-tooltip': { backgroundColor: '#1c1f25', border: '1px solid #262a31', color: '#e7e9ee' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: '#2f3b52', color: '#fff' },
  '.cm-panels': { backgroundColor: '#1c1f25', color: '#e7e9ee' },
}, { dark: true })

export function CodeEditor({ waarde, onWijzig, gewijzigd, fout, label }: {
  waarde: string
  onWijzig(code: string): void
  gewijzigd: Set<number>
  fout: number | null
  label: string
}) {
  const doos = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  // De laatste callback, zonder de editor opnieuw te bouwen.
  const wijzig = useRef(onWijzig)
  useEffect(() => { wijzig.current = onWijzig })

  // Eén keer bouwen; daarna alleen bijwerken.
  useEffect(() => {
    const v = new EditorView({
      parent: doos.current!,
      state: EditorState.create({
        doc: waarde,
        extensions: [
          basicSetup,
          keymap.of([indentWithTab]),
          indentUnit.of('    '),
          python(),
          syntaxHighlighting(kleuren),
          thema,
          // Het paneel is smal: lange regels afbreken in plaats van opzij schuiven.
          EditorView.lineWrapping,
          markeringVeld,
          EditorView.contentAttributes.of({ 'aria-label': label, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }),
          EditorView.updateListener.of((u) => { if (u.docChanged) wijzig.current(u.state.doc.toString()) }),
        ],
      }),
    })
    view.current = v
    return () => { v.destroy(); view.current = null }
    // De inhoud komt hierna via het effect hieronder binnen; opnieuw bouwen zou cursor en geschiedenis wissen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Van buitenaf veranderd (terug naar het boek, andere les): de editor bijwerken.
  useEffect(() => {
    const v = view.current
    if (v && v.state.doc.toString() !== waarde) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: waarde } })
  }, [waarde])

  useEffect(() => {
    view.current?.dispatch({ effects: zetMarkeringen.of({ gewijzigd, fout }) })
  }, [gewijzigd, fout, waarde])

  return <div className="ld-editor" ref={doos} />
}
