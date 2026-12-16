# Plan

*Herijkt 8 december 2026*

Stroomlab is een Nederlandse, interactieve leeromgeving voor de SunFounder ESP32 Starter Kit
(MicroPython), om samen met een kind van 9 te gebruiken. Speels waar het helpt, professioneel in
vormgeving. **Het echte bouwen staat centraal**: het scherm geeft uitleg en instructies, het breadboard
op tafel is het werk.

## Wat er staat

| Bouwsteen | Ontwerp | Stand |
|---|---|---|
| Bouwbestand: één bron van waarheid per les, netten en controles berekend | [01](01-bouwbestand.md) | Werkt. Getoetst met LED, knop, chip, PWM, RGB-LED, cijferdisplay, modules (LCD, ledstrip), transistor en zoemer. |
| Onderdelenkaarten + verzameling | [02](02-onderdelenkaarten.md) | Werkt. Alle 31 onderdelen uit de kit uitgewerkt, elk met een eigen speeltuin en tekening. `kaarten.test.ts` bewaakt dat ze compleet zijn. |
| Levend schema | [03](03-levend-schema.md) | Werkt. |
| 3D-bouwtafel | [04](04-bouwtafel.md) | Werkt (v0.2). |
| Voortgang bewaren | | Werkt, lokaal in de browser. |
| Lessen | | 34 van de 34: hoofdstuk 2 t/m 6 compleet (2.1–2.7, 3.1–3.2, 4.1–4.3, 5.1–5.14, 6.1–6.8). |

## Wat er schuurt

De bouwstenen zijn sterk, maar ze staan los van elkaar, elk in een eigen tabblad. Een les als geheel
bestaat nog niet. De code met uitleg per regel, de speelknoppen en de uitdagingen staan al in de
bouwbestanden, maar je ziet ze nergens. En de controleweergave is een werkscherm voor het invoeren
van lessen, geen scherm voor de gebruiker.

## Volgorde vanaf nu

1. **Lespagina** die alles samenvoegt, in vier vaste stappen: missie, onderdelen, bouwen (3D of
   technische tekening) en code. Eén les, één plek. Zie [ontwerpronde 5](05-lespagina.md). *Klaar.*
2. **Lessenoverzicht** als startscherm: alle 34 lessen per hoofdstuk, met voortgang. Een rustige
   eerste vorm van de spellaag; een wereldkaart kan daar later op voortbouwen. *Eerste opzet klaar.*
3. **Lessen bijvullen, in blokken.** Pas als de lespagina staat, zodat we niet 31 lessen op een vorm
   bouwen die nog verandert. Eerst lessen met bekende onderdelen (2.2, 2.3, 3.1, sensoren in 5.x),
   daarna lessen met losse modules (LCD, ultrasoon, DHT11): die toetsen de open vraag uit ronde 1.
   Onderdelenkaarten groeien per blok mee.
4. **Code-lab.** Eerst speelknoppen en kant-en-klare varianten, daarna een AI-assistent die het
   bouwbestand als context krijgt ([ideeen.md](ideeen.md)). Vraagt eerst een besluit over model,
   kosten en privacy.
5. **Code naar het bordje vanuit de browser** (Web Serial), zodat Thonny niet meer nodig is.
   *Naar voren gehaald en gebouwd voor de laptop (USB), zie [ontwerpronde 6](06-esp32-koppelen.md).
   Wifi voor de iPad is geparkeerd.*

## Vaste besluiten

- Elke les heeft dezelfde vier stappen: Missie → Onderdelen → Bouwen → Code. Extra kijk of uitleg komt
  binnen een stap, niet ernaast ([05](05-lespagina.md)).
- MicroPython, niet Arduino C++.
- Bouwbestanden in TypeScript, met typecontrole.
- Elektriciteit: aan/uit plus een eenvoudig Ohm-model voor de hoeveelheid. Geen echte simulatie.
- Uitleg altijd in twee dieptes: Simpel (standaard) en Verdieping.
- Schema in baanvorm, zoals de handleiding.
- De bouwtafel ondersteunt het echte bouwen en vervangt het niet. Geen digitaal bouwspel.
- Hoofdapparaat: **iPad liggend naast het breadboard**, bediend door volwassene en kind samen.
  De laptop moet ook goed werken; iPad staand werkt ook (tafel boven, paneel eronder).
- Code naar het bordje: via USB vanaf de laptop (Chrome, Edge of Brave). Wifi voor de iPad later.

## Open vragen

- Waar komt de verzameling (eigen scherm of onderdeel van het overzicht)?
- Schakelaar "laat elektronen zien" in het schema?
- Lessen met losse modules: past het bouwbestand zonder aanpassing? *Met een kleine uitbreiding wel,
  getoetst met LCD en ledstrip ([01](01-bouwbestand.md)). Ultrasoon en DHT11 (sensoren) nog niet.*
- Code-lab: welk AI-model, waar draait het, wat mag een kind ermee?
