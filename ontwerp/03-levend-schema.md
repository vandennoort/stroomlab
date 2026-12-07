# Ontwerpronde 3: Levend schema

*Concept v0.1 · 7 december 2026*

## Doel

Het schema laat zien **hoe de stroom loopt**, los van waar de draadjes op het breadboard zitten.
Het breadboard laat zien *waar* je iets steekt; het schema laat zien *waarom* het werkt. In de
handleiding is het schema een stil plaatje (`circuit_2.1_led.png`). Bij ons leeft het: de stroom
loopt zichtbaar, het reageert op de code en op het bouwen, en je kunt elk stukje aanwijzen.

## Uitgangspunten

1. **Nooit apart tekenen.** Het schema wordt berekend uit het bouwbestand, net als de netten in
   ronde 1. Klopt het breadboard, dan klopt het schema. Er is niets om bij te houden.
2. **Dezelfde vormtaal als de handleiding.** De bron tekent elke kring als een *baan* van links naar
   rechts: pin-label → onderdelen → GND. Dat nemen we over, zodat je het origineel blijft herkennen.
3. **Twee dieptes**, zoals overal:
   - *Simpel*: gewone woorden bij de onderdelen ("remt de stroom", "lampje"), grote stroomanimatie.
   - *Verdieping*: echte namen en waarden (R1 · 220 Ω), netnamen, spanning per net en stroom in mA.

## Wat er leeft

| Wat | Hoe |
|---|---|
| **Stroom** | Lichtpuntjes lopen van de pin, door de onderdelen, naar GND. Bij aanzetten "vult" de draad zich eerst van links naar rechts. De snelheid volgt de stroomsterkte (zelfde rekenmodel als de speeltuinen). |
| **Code** | "Zoals de code" laat het schema meeknipperen met `led.value(1)` / `sleep(1)` uit het bouwbestand. |
| **Bouwen** | Bij elke bouwstap zie je welke onderdelen er al zijn. Wat nog ontbreekt is een spookcontour; een verbinding die nog niet bestaat is een onderbroken lijn met een open-markering. Zo zie je *waar* de kring nog open is. |
| **Aanwijzen** | Wijs je in het schema een draad (net) of onderdeel aan, dan licht op het breadboard precies hetzelfde op, en andersom. Daaronder staat in één regel wat het is, met de beeldspraak uit de onderdelenkaart. |
| **Spanning** (verdieping) | Bij elk stuk draad de spanning: 3,3 V aan de pin, ± 2,0 V tussen weerstand en LED, 0 V bij GND. Zo zie je dat de weerstand de rest "opeet". |

Het elektrische model blijft zoals afgesproken **aan/uit**: of er stroom loopt, volgt uit de netten.
Alleen de *hoeveelheid* (snelheid van de puntjes, de spanningen in verdieping) komt uit de simpele
wet van Ohm van de speeltuinen: `I = (V − ΣVdrempel) / ΣR` over één baan. Geen echte simulatie.

## Indeling (layout) berekenen

```
bouwbestand ─► netten ─► stroompaden ─► banen ─► schema-elementen ─► SVG
```

- **Baan** = één stroompad: bron-pin, dan om en om net → onderdeel → net, en tot slot GND.
  Elke baan is een horizontale rij. Gedeelde netten (GND) krijgen per baan een eigen symbool,
  precies zoals in de handleiding.
- **Onderdelen** krijgen een vaste breedte per soort; de pootjes worden zo gedraaid dat de stroom
  van links naar rechts loopt (anode links bij een LED).
- **Gedeeltelijk gebouwd:** de indeling komt altijd uit het *complete* bouwbestand, zodat er niets
  verspringt tijdens het bouwen. Per stukje draad kijken we in de analyse van de huidige bouwstap of
  de twee uiteinden al in hetzelfde net zitten.

Eerst alleen voorzien, nu met de bouwbestanden van 5.1 en 2.4 ook gebouwd:

- **Aftakkingen** (5.1 Drukknop): onderdelen die niet in een baan zitten maar aan een net ervan
  hangen, zoals de 10 kΩ naar GND, gaan als verticale tak naar beneden.
- **Ingangen**: een ingangspin (IO14) wordt een label dat op een net "meeluistert", met een eigen
  baan vanaf 3,3 V.
- **Chips** (74HC595): een blok met pinnen, met per uitgang een eigen baan naar rechts.

Hoe het nu werkt:

- **Ingangen als aftakking**: IO14 hangt als label boven de draad tussen knop en 10 kΩ, met "leest 0/1".
  De 10 kΩ zelf zit gewoon in de baan van 3V3 naar GND, precies zoals in de handleiding.
- **Knop**: het schakelsymbool gaat open en dicht; je kunt hem in het schema én op het breadboard
  ingedrukt houden.
- **Chip**: blok links met DS, SHcp, STcp (vanaf IO25/26/27), MR aan 3,3 V en OE aan GND; rechts
  Q0–Q7, elk met een eigen baan. Bij meer dan drie banen wordt het schema compacter en staan de namen
  één keer bovenaan.

## Data en code

- `model/schema.ts`: banen en elementen berekenen uit `Analyse` (puur, getest).
- `model/elektriciteit.ts`: het rekenmodel, verhuisd uit de speeltuinen zodat schema en speeltuinen
  hetzelfde model delen.
- `weergave/SchemaSvg.tsx`: symbolen en animatie.
- In de controleweergave staat het schema naast het breadboard, met gedeelde markering.

## Open vragen

1. ~~Baanvorm of vrijere tekening voor Simpel?~~ **Besloten (7 dec): baanvorm houden**, voor beide dieptes. Simpel verschilt alleen in woorden, niet in vorm.
2. Stroomrichting: we tonen de afgesproken richting (van + naar −). In verdieping staat dat
   elektronen eigenlijk andersom gaan. Genoeg, of wil je een schakelaar "laat elektronen zien"?
