# Ontwerpronde 7: Code-lab, zelf code aanpassen en draaien

*v0.2 · 8 december 2026 · trede 3 gebouwd*

**Stand:** Uit het boek / Jouw versie, de editor (CodeMirror 6), opslag per les, de run-balk, de
inklapbare console en de foutregel werken. Getest met een nagebootst bordje in de browser; nog niet
met de echte ESP32. De open vragen hieronder zijn beantwoord zoals voorgesteld: schuifjes alleen bij
Uit het boek, eerlijke melding over de simulatie, `main.py` later.

## Aanleiding

De eerste test met een echte ESP32 werkt: Run, Stop en de uitvoer van het bordje komen goed door.
Maar de code is alleen te lezen. Met de speelknoppen kun je getallen aanpassen, maar je kunt niet zelf
schrijven. En juist dat is het interessante: *pas de code aan, kijk wat er gebeurt*.

Wat er nu schuurt:

1. **De code is niet aan te passen.** Je krijgt alleen het voorbeeld uit het boek.
2. **De console staat altijd open.** "Wat het bordje zegt" heb je alleen nodig als je zoekt waarom
   iets niet werkt. Meestal is het ruis.
3. **Er is geen stap tussen schuiven en zelf schrijven.** Na de speelknoppen houdt het op.

## De leerlijn in het Code-deel

Vier treden, van makkelijk naar vrij. Elke trede bouwt voort op de vorige.

| Trede | Wat je doet | Bij 2.1 Hallo, LED! | Stand |
|---|---|---|---|
| **1. Snappen** | Het idee en de code regel voor regel lezen | "Aan, wachten, uit, wachten" | Werkt |
| **2. Spelen** | Getallen aanpassen met schuifjes | Hoe lang aan, hoe lang uit | Werkt |
| **3. Zelf schrijven** | De code zelf aanpassen en draaien | Een SOS-ritme typen | **Deze ronde** |
| **4. Samen met AI** | Zeggen wat je wilt, AI schrijft een variant met uitleg | "Laat hem knipperen als een hartslag" | Volgende ronde |

## Voorstel: twee versies van de code

Bovenaan het codeblok een wissel: **Uit het boek** | **Jouw versie**.

- **Uit het boek** is wat er nu staat: alleen-lezen, met de uitleg per regel en de speelknoppen.
  Dit blijft altijd heel.
- **Pas zelf aan** maakt een kopie, met de waarden van de schuifjes erin, en opent die in een
  echte editor. Dat is *Jouw versie*.
- In Jouw versie zie je welke regels je hebt veranderd (een streepje in de kantlijn). Met
  **Terug naar het boek** begin je opnieuw.
- Jouw versie wordt per les bewaard in de browser. Kom je morgen terug, dan staat hij er nog.
- **Run** draait altijd de versie die je ziet. De Run-knop in de kopbalk doet hetzelfde.

Waarom twee versies en geen gewone bewerkbare editor: het voorbeeld met uitleg is het houvast. Als
je dat kwijtraakt bij de eerste tikfout, durf je minder te proberen. En de uitleg per regel klopt
alleen bij de code uit het boek.

## Run-balk en console

- Eén balk onder de code: **▶ Run op ESP32**, **■ Stop**, de status ("Draait op je ESP32") en
  welke versie er draait.
- De console **"Wat het bordje zegt" is standaard ingeklapt** tot één regel met het laatste bericht.
  Klik erop en hij vouwt open.
- **Bij een fout vouwt hij vanzelf open**, en de regel met de fout licht op in de editor
  (MicroPython geeft het regelnummer mee: `line 7`).
- Komt er uitvoer binnen terwijl hij dicht is, dan staat er een bolletje met het aantal regels.

## Wat er met de simulatie gebeurt

Bouwtafel en schema volgen nu "Zoals de code" via het beschreven `gedrag` van de les, niet door de
code echt uit te voeren. Voor Jouw versie klopt dat dus niet meer.

- **Voorstel voor nu:** bij Jouw versie zegt de stroomkeuze eerlijk "Kijk op je bordje: de
  simulatie volgt alleen de code uit het boek". De echte ESP32 is dan de simulatie.
- **Later:** een kleine MicroPython-nabootsing in de browser voor `Pin`, `sleep` en `PWM`, zodat
  ook jouw code in het schema meeknippert (stond al als open vraag in [ideeen.md](ideeen.md)).

## Techniek

- **Editor:** CodeMirror 6 met Python-kleuring. Ongeveer 150 kB extra, werkt met aanraking op de
  iPad, en kan regels markeren (veranderd, fout). Een gewoon tekstvak is te kaal: geen
  regelnummers, geen inspringen met Tab, geen foutmarkering.
- **Opslag:** `localStorage`, per les, net als de voortgang.
- **Foutregel:** het regelnummer uit de Traceback halen (`File "<stdin>", line 7`) en in de editor
  markeren. Een foutmelding in gewone taal ("je bent een haakje vergeten") is een volgende stap.

## Trede 4: AI, alvast vooruitgedacht

Niet in deze ronde bouwen, wel ruimte voor maken. In Jouw versie komt onder de editor een veld
**"Wat wil je dat hij doet?"**. Het antwoord is een nieuwe Jouw versie, met per veranderd stukje een
uitleg in Simpel of Verdieping, en je ziet wat er anders is dan daarvoor. De AI krijgt het
bouwbestand mee, zodat de code past bij wat er echt op je breadboard staat. Daarna controleren we
of de code alleen pinnen gebruikt die in de schakeling zitten.

Daarvoor moeten eerst de open vragen beantwoord zijn: welk model, waar de sleutel staat (niet in de
browser van een kind), wat het kost en wat er met de vragen gebeurt.

## Open vragen

1. **Speelknoppen in Jouw versie?** Voorstel: nee. De schuifjes horen bij *Uit het boek*, en *Pas
   zelf aan* neemt de waarden mee. Zo raken schuifjes en zelf typen niet in de war met elkaar.
2. **Simulatie bij Jouw versie:** eerst eerlijk melden dat de simulatie niet meedoet, of meteen de
   nabootsing bouwen?
3. **Bewaren als `main.py`** op het bordje (zodat het ook zonder laptop draait): in deze ronde, of
   later?
