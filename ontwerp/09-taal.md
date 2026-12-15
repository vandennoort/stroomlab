# 09 · Taal: toon en taalbestanden

## Twee lagen, twee tonen

| Laag | Waar | Toon |
|---|---|---|
| **Functioneel en technisch** | Knoppen, meldingen, bouwstappen, uitleg per coderegel, "Werkt het niet?", verdieping | Helder en zakelijk. ESP32, breadboard, LED, bit, puls, latch. Nooit "bordje". |
| **Uitleg met beeldspraak** | "Eerst het idee" bij de code, de beeldspraak en speeltuin op een onderdeelkaart | Beeldend en speels, met een goede metafoor. Niet kinderlijk: een metafoor plaatst het technische in iets wat je al kent. |

Eén metafoor per concept, overal dezelfde. De 74HC595 is een **trein met 8 wagons langs een perron**: passagiers stappen één voor één in (SHcp schuift de trein een wagon door), bij het **fluitsignaal** (STcp, de latch) stapt iedereen tegelijk uit op het perron (de LEDs). Andere voorbeelden: een pin als **kraantje** voor stroom, de knop uitlezen als een **portier** die steeds door het kijkgaatje kijkt, een weerstand als **vernauwing in een tuinslang**, een transistor als **klep in een dikke waterleiding** die een klein straaltje uit een dun slangetje (de basis) openduwt, een zoemer als **trommeltje** waarvan het plaatje bij elke stroomstoot tikt.

## Taalbestanden

Alle tekst staat in `app/src/taal/<code>/`:

```
taal/
  index.ts        kiest de taal, exporteert t (interface) en taalpakket (inhoud)
  types.ts        Taalpakket: wat elke taal moet leveren
  taal.test.ts    elke taal heeft dezelfde lessen en kaarten, met dezelfde opbouw
  nl/
    ui.ts         interfaceteksten, gegroepeerd per scherm (t.code.uitHetBoek, t.esp.run …)
    lessen/       één bestand per les: opbouw én tekst
    kaarten/      één bestand per onderdeelkaart
    kit.ts        de onderdelen uit de doos
    overzicht.ts  hoofdstukken en de lijst van 34 lessen
```

- **Getypt:** `Teksten = typeof nl`. Een nieuwe taal is `export const en: Teksten = { … }`; de compiler meldt elke tekst die ontbreekt. Teksten met een getal of naam erin zijn functies (`t.code.regel(5)`), zodat de woordvolgorde per taal kan verschillen.
- **Lessen per taal als geheel bestand.** Opbouw (gaatjes, pinnen, regelnummers) en tekst staan samen, want zo schrijf je een les het makkelijkst. `taal.test.ts` controleert dat een vertaling precies dezelfde opbouw heeft: een vertaling kan geen bouwstap of pin kwijtraken.
- **Taalkeuze bij het starten:** opgeslagen keuze, anders de taal van de browser, anders Nederlands. Wisselen (`zetTaal`) herlaadt de pagina. Daardoor kan elke module gewoon `import { t } from '../taal'` doen, zonder hooks of context.
- **Een taal toevoegen:** kopieer `taal/nl` naar `taal/en`, vertaal, en zet `en` in `TALEN` in `taal/index.ts`. Daarna een taalkeuze in de interface.

Nog niet verplaatst: de meldingen van de controleweergave (werkmenu voor het invoeren van lessen, alleen voor ons) en de controles in `model/netten.ts`.
