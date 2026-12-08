# Ontwerpronde 4: 3D-bouwtafel

*Concept v0.2 · 8 december 2026 · prototype in `app/src/bouwtafel/`*

## Doel

De bouwtafel is de plek waar je een les echt **bouwt**, stap voor stap, alsof het breadboard voor je
op tafel ligt. De handleiding geeft één bedradingstekening voor alles tegelijk. Hier zie je per
stap wat erbij komt en waar het precies in moet. Na elke stap check je je echte bouwsel, en aan het
eind zie je hoe de stroom door de schakeling hoort te lopen.

## Koers (bijgesteld 8 december 2026)

> **De bouwtafel ondersteunt het echte bouwen. Hij vervangt het niet.**
>
> Het doel is dat je met de echte onderdelen op de echte tafel het fysieke ding bouwt. De 3D-weergave
> geeft daarvoor de instructies: wat moet er nu, waar precies, en waar moet je op letten. Een stukje
> simulatie (de stroom zien lopen, röntgen, de knop) is welkom, omdat het helpt snappen hoe het werkt.
> Maar we maken **geen game waarin je digitaal bouwt**.

Wat er daarom veranderd is ten opzichte van v0.1:

| Was (v0.1) | Is nu (v0.2) |
|---|---|
| Je "zoekt" het gaatje door erop te klikken; misklikken telt. | De tafel **wijst aan** waar het in het echt moet: het gaatje gloeit en je ziet het onderdeel er al in. Jij steekt het in het echt in het breadboard en drukt op "Zit erin". |
| Je bouwt alle stappen digitaal af. | Na elke stap vergelijk je je echte bouwsel met het scherm: "Lijkt jouw breadboard hierop?", met de valkuil erbij. |
| Scorekaart: zelf gevonden, met hint, misklikken. | Weg. De afsluiting is: "Sluit de USB-kabel aan en zet de code erop." |
| Stroomkraaltjes, röntgen, knop indrukken. | Blijft. Dit is de uitleg: waarom werkt het, en wat moet je zien als je echte bouwsel goed is. |

Het coördinaten lezen (f26, de min-rail) blijft belangrijk, maar dan als hulp bij het echte steken,
niet als puzzel op het scherm. Deze bijsturing is doorgevoerd in v0.2.

## Het concept in één zin

> Een donker werkpodium naast je echte breadboard. Het scherm laat zien wat er nu in moet en waar,
> jij steekt het er in het echt in, en samen check je of het klopt. Aan het eind zie je hoe de stroom
> hoort te lopen, en dan gaat de code op het echte bordje.

## Uitgangspunten

1. **Zelfde bouwbestand.** Elk onderdeel staat in 3D in precies de gaatjes uit het bouwbestand
   (`ruimte.ts` gebruikt dezelfde maten als de 2D-weergave). Er is niets apart getekend of
   gemodelleerd, dus voor de 31 lessen die nog komen werkt de bouwtafel vanzelf.
2. **Instructie, geen game.** Het scherm is de handleiding, het breadboard op tafel is het werk.
   Geen punten, geen zoekpuzzel. Wel kleine beloningen in de beweging: het onderdeel dat er met een
   klikje in valt, het lampje dat aangaat. De vormgeving is die van een productviewer: donker podium,
   glazen panelen, één accentkleur.
3. **Coördinaten als hulp.** Op een breadboard leer je coördinaten lezen (f26, de min-rail) en snappen
   welke gaatjes aan elkaar vastzitten. Elk gaatje is aanwijsbaar en laat zien wat erin hoort en
   waarmee het verbonden is.

## Hoe het werkt

| Moment | Wat je ziet en doet |
|---|---|
| **Binnenkomen** | De camera vliegt van ver naar het overzicht en zoomt daarna in op de plek van stap 1. |
| **Bouw mee** | De onderdelen van deze stap staan als ademend hologram op hun echte plek, in hun echte kleur, met ringen om de gaatjes. De bouwkaart geeft per onderdeel de gaatjes in grote letters (`+ f26` `− f25`), met de uitleg en de valkuil. Wijs je een gaatje of hologram aan, dan zie je wat erin hoort. Jij steekt het in het echt in je breadboard. |
| **Zit erin** | Je drukt op "Zit erin": de onderdelen vallen met een klikje op hun plek. Bij 8 weerstanden vallen ze als cascade. |
| **Check** | "Lijkt jouw breadboard hierop?" met dezelfde gaatjeslijst en de valkuil. *Ja* gaat door. *Nee, nog niet* haalt de onderdelen er weer uit en geeft tips om te vergelijken (aanwijzen, *Zoals de tekening* voor het bovenaanzicht). |
| **Kring dicht** | Zodra er een gesloten kring is (ook halverwege), komt er een melding met een akkoordje: "hier gaat straks stroom lopen". Het aan-lampje op het bord gaat branden en er lopen kraaltjes. |
| **Klaar: nu het echte werk** | De camera zoomt uit naar de hele schakeling en de simulatie laat zien hoe het hoort te werken (knipperen, looplicht, knop). De kaart zegt: USB-kabel erin, Thonny openen, het codebestand van de les openen (bijvoorbeeld `2.1_hello_led.py`) en Run. Daaronder staat *Werkt het niet?* met de probleemoplossing uit het bouwbestand. In de lessenkiezer krijgt de les een ✓. |

### Stroom in 3D

Een stroompad uit de analyse (ronde 1) wordt een echte lijn door de ruimte (`stroomlijnen.ts`).
Die lijn loopt over de boog van elke draad, door de strip in het breadboard, omhoog langs het
pootje, door het onderdeel en weer omlaag. Binnen een net zoekt hij via de draden de kortste weg
van strip naar strip. De kraaltjes rollen bóvenop de draad (anders verdwijnen ze erin) en hun
snelheid volgt de stroom in mA. Meer stroom is sneller, met hetzelfde rekenmodel als de
speeltuinen.

### Kijken

- **Overzicht / Zoals de tekening / Dichtbij.** *Zoals de tekening* kijkt recht van boven, net als de handleiding. De
  camera volgt de bouwstappen, tot je zelf gaat draaien.
- **Hele bord (H).** Laat in één keer het voltooide bord zien, met stroom, terwijl je ergens middenin
  zit. Je stap blijft bewaard: met *Terug naar stap …* (of Esc) sta je weer precies waar je was. Zo
  zie je tijdens het bouwen waar je naartoe werkt. De les telt hierdoor niet als gebouwd.
  Bij het openen gaat er een golf (`distortion-waves`, type *center*) vanaf de knop over het hele
  paneel, die ook het live 3D-beeld meebuigt.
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
| **Gedempt licht tijdens de simulatie** | Kraaltjes en LEDs gloeien zacht, niet fel. Je moet tijdens het stromen nog kunnen zien welke draad waar heen gaat. |
| **Tonen → Zit erin → Check** | Dat is het ritme van echt bouwen: kijken, steken, vergelijken. Het scherm wacht op jou, niet andersom. |
| **Hologram in echte kleur, op zijn plek** | Je ziet hoe het eruit moet zien (een rode LED, een blauwe draad), niet een abstracte markering. Het ademt zacht, zodat je het verschil met wat er al staat ziet. |
| **Hele stap in één lijst** | Bij 8 weerstanden zie je alle 16 gaatjes onder elkaar (scrollbaar). Dan kun je ze in het echt één voor één afwerken. |
| **"Nee, nog niet" is gewoon** | Geen fout of straf: de stap gaat terug naar tonen, met tips om te vergelijken. |
| **Geluid aan, maar zacht** | Live gemaakt met Web Audio (geen bestanden): een klik, twee toontjes, een akkoordje. Met één knop uit te zetten. |
| **Losse bundel** | De bouwtafel laadt pas als je hem opent (`lazy`). three.js zit dus niet in de rest van de app. |
| **Bouwtafel is het startscherm** | Het is het meest uitnodigende deel. De lessenkiezer staat nu ook op mobiel bovenin. |
| **`prefers-reduced-motion`** | Geen val- en vlieganimaties en geen rimpels; alles staat meteen op zijn plek. |

## Wat (nog) niet

- **Afvinken per gaatje.** De gaatjeslijst is nu één blok per stap. Bij grote stappen (8 weerstanden)
  zou afvinken per onderdeel helpen om bij te houden waar je bent.
- **Camera voor de check.** Bij "Lijkt jouw breadboard hierop?" zou een vast aanzicht dat lijkt op hoe
  je zelf naar je breadboard kijkt het vergelijken makkelijker maken.
- **Foto-check.** Een foto van je echte breadboard laten vergelijken met het bouwbestand. Interessant,
  maar een flinke stap.
- **Code naast de tafel.** De code en de koppeling regel ↔ 3D (de `koppeling` uit het bouwbestand)
  staan er nog niet bij.
- **Echte modellen.** Het ESP32-bord is gestileerd: module, headers, USB en het aan-lampje. Geen
  exacte kopie van het SunFounder-bord.
- **Draadroutes.** Draden zijn nette bogen, niet de vorm uit de tekening. Draden die in dezelfde lijn
  liggen (de acht uitgangen in les 2.4) krijgen elk een eigen baan, een stukje opzij en hoger, zodat
  ze als een regenboog naast elkaar liggen (`draadBanen` in `ruimte.ts`). Ze kruisen elkaar soms nog
  wel, net als echte draden, maar gaan niet meer door elkaar heen.
- **Prestaties op oude tablets.** Schaduwen, bloom en 8 puntlichten draaien vlot op een laptop.
  Een "lichte modus" (zonder bloom en schaduw) is nog niet gebouwd.
- **Voortgang binnen een les.** Alleen "gebouwd ja/nee" wordt onthouden, niet bij welke stap je was.

## Bestanden

| Bestand | Wat |
|---|---|
| `bouwtafel/ruimte.ts` | Aansluitpunt → 3D-positie, gaatje onder de aanwijzer, draadbogen |
| `bouwtafel/modellen.ts` | Breadboard, bord, LED, weerstand, draad, knop, chip |
| `bouwtafel/stroomlijnen.ts` | Stroompad → lijn door draden, strips en pootjes |
| `bouwtafel/instructies.ts` | Waar elk pootje in moet (steekplan), namen van gaatjes |
| `bouwtafel/tafel.ts` | De scène: licht, camera, hologrammen, aanwijzen, animaties, kraaltjes |
| `bouwtafel/Bouwtafel.tsx` | Bouwkaart, stappen, bediening |
| `bouwtafel/geluid.ts` | De geluidjes |
