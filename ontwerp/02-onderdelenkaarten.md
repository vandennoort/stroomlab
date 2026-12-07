# Ontwerpronde 2: Onderdelenkaarten

*Concept v0.1 · 7 december 2026*

## Doel

Per onderdeel één kaart die uitlegt **wat het doet, waarom, en hoe je het herkent**. Eerst in gewone
taal met beeldspraak, met verdieping voor wie meer wil. Het belangrijkste: je kunt ermee **spelen**
voordat je het in een schakeling gebruikt.

De bron heeft per onderdeel een pagina met specificaties ("Typical tPD = 14 ns"), een paar plaatjes
en een technische uitleg. Wij draaien dat om: eerst begrijpen, dan pas de details.

## Opbouw van een kaart

Elke kaart heeft dezelfde vaste secties, zodat je na twee kaarten weet waar je moet kijken.

| # | Sectie | Wat |
|---|---|---|
| 1 | **Kop** | Naam, beeldspraak in één regel ("eenrichtingsdeur met een drempel"), soort (lichtbron, remmer, sensor, chip), en een badge **heeft richting / geen richting** |
| 2 | **In het kort** | Twee à drie zinnen in gewone taal |
| 3 | **Speeltuin** | Een interactieve demo, uniek per onderdeel. Je verandert iets en ziet direct het effect |
| 4 | **Zo herken je hem** | Een grote tekening met aanklikbare punten (lange poot, platte kant, kleurringen…) |
| 5 | **Let op** | De valkuilen uit de praktijk |
| 6 | **Verdieping** | Formules, echte termen, tabellen uit de bron. Ingeklapt, tenzij je "met verdieping" aanzet |
| 7 | **Test jezelf** | Twee à drie vragen. Alles goed → **Begrepen** (glimmende badge) |
| 8 | **Gebruikt in** | De lessen waarin het onderdeel voorkomt, automatisch afgeleid uit de bouwbestanden |

**Richting** is een vast kenmerk van elke kaart: het is precies de vraag die je bij elk nieuw
onderdeel moet stellen ("maakt het uit hoe ik hem erin steek?").

## Verzameling (spelelement)

Een overzicht van alle 31 onderdelen uit de kit. Elk onderdeel heeft een status:

- **Nog te ontdekken**: grijs, met de naam en in welke les hij voor het eerst voorkomt
- **Ontdekt**: de kaart staat open, en je kunt erin spelen
- **Begrepen**: de vragen zijn goed beantwoord; het onderdeel krijgt een bewegende lichtrand (border-beam)

Voortgang wordt lokaal in de browser bewaard. Later kan "ontdekt" automatisch gebeuren als je een
les start waarin het onderdeel voorkomt.

## Speeltuinen voor de eerste twee kaarten

**LED: de eenrichtingsdeur met een drempel**
- Schuif de spanning van 0 naar 3,3 V: onder de drempel (rood ± 2,0 V) blijft hij donker, erboven gaat hij aan.
- Wissel van kleur: blauw en wit hebben een hogere drempel (± 3,1 V), dus op 3,3 V met 220 Ω branden ze
  zwakker. Dat zie je in de praktijk ook.
- Draai hem om: de deur zit op slot, er loopt niets en er gaat niets stuk.

**Weerstand: de smalle plek in de tuinslang**
- Schuif door de standaardwaarden (10 Ω tot 10 kΩ): de buis wordt smaller of breder, de stroom loopt
  sneller of trager, de LED wordt feller of zwakker.
- De kleurringen veranderen mee, en de waarde staat er in gewone getallen bij.
- Onder ± 65 Ω: waarschuwing. Te veel stroom voor de LED (max ± 20 mA) en ook voor de ESP32-pin.

Beide demo's rekenen met de wet van Ohm, `I = (V − Vdrempel) / R`. Dat is genoeg om het gedrag te
laten zien; het is geen precieze simulatie.

## Data en code

- **Inhoud als data** (`src/kaarten/<onderdeel>.ts`): teksten, herkenpunten, valkuilen, verdieping, vragen.
- **Speeltuin en tekening als component** (`src/kaarten/demos/`): elke demo is uniek, dus geen data.
- **"Gebruikt in"** wordt berekend uit de lessen, net als de netten in ronde 1.

## Libraries.dev

- **distortion-waves**: na de laatste goede quizvraag rolt een golf vanaf dat antwoord over de quiz en onthult de beloning. (Eerst metal-fx geprobeerd; afgevallen.)
- **border-beam** ook voor de badge "Begrepen" en de rand om begrepen onderdelen in de verzameling.
- **border-beam**: een rustige gloed om de speeltuin, zodat je ziet waar je kunt spelen.

## Open vragen

1. ~~Werkt de vaste kaartopbouw ook voor een chip als de 74HC595?~~ Ja, getest. Alle acht secties passen zonder nieuwe velden. Wat wél veranderde:
   - Kaarten hangen nu aan de kit-sleutel (`sleutel`), niet aan het bouwbestandtype; `type` is optioneel. De 74HC595 heeft nog geen bouwbestandtype.
   - "Gebruikt in" komt uit `inHandleiding` (lesnummers uit de handleiding). Lessen die al in Stroomlab staan zijn gemarkeerd, de rest is gestippeld.
   - Een herkenpunt kan een groep pinnen aanwijzen (bijv. alle uitgangen Q0–Q7), niet alleen één plek.
   - De speeltuin is stapsgewijs (schuif / fluitsignaal) in plaats van een schuifregelaar: de speeltuin blijft per onderdeel een eigen component.
2. Moet de verzameling een eigen scherm zijn, of komt hij later in de wereldkaart van de spellaag?
