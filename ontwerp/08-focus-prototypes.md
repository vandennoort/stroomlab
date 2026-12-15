# 08 · Focus per moment: prototypes voor bouwen en code

Doel: een rustige interface zonder scrollen, waarin het scherm meebeweegt met wat je aan het doen bent.

| Moment | Waar je naar kijkt | Indeling |
|---|---|---|
| Bouwen | 3D-tafel en het echte breadboard | 3D groot, bouwkaart in beeld |
| Code uit het boek | De code én wat hij doet | Code naast de 3D-tafel (de 3D-tafel simuleert de boekcode) |
| Jouw versie | De editor en het echte breadboard | Editor groot, 3D-tafel klein in de hoek met de pinnen erbij |

Adres: `#/proto/a|b|c/<les-id>`, bijvoorbeeld `#/proto/a/2.4-schuifregister`. Wisselen kan met A/B/C in de kopregel.

## Varianten
- **A · Focus per moment.** De app kiest de verdeling zelf; de kolommen veren naar hun nieuwe breedte.
- **B · Twee werkplekken.** Bovenin Bouwen | Programmeren. Programmeren is een eigen scherm met de editor als hoofdzaak.
- **C · Verschuifbaar.** Zoals A, plus een scheidslijn die je kunt verslepen en die vastklikt op drie standen (bord groot, gelijk, code groot). Bij een nieuw moment kiest de app weer zelf.

## Codewerkplek (in alle varianten gelijk)
- Balk boven: Uit het boek | Jouw versie, "Hoe werkt het?" (alleen boek), Terug naar het boek (alleen eigen), status, opnieuw starten en een Run/Stop-knop.
- Laden onder de balk: het idee in gewone taal en de speelknoppen. Ze klappen open en dicht.
- De code vult de rest van de hoogte. Boekcode is leesbaar met uitleg per regel; jouw versie is een editor.
- Onder: Uitvoer (ingeklapt tot de laatste regel, klapt open bij een fout) en een invoerveld voor de toekomstige AI-assistent.

## Beweging
Motion (`motion/react`), met veren in plaats van vaste tijden, zodat onderbreken nooit schokt.
- Kolombreedtes veren tussen momenten; de 3D-tafel past zich elk frame aan.
- Het actieve blok in de zijbalk, het segment Boek/Jouw versie en A/B/C schuiven mee (gedeelde layout).
- Run morpht naar Stop; de opnieuw-knop draait bij een tik; de status pulseert zacht zolang de code draait.
- Paneelinhoud schuift en vervaagt bij wisselen; boekcode en editor vloeien in elkaar over.
- Knoppen geven mee bij een tik. `prefers-reduced-motion` zet de beweging uit.

## Taal
Geen "bordje": het is de **ESP32** of het **breadboard**. Functionele tekst is zakelijk; de uitleg mag beeldspraak gebruiken. Zie `09-taal.md`.

## Open
- Vloeiendheid is in de cloud alleen in een trage headless browser gezien; beoordelen op de echte laptop.
- De AI-assistent doet nog niets.
