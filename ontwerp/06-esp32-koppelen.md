# Ontwerpronde 6: de ESP32 koppelen vanuit de browser

*8 december 2026*

## Doel

Code direct vanuit Stroomlab op het echte bordje zetten, zonder Thonny. Zo krijg je meteen
feedback als je aan een speelknop schuift of iets aanpast.

## Besluit: eerst USB op de laptop

| Route | Werkt op | Oordeel |
|---|---|---|
| **Web Serial (USB)** | Chrome, Edge, Brave op laptop/desktop | **Gebouwd.** Geen instellen op het bordje nodig. |
| WebREPL (wifi) | Ook iPad, maar alleen als Stroomlab lokaal via http draait | Geparkeerd. Vraagt eenmalig wifi en wachtwoord instellen op het bordje via Thonny. |
| Web Bluetooth | Niet op iPad/Safari | Afgevallen. |

Een iPad kan vanuit de browser geen USB- of seriële verbinding maken (Safari ondersteunt Web Serial
niet, en browsers op de iPad gebruiken dezelfde motor). Voor nu werken we op de laptop; de wifi-route
kan later als de USB-route goed werkt.

## Hoe het werkt

- `src/bordje/repl.ts`: het raw-REPL-protocol van MicroPython (zoals Thonny en mpremote). Elke run
  begint met Ctrl-C (stop wat er draait), Ctrl-A (raw REPL) en een soft reset (schone lei). Daarna gaat
  de code in stukjes van 256 tekens over de lijn en volgt de uitvoer live. Stop is Ctrl-C.
- `src/bordje/bordje.ts`: de USB-verbinding (Web Serial, 115200 baud), één voor de hele app. Blijft
  staan als je van les of deel wisselt. Komt er nieuwe code terwijl de vorige nog verstuurd wordt, dan
  gaat de laatste daarna.
- Lespagina: in de kopbalk *Verbind ESP32* en daarna *Run op ESP32* / *Stop*, vanuit elk deel. Bij
  Code een blok *Op je ESP32* met Run, Stop, een console ("Wat het bordje zegt") en de keuze om bij
  schuiven meteen opnieuw te sturen.
- Kan de browser het niet, dan blijven de stappen voor Thonny staan.

## Getest

- Protocol met een nagebootst bordje (vitest): uitvoer, stoppen, foutmeldingen, run na run.
- In de browser met een nagebootste `navigator.serial`: verbinden, run, live uitvoer, schuifknop stuurt
  nieuwe code, stop.
- **Nog niet met een echte ESP32.** Dat moet thuis blijken.

## Nog niet

- Bewaren als `main.py`, zodat het programma ook zonder laptop start.
- Wifi (WebREPL) voor de iPad.
- Foutmeldingen uit Python vertalen naar begrijpelijke taal ("regel 7: je bent een haakje vergeten").
