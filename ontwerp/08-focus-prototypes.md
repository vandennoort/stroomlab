# 08 · Focus per moment: bouwen en code

Doel: een rustige interface zonder scrollen, waarin het scherm meebeweegt met wat je aan het doen bent.

| Moment | Waar je naar kijkt | Indeling |
|---|---|---|
| Bouwen | 3D-tafel en het echte breadboard | 3D groot, bouwkaart in beeld |
| Code uit het boek | De code én wat hij doet | Code naast de 3D-tafel (de 3D-tafel simuleert de boekcode) |
| Jouw versie | De editor en het echte breadboard | Editor groot, 3D-tafel klein in de hoek met de pinnen erbij |

Dit is sinds 15 december 2026 **de gewone lespagina** (`#/les/<les-id>`, code in `app/src/les/`). De adressen van het prototype (`#/proto/…`) openen gewoon de les.

## Keuze
**A · Focus per moment** is gekozen: de app kiest de verdeling zelf en de kolommen veren naar hun nieuwe breedte. B (twee werkplekken) en C (versleepbare scheidslijn) zijn vervallen; eenvoud wint.

## Stappen en weergaven
- Vier stappen: Missie, Onderdelen, Bouwen, Code. De vaste lijn staat in [05](05-lespagina.md). Toetsen 1–4 springen ernaartoe.
- Bouwen heeft twee weergaven: **3D** en **Technische tekening** (toets T). De tekening bouwt mee: wat nog niet op het breadboard zit, is gestippeld. Je kunt hem ook naast de code uit het boek zetten; tik je een coderegel aan, dan licht in de tekening op wat erbij hoort.
- De volgende les staat rechtsboven, en valt op zodra je deze les gebouwd hebt.

## Smal scherm
Smaller dan 900 px (iPad staand, telefoon): tafel boven, paneel eronder, stappen als balk onderaan. Schrijf je zelf, dan blijft er een strook over met de kleine tafel en je pinnen.

## Rust en hulp in de les
- Werk je aan jouw versie, dan gaat de stroom van de 3D-schakeling en pulseert er niets. Terug naar het boek of een ander deel: de stroom komt terug.
- Bij Onderdelen staat bij elk onderdeel een tekening. Aanvinken geeft een korte animatie, en als alles klaarligt licht de teller op.
- "Meer informatie over ..." opent de onderdeelkaart als overlay, zodat je in de les blijft.
- Om het AI-veld draait een rustige gloed, voller zodra je typt.

## Codewerkplek
- Balk boven: Uit het boek | Jouw versie, "Hoe werkt het?" (alleen boek), "Werkt het niet?" (hoe het hoort, wat je kunt nakijken, verbinden en Thonny), Terug naar het boek (alleen eigen), status, opnieuw starten en een Run/Stop-knop.
- Laden onder de balk: het idee in gewone taal en de speelknoppen. Ze klappen open en dicht.
- De code vult de rest van de hoogte. Boekcode is leesbaar met uitleg per regel; jouw versie is een editor.
- Onder: Uitvoer (ingeklapt tot de laatste regel, klapt open bij een fout) en een invoerveld voor de toekomstige AI-assistent.

## Beweging
Motion (`motion/react`), met veren in plaats van vaste tijden, zodat onderbreken nooit schokt.
- Kolombreedtes veren tussen momenten; de 3D-tafel past zich elk frame aan.
- Het actieve blok in de zijbalk en het segment Boek/Jouw versie schuiven mee (gedeelde layout).
- Run morpht naar Stop; de opnieuw-knop draait bij een tik; de status pulseert zacht zolang de code draait.
- Paneelinhoud schuift en vervaagt bij wisselen; boekcode en editor vloeien in elkaar over.
- Knoppen geven mee bij een tik. `prefers-reduced-motion` zet de beweging uit.

## Taal
Geen "bordje": het is de **ESP32** of het **breadboard**. Functionele tekst is zakelijk; de uitleg mag beeldspraak gebruiken. Zie `09-taal.md`.

## Open
- Vloeiendheid is in de cloud alleen in een trage headless browser gezien; beoordelen op de echte laptop.
- De AI-assistent doet nog niets. Komt hij er, dan kunnen de `uitdagingen` van een les daar als suggesties staan.
