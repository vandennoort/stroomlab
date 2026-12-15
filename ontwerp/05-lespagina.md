# Ontwerpronde 5: Lespagina en lessenoverzicht

*v0.2 · 15 december 2026 · de lijn voor elke les staat hieronder; de rest van dit document is de weg ernaartoe*

## De lijn voor elke les

Elke les, ook elke nieuwe, heeft dezelfde vier stappen in dezelfde volgorde:

| Stap | Vraag | Wat je ziet | Komt uit het bouwbestand |
|---|---|---|---|
| **1. Missie** | Wat ga je maken? | Doel, leerdoelen, en het werkende eindresultaat op de tafel | `missie`, `leerdoelen`, `verwachting` |
| **2. Onderdelen** | Wat heb je nodig? | Afvinklijst met plaatjes die je vinkjes bewaart, meer informatie als overlay | berekend uit `onderdelen` |
| **3. Bouwen** | Waar zit alles? | De tafel, met twee weergaven: **3D** en **Technische tekening** | `onderdelen`, `bouwstappen` |
| **4. Code** | Wat doet het? | Uit het boek, Jouw versie, hulp, en straks de AI-assistent | `code`, `gedrag`, `probleemoplossing`, `uitdagingen` |

De stappen staan bovenin de kopbalk, op een smal scherm onderaan ([ronde 10](10-interface.md)). Waar
hieronder een rail links staat, is dat de geschiedenis.

Regels die daarbij horen:

1. **Na het bouwen ga je naar de code.** Er komt geen stap tussen.
2. **Een stap is iets wat je dóet.** Een andere kijk op hetzelfde is een *weergave* binnen een stap
   (de technische tekening bij Bouwen). Uitleg of hulp is een *lade* of *overlay* ("Hoe werkt het?",
   "Werkt het niet?", een onderdeelkaart). Geen van beide krijgt een eigen plek in de navigatie.
3. **Zelf uitproberen is Jouw versie.** Uitdagingen blijven in het bouwbestand staan, maar krijgen
   geen pagina. Ze zijn bedoeld als suggesties bij de AI-assistent: schrijf ze dus als iets wat je
   met de code of de schakeling van deze les kunt doen.
4. **Een les levert inhoud, geen indeling.** Wie een les toevoegt, vult het bouwbestand
   ([ronde 1](01-bouwbestand.md)); de app maakt er de vier stappen van. Heeft een les iets nodig wat
   hier niet in past, dan passen we eerst deze lijn aan, voor alle lessen.

**Vervallen op 15 december 2026:** de stappen *Snappen* (is nu de weergave Technische tekening) en
*Verder* (zat al in Jouw versie), en de oude pagina Werkbank. Oude adressen komen goed uit:
`…/snappen` opent Bouwen, `…/verder` opent Code. Waar hieronder nog zes delen of de Werkbank staan,
is dat de geschiedenis.

## Doel

Eén les, één plek. Alles wat we los gebouwd hebben (onderdelenkaarten, bouwtafel, levend schema)
komt samen met wat nog nergens te zien was (de code met uitleg per regel, de speelknoppen en de
uitdagingen). Daarnaast een overzicht van alle 34 lessen, als startscherm.

## Waar het aan moet voldoen

1. **Logische opbouw.** Een les heeft een vaste volgorde: weten wat je gaat maken → de onderdelen
   kennen → bouwen → snappen hoe het werkt → de code → verder spelen. Die volgorde moet je zien en
   voelen.
2. **Geen wizard.** Je kunt altijd met één tik naar elk deel springen, en terug. Niets is op slot.
3. **Niet overladen.** Per scherm één hoofdtaak en één duidelijke volgende actie. Verdieping staat
   klaar, maar is niet standaard zichtbaar.
4. **Juiste informatie bij elkaar.** Wat je tegelijk nodig hebt, staat naast elkaar. Bij het bouwen de
   gaatjes en de valkuil; bij de code wat er in de schakeling gebeurt.
5. **iPad liggend als hoofdscherm**, naast het breadboard, bediend door volwassene en kind samen:
   - tikdoelen van minstens 44 pt, geen hover nodig, geen kleine tekst;
   - geen botsing tussen vegen om te scrollen en vegen om de 3D-tafel te draaien;
   - werkt ook op laptop (muis, toetsenbord) en iPad staand.
6. **Navigeerbaar.** Elke les en elk deel heeft een eigen adres (`#/les/2.1-hallo-led/code`), dus de
   terug-knop en de veeg-terug op de iPad doen wat je verwacht, en je kunt een les direct openen.

## Varianten overwogen

| Variant | Idee | Voor | Tegen | Besluit |
|---|---|---|---|---|
| **Lange pagina** | Alles onder elkaar, met een inhoudsopgave die meeloopt. | Vertrouwd, overzichtelijk, makkelijk te bouwen. | 3D in een scrollende pagina botst op de iPad: vegen draait de tafel óf scrollt de pagina. Veel tegelijk in beeld. Bouwen naast je breadboard vraagt een vast scherm. | Afgevallen |
| **Wizard** | Stap voor stap met Volgende/Vorige. | Heel duidelijke volgorde. | Je wilt soms snel springen; voelt schools en traag. | Afgevallen (jouw eis) |
| **Dashboard** | Alle delen tegelijk als tegels op één scherm. | Alles in één oogopslag. | Overladen, zeker op de iPad. Geen volgorde. | Afgevallen |
| **Scrollverhaal** | 3D-tafel vast links, rechts een verhaal dat bij het scrollen de tafel stuurt. | Mooi, alles hangt aan elkaar. | Scrollpositie als bediening is onvoorspelbaar met kinderen; tafel wordt smal; veel werk. | Afgevallen, maar het idee "tafel blijft staan, info ernaast" leeft door in A |
| **A · Werkbank** | De 3D-tafel is altijd het hart en vult het scherm. De andere delen schuiven er als paneel naast. | Bouwen staat centraal, zoals de koers is. Schema en code staan náást het 3D-beeld, dus je ziet direct wat een coderegel in de schakeling doet. Weinig schermwissels. | Missie en onderdelen in een zijpaneel zijn krap. 3D draait altijd (accu). Minder ruimte voor uitleg. | **Gebouwd** |
| **B · Route** | De les is een route van zes haltes. Een vaste haltebalk bovenin; elk deel is een eigen, rustig scherm met een indeling die bij dat deel past. | Elk scherm doet één ding en kan het hele scherm gebruiken. De volgorde voel je in de haltebalk. Prettig voor het begin (missie, onderdelen) en voor de code. | Bouwen en snappen staan op aparte schermen; het koppelen tussen code en 3D moet over schermen heen. Meer wisselen. | **Gebouwd** |

A en B verschillen in de kern: **A houdt de tafel vast en brengt de informatie erbij; B geeft elk deel
zijn eigen scherm en brengt jou naar de informatie.** Precies die keuze willen we op een echte iPad
voelen.

## Gedeeld door beide varianten

- **Zes delen**: Missie · Onderdelen · Bouwen · Snappen · Code · Verder. *(Nu vier, zie boven.)*
- **Eén staat per les.** Stroom aan/uit/zoals de code, ingedrukte knoppen en de speelknoppen zijn
  gedeeld. Zet je in de code de knippertijd op 0,2 s, dan knippert de LED op de tafel en in het
  schema ook zo snel.
- **Code met uitleg per regel.** Tik een regel aan: de uitleg verschijnt, en wat bij die regel hoort
  licht op (de pin, of de stroom gaat lopen). Speelknoppen passen het getal in de code aan.
- **Simpel standaard**, Verdieping met één schakelaar voor de hele app.
- **Lessenoverzicht** als startscherm, met *Verder waar je was*.
- Een les die nog geen bouwbestand heeft, staat in het overzicht, maar is (nog) niet te openen.
- De controleweergave verhuist naar een werkmenu onderaan het overzicht.

## Wat (nog) niet

**Besluit (na testen):** A · Werkbank wordt het. Het breadboard centraal past bij echt bouwen naast het scherm; de haltebalk van B voelde te veel als een wizard. B en de A/B-knop zijn verwijderd. Wat B goed deed (een duidelijke "Volgende: …" en elk deel met één tik bereikbaar) zit ook in A.

**Keuzes die onderweg gemaakt zijn**
- Gedeelde staat (stroom, bouwstap, speelknoppen, uitgelichte pinnen) in `useLesStaat`: wisselen tussen A en B of tussen delen kost niets, je bouwstap blijft staan.
- Elk deel heeft een eigen URL (`#/les/2.1-hallo-led/code`), maar deelwissels vervangen de geschiedenis: "terug" in de browser gaat naar het overzicht, niet zes delen terug.
- Geen blokkades: elk deel is altijd met één tik bereikbaar. De volgorde wordt *gesuggereerd* (knop "Volgende: …"), niet afgedwongen.
- Tikdoelen minstens 48 px.
- A · Werkbank: rail links (tabbalk onderin bij staand), paneel rechts naast de tafel, toetsen 1–6 en Esc.
- B · Route (verwijderd): haltebalk boven, onderbalk met vorige/volgende, elk deel zijn eigen indeling.

**Nog niet / bekende zwakke plekken**
- A staand: met open onderblad blijft weinig tafel over; de camera past zich nog niet aan het kleinere vak aan.
- Bij lange code (2.4) zit "Zet hem op je ESP32" ver naar beneden in het paneel.
- Lessenoverzicht: rustige lijst per hoofdstuk; een wereldkaart kan later.
- Bouwen heeft geen aparte check-stap meer: na "Zit erin" ga je meteen door.
