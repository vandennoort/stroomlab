# Ontwerpronde 5: Lespagina en lessenoverzicht

*Concept v0.1 · 8 december 2026 · twee varianten om naast elkaar te beoordelen*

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

- **Zes delen**: Missie · Onderdelen · Bouwen · Snappen · Code · Verder.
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
- Het schema laat de complete kring zien ("Kring gesloten"), ook als het bord nog niet af is; de tafel zegt dan "Kring nog open".
- Lessenoverzicht: rustige lijst per hoofdstuk; een wereldkaart kan later.
- Bouwen heeft geen aparte check-stap meer: na "Zit erin" ga je meteen door.
