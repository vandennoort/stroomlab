# Ontwerpronde 4: 3D-bouwtafel

*Concept v0.1 · 7 december 2026 · prototype in `app/src/bouwtafel/`*

## Doel

De bouwtafel is de plek waar je een les echt **bouwt**, stap voor stap, alsof het breadboard voor je
op tafel ligt. De handleiding geeft één bedradingstekening voor alles tegelijk. Hier zie je per
stap wat erbij komt, zoek je zelf het juiste gaatje, en zie je aan het eind de stroom door je
eigen schakeling lopen.

## Koers (bijgesteld 8 december 2026)

> **De bouwtafel ondersteunt het echte bouwen. Hij vervangt het niet.**
>
> Het doel is dat je met de echte onderdelen op de echte tafel het fysieke ding bouwt. De 3D-weergave
> geeft daarvoor de instructies: wat moet er nu, waar precies, en waar moet je op letten. Een stukje
> simulatie (de stroom zien lopen, röntgen, de knop) is welkom, omdat het helpt snappen hoe het werkt.
> Maar we maken **geen game waarin je digitaal bouwt**.

Wat dat betekent voor het prototype hieronder:

| In het prototype | Bijsturen naar |
|---|---|
| Je "zoekt" het gaatje door erop te klikken; misklikken telt. | De tafel **wijst aan** waar het in het echt moet: het gaatje gloeit en je ziet het onderdeel er al in. Jij steekt het in het echt in het breadboard en drukt op "Zit erin". |
| Je bouwt alle stappen digitaal af. | Na elke stap vergelijk je je echte bouwsel met het scherm: "Lijkt jouw breadboard hierop?", met de valkuil erbij. |
| Scorekaart: zelf gevonden, met hint, misklikken. | Weg. De afsluiting is: "Sluit de USB-kabel aan en zet de code erop." |
| Stroomkraaltjes, röntgen, knop indrukken. | Blijft. Dit is de uitleg: waarom werkt het, en wat moet je zien als je echte bouwsel goed is. |

Het coördinaten lezen (f26, de min-rail) blijft belangrijk, maar dan als hulp bij het echte steken,
niet als puzzel op het scherm. Deze bijsturing is nog niet in de code doorgevoerd.

## Het concept in één zin

> Een donker werkpodium met één warme lamp erboven. Jij zoekt het gaatje, het onderdeel valt erin
> met een klik, en zodra de kring dicht is rollen er lichtkraaltjes over de draden.

## Uitgangspunten

1. **Zelfde bouwbestand.** Elk onderdeel staat in 3D in precies de gaatjes uit het bouwbestand
   (`ruimte.ts` gebruikt dezelfde maten als de 2D-weergave). Er is niets apart getekend of
   gemodelleerd, dus voor de 31 lessen die nog komen werkt de bouwtafel vanzelf.
2. **Speels, niet kinderachtig.** Geen mascottes, punten of confetti. Het spel zit in de handeling:
   zoeken, raak klikken, het klikje horen, het lampje zien aangaan. De vormgeving is die van een
   productviewer: donker podium, glazen panelen, één accentkleur.
3. **Leren door te zoeken.** Het belangrijkste wat je op een breadboard leert, is coördinaten lezen
   (f26, de min-rail) en snappen welke gaatjes aan elkaar vastzitten. Daar draait het spel om.

## Hoe het werkt

| Moment | Wat je ziet en doet |
|---|---|
| **Binnenkomen** | De camera vliegt van ver naar het overzicht en zoomt daarna in op de plek van stap 1. |
| **Zoeken** | De bouwkaart zegt in grote letters **f26**, met wat erin moet ("de lange poot (+)"). Wijs je een gaatje aan, dan zie je zijn naam en lichten de gaatjes op die ermee verbonden zijn. Zo leer je terloops hoe het breadboard van binnen werkt. |
| **Mis** | Het gaatje flitst rood en je krijgt een aanwijzing in plaats van "fout": *"Dit is f23. Nog 3 gaatjes naar rechts."* of *"…in de min-rail onder (de lange rij met de blauwe lijn)."* |
| **Raak** | Groene rimpel en een klikje. Na het laatste gaatje valt het onderdeel van boven in het breadboard: korte val, klein stuitertje, rimpels op de pootjes. Bij stappen met meer onderdelen (8 weerstanden) zoek je er één; de rest valt er als cascade achteraan. |
| **Hint** | Pulserende ringen op de doelgaatjes en een zwevend hologram van het onderdeel. "Plaats voor mij" slaat het zoeken over. |
| **Kring dicht** | Zodra er een gesloten kring is (ook halverwege het bouwen), komt er een melding met een opgaand akkoordje, gaat het aan-lampje op het bord branden en lopen er kraaltjes. |
| **Klaar** | De camera zoomt uit naar de hele schakeling en de stroom gaat aan zoals de code het doet (knipperen, looplicht, of: houd de knop ingedrukt). Een kaart met border beam toont wat je zelf vond, met hint, en hoe vaak je misklikte. In de lessenkiezer krijgt de les een ✓, en dat wordt onthouden. |

### Stroom in 3D

Een stroompad uit de analyse (ronde 1) wordt een echte lijn door de ruimte (`stroomlijnen.ts`).
Die lijn loopt over de boog van elke draad, door de strip in het breadboard, omhoog langs het
pootje, door het onderdeel en weer omlaag. Binnen een net zoekt hij via de draden de kortste weg
van strip naar strip. De kraaltjes rollen bóvenop de draad (anders verdwijnen ze erin) en hun
snelheid volgt de stroom in mA. Meer stroom is sneller, met hetzelfde rekenmodel als de
speeltuinen.

### Kijken

- **Overzicht / Boven / Dichtbij.** Boven is hetzelfde aanzicht als de tekening in de handleiding. De
  camera volgt de bouwstappen, tot je zelf gaat draaien.
- **Röntgen (R).** Het breadboard wordt doorzichtig en je ziet de koperen stripjes binnenin. Dat is
  hét moment waarop "waarom zitten f25 en j25 aan elkaar vast?" ineens duidelijk wordt.
- **Aanwijzen.** Wijs je een onderdeel aan, dan zie je zijn naam en pootjes, en lichten alle
  gaatjes op die elektrisch met hem verbonden zijn.
- **Knop.** Houd de 3D-knop ingedrukt: het kapje zakt in en in les 5.1 gaat de LED aan.

## Gemaakte keuzes

| Keuze | Waarom |
|---|---|
| **Kale three.js**, geen react-three-fiber | Eén afhankelijkheid minder, volledige controle over de renderlus. React bepaalt *wat* er is, `Tafel` *hoe* het eruitziet. |
| **Alles uit code, geen 3D-modelbestanden** | Elk onderdeel zit vanzelf in de juiste gaatjes, past bij elke les en weegt niets. De bovenkant van het breadboard is één canvas-textuur; de pinnamen op het bord ook. |
| **Donker podium**, ook in licht thema | Gloeiende LEDs en kraaltjes komen alleen tot hun recht op donker. De rest van de app blijft licht. |
| **Bloom alleen op wat écht licht geeft** | De drempel staat zo dat het witte breadboard niet gloeit; LEDs, kraaltjes en doelringen wel (HDR-kleuren). |
| **Zoeken per stap, niet per onderdeel** | 8 weerstanden × 2 gaatjes zoeken is saai. Het eerste onderdeel zoek je zelf; de rest volgt als cascade. |
| **Aanwijzing in plaats van "fout"** | Een misklik leert ook iets: de naam van het gaatje waar je zat en welke kant je op moet. |
| **Geluid aan, maar zacht** | Live gemaakt met Web Audio (geen bestanden): een klik, twee toontjes, een akkoordje. Met één knop uit te zetten. |
| **Losse bundel** | De bouwtafel laadt pas als je hem opent (`lazy`). three.js zit dus niet in de rest van de app. |
| **Bouwtafel is het startscherm** | Het is het meest uitnodigende deel. De lessenkiezer staat nu ook op mobiel bovenin. |
| **`prefers-reduced-motion`** | Geen val- en vlieganimaties en geen rimpels; alles staat meteen op zijn plek. |

## Wat (nog) niet

- **Slepen.** Onderdelen pak je niet op om ze naar een gaatje te slepen. Klikken op het gaatje werkt
  ook op een telefoon en houdt het spel bij lezen en zoeken. Slepen is een goede volgende stap,
  maar dan wel met magnetisch vastklikken.
- **Fouten laten maken.** Je kunt alleen het juiste gaatje kiezen. Een "vrije" modus waarin je een LED
  verkeerd om zet en ziet dat hij uit blijft, zou leerzaam zijn. Het rekenmodel kan dat al
  (diode in één richting), maar de bouwtafel nog niet.
- **Code naast de tafel.** De code en de koppeling regel ↔ 3D (de `koppeling` uit het bouwbestand)
  staan er nog niet bij.
- **Echte modellen.** Het ESP32-bord is gestileerd: module, headers, USB en het aan-lampje. Geen
  exacte kopie van het SunFounder-bord.
- **Draadroutes.** Draden zijn nette bogen, niet de vorm uit de tekening. Bij les 2.4 lopen de
  bogen over elkaar heen; dat klopt, maar kan rustiger.
- **Prestaties op oude tablets.** Schaduwen, bloom en 8 puntlichten draaien vlot op een laptop.
  Een "lichte modus" (zonder bloom en schaduw) is nog niet gebouwd.
- **Voortgang binnen een les.** Alleen "gebouwd ja/nee" wordt onthouden, niet bij welke stap je was.

## Bestanden

| Bestand | Wat |
|---|---|
| `bouwtafel/ruimte.ts` | Aansluitpunt → 3D-positie, gaatje onder de aanwijzer, draadbogen |
| `bouwtafel/modellen.ts` | Breadboard, bord, LED, weerstand, draad, knop, chip |
| `bouwtafel/stroomlijnen.ts` | Stroompad → lijn door draden, strips en pootjes |
| `bouwtafel/spel.ts` | Wat zoek je, hoe heet een gaatje, welke aanwijzing |
| `bouwtafel/tafel.ts` | De scène: licht, camera, klikken, animaties, kraaltjes |
| `bouwtafel/Bouwtafel.tsx` | Bouwkaart, stappen, bediening |
| `bouwtafel/geluid.ts` | De geluidjes |
