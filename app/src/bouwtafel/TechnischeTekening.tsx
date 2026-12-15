/**
 * De technische tekening (het levend schema) als tweede weergave van de bouwtafel. Hij bouwt mee:
 * wat nog niet op je breadboard zit, is gestippeld. Stroom en knoppen zijn dezelfde als in 3D.
 */
import { useMemo, useState } from 'react'
import type { LesStaat } from '../les/staat'
import { analyseer, type Analyse } from '../model/netten'
import { maakSchema } from '../model/schema'
import type { Les } from '../model/types'
import { t } from '../taal'
import type { Markering } from '../weergave/BreadboardSvg'
import { SchemaUitleg } from '../weergave/Controleweergave'
import { SchemaSvg } from '../weergave/SchemaSvg'

const GEEN: Markering = { netten: new Set(), onderdeel: null }

export function TechnischeTekening({ staat, deel, structuur, actueel, verdieping }: {
  staat: LesStaat
  /** De les met alleen wat er nu op de tafel staat, en de analyse daarvan. */
  deel: Les
  structuur: Analyse
  /** Dezelfde schakeling in de toestand van nu: waar loopt er echt stroom? */
  actueel: Analyse
  verdieping: boolean
}) {
  const { les } = staat
  const schema = useMemo(() => maakSchema(analyseer(les)), [les])
  const [hover, setHover] = useState<Markering>(GEEN)

  // Kijk je in de code naar een regel, dan licht hier op wat erbij hoort.
  const vanCode = useMemo<Markering>(() => {
    const u = staat.uitgelicht
    if (!u) return GEEN
    const netten = new Set<number>()
    for (const n of structuur.netten) if (u.pinnen.some((p) => n.bordPinnen.includes(p.slice(6) as never))) netten.add(n.id)
    if (u.stroompad) for (const pad of structuur.stroompaden) for (const s of pad.stappen) if (s.soort === 'net') netten.add(s.net.id)
    return { netten, onderdeel: null }
  }, [staat.uitgelicht, structuur])
  const markering = hover.netten.size || hover.onderdeel ? hover : vanCode
  const nogBezig = deel.onderdelen.length < les.onderdelen.length

  return (
    <div className="tafel-tekening">
      <div className="tafel-tekening-doek">
        <SchemaSvg schema={schema} deel={deel} deelAnalyse={structuur} actueel={actueel} verdieping={verdieping}
          markering={markering} onMarkeer={setHover} ingedrukt={staat.ingedrukt} onDruk={staat.druk} />
      </div>
      <div className="tafel-tekening-tekst">
        {nogBezig && <p className="tafel-tekening-stap">{t.tekening.nogBezig(staat.stap + 1, les.bouwstappen.length)}</p>}
        <SchemaUitleg les={deel} analyse={structuur} markering={markering} stroom={actueel.stroompaden.length > 0}
          kringGesloten={structuur.stroompaden.length > 0} verdieping={verdieping} heeftKnop={les.onderdelen.some((o) => o.type === 'knop')} />
      </div>
    </div>
  )
}
