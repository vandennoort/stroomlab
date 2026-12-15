# Ontwerpronde 10: één interface

*v1.0 · 15 december 2026 · alle schermen zijn om*

## Waarom

De bediening was per scherm gegroeid: zes knophoogtes, 25 lettergroottes, 17 rondingen en losse tekens
(♪ ✓ → ↺) als iconen. Elk onderdeel was op zichzelf prima, maar samen was het geen geheel. Nu komt alles
uit één set bouwstenen in `app/src/ui/`. Nieuwe schermen gebruiken die, en voegen geen eigen knoppen toe.

## Vaste maten

| Wat | Maat | Token |
|---|---|---|
| Knophoogte | 32 px, op een aanraakscherm 40 (tikdoel 44) | `--k-h` |
| Ronding | 8 knop, 11 balk, 14 kaart | `--k-r` `--balk-r` `--kaart-r` |
| Letters | 11, 12, 13, 15, 20 px; 28 alleen voor de titel van een hele pagina | `--t-mini` … `--t-titel`, `--t-groot` |
| Gewicht | 400, 500, 600 | |
| Iconen | raster van 16 px, lijn 1,5 | `Icoon.tsx` |
| Indrukken | schaal 0,96 | |
| Beweging | 120 ms indrukken, 200 ms kleur, 420 ms verschuiven | `--druk` `--wissel` `--schuif` |

De klasse `.donker` zet dezelfde bouwstenen op de donkere tafel en bij de code, ook in het lichte thema.

## Bouwstenen

| Bestand | Wat |
|---|---|
| `ui/Knop.tsx` | Eén knop: `stil`, `zacht` of `hoofd`. Per scherm is er één `hoofd`. |
| `ui/Segment.tsx` | Eén keuze uit een paar, met een blok dat meeschuift. Pijltjes wisselen. |
| `ui/Icoon.tsx` | De iconenset. |
| `ui/Tips.tsx` | Eén tooltip voor de hele pagina, via `data-tip` en `data-toets`. Op een aanraakscherm staat de naam er even bij na een tik. |
| `ui/Meegroei.tsx` | Een vak dat meegroeit met zijn inhoud. |
| `.uitklap` in `ui/ui.css` | Een regel die openklapt (`details`). |
| `les/Draad.tsx` | De vier stappen van een les. |
| `Paneel` in `les/delen.tsx` | Een stap naast de tafel: kop en voet staan vast, alleen het midden scrolt. |
| `weergave/KitPlaatje.tsx` | De tekening van elk onderdeel uit de kit. |

## Het bouwscherm

- **Stappen bovenin**, met een draad ertussen. Van Bouwen naar Code loopt hij vol per bouwstap. Op een
  smal scherm staan de stappen onderaan. De zijbalk is weg.
- **Eén balk om te kijken** (rechtsboven): camera, dan hele bord en röntgen, dan 3D of tekening. Bij de
  tekening vouwt weg wat alleen bij 3D hoort. 3D en Tekening blijven op hun plek.
- **De camera laat zien waar hij staat.** *Volg de stap* is de gewone stand. Draai je zelf, dan is er niets
  gekozen; bij de volgende stap gaat de camera weer mee. Kies je Overzicht of Van boven, dan blijft dat staan.
  *Dichtbij* is vervallen: dat was bijna hetzelfde als Volg de stap.
- **Eén balk voor de stroom** (rechtsonder): de kring en Uit, Aan, Code.
- **Bouwkaart**: de voortgang staat alleen hier (en als draad bovenin), elk onderdeel heeft zijn kleur, en er
  is één hoofdknop.
- **De ESP32** is buiten de stap Code een rustige status in de kopbalk.
- Verdieping en geluid staan in de kopbalk. De keuze voor geluid wordt onthouden.

## De andere schermen

- **Missie en Onderdelen** laten op de tafel het werkende eindresultaat zien. Ga je naar Bouwen, dan staat het
  bord weer zoals jij het achterliet.
- **Onderdelen** is één lijst. Draden zijn per kleur geteld, de kaart van een onderdeel zit achter het
  info-icoon, en de teller met *Begin met bouwen* blijft in beeld. De vinkjes worden bewaard.
- **Code** is altijd donker. *Hoe werkt het?* en *Werkt het niet?* openen een lage lade boven de code, met één
  stap tegelijk. Op een telefoon wijken de schuifjes zolang de lade open is. Het AI-veld kleurt pas als je het
  gebruikt.
- **Lessenoverzicht**: lessen die je kunt doen zijn kaarten, lessen die nog komen alleen nummer en titel.
- **Onderdelen uit de kit**: kaarten die je kunt openen staan groot bovenaan, de rest compact eronder.

## Beweging vertelt iets

| Beweging | Betekenis |
|---|---|
| Schuivend blok | Dit heb je gekozen. |
| Draad die volloopt | Zo ver ben je. |
| Ring die sluit | De kring is dicht. |
| Ring die schudt | Stroom aan, maar de kring is nog open. |
| Scanlijn over het breadboard | Röntgen: links van de lijn kijk je erin. |
| Kaart die meegroeit | Volgende stap. |

Niets pulseert om aandacht te vragen. Met `prefers-reduced-motion` staat alles meteen op zijn plek.

## Toetsen

1–4 stappen · Enter of → zit erin · ← vorige · H hele bord · R röntgen · T tekening · Esc terug.
Enter en de pijltjes werken alleen bij de stap Bouwen, en nooit terwijl je code typt.
