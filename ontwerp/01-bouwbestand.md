# Ontwerpronde 1 — Het bouwbestand

*Concept v0.1 · 7 december 2026*

## Waarom een bouwbestand

In de handleiding staan schema en bedrading alleen als plaatje. Voor alles wat we willen
(levend schema, 3D-bouwtafel, stap-voor-stap bouwen, codelab, probleemoplossing) hebben we een
beschrijving nodig die de computer kan lezen. Het bouwbestand is die ene bron van waarheid per les.

## Kernidee: je beschrijft alleen wat je fysiek doet

We leggen vast **waar elk pootje en elke draad in het breadboard zit**. Al het andere wordt daaruit
*berekend*:

```
plaatsing op breadboard  ──►  verbindingen (netten)  ──►  stroompad  ──►  levend schema / animatie
                         └──►  3D-scène + bouwstappen
                         └──►  controle: "zit alles goed?"
```

Omdat het breadboard vaste regels heeft (de 5 gaatjes a–e van één kolom zijn verbonden, f–j ook,
de stroomrails over de hele lengte), weten we na de plaatsing precies welke pootjes met elkaar
verbonden zijn. Het schema hoeven we dus niet apart te tekenen of bij te houden; het kan nooit
afwijken van de bedrading.

## Drie lagen

| Laag | Wat | Hoe vaak |
|---|---|---|
| **Bibliotheek: hardware** | Breadboard (gaatjes, rails), ESP32 + uitbreidingsbord (headers, pinnamen), per onderdeel de pootjes, 3D-model, elektrisch gedrag | Eén keer, groeit mee |
| **Bibliotheek: onderdelenkaarten** | Uitleg per onderdeel in twee dieptes, interactieve demo, "verzameld"-status | Eén per onderdeel (31) |
| **Les** | Meta, gebruikte onderdelen, plaatsing, draden, bouwstappen, code met annotaties, verwachting, probleemoplossing, uitdagingen | Eén per les (34) |

De app maakt van elk bouwbestand dezelfde vier stappen: Missie → Onderdelen → Bouwen → Code. Welk
veld waar terechtkomt, staat in [de lijn voor elke les](05-lespagina.md). `uitdagingen` heeft geen
eigen stap: dat worden suggesties bij de AI-assistent.

## Uitleg in twee dieptes

Omdat het platform voor volwassenen én kinderen is, heeft elke uitleg (in onderdelen, stappen en
coderegels) twee niveaus:

- **simpel** — de beeldspraak, kort, zonder vakjargon ("de weerstand is een smalle kraan")
- **verdieping** — wat er technisch gebeurt, met de echte termen ("beperkt de stroom tot ± 6 mA")

De interface toont standaard *simpel* met een "Vertel me meer"-uitklap; de gebruiker kan ook een
voorkeur instellen.

## Breadboard-coördinaten

- Kolommen 1–63, rijen `a–e` (bovenste helft) en `f–j` (onderste helft): gaatje `f26`.
- Rails: `top-` / `top+` / `bottom-` / `bottom+`, met kolom: `bottom-:21`.
- Bord-pinnen via de header van het uitbreidingsbord: `esp32:IO26`, `esp32:GND`, `esp32:3V3`.

## Voorbeeld: les 2.1 "Hallo, LED!"

Afgeleid van `_images/2.1_hello_led_bb.png` en de MicroPython-code uit de handleiding.

```yaml
id: 2.1-hallo-led
titel: Hallo, LED!
hoofdstuk: licht
volgorde: 1
duur_min: 15
leerdoelen:
  - Een stroomkring sluiten: van pin, via weerstand en LED, naar GND
  - Waarom een LED een weerstand nodig heeft
  - Een pin aan- en uitzetten vanuit code

missie:
  simpel: >
    Je eerste lampje laten knipperen. Klinkt klein, maar hiermee doe je precies
    wat elk elektronisch apparaat doet: de computer zet stroom aan en uit.
  verdieping: >
    Het "Hello, world" van hardware: een GPIO-pin als digitale uitgang
    schakelen tussen 3,3 V (HIGH) en 0 V (LOW).

onderdelen:               # verwijst naar de hardwarebibliotheek
  - id: led1
    type: led
    eigenschappen: { kleur: rood }
  - id: r1
    type: weerstand
    eigenschappen: { waarde: 220Ω }   # kleurcode rood-rood-zwart-zwart-bruin
  - id: d1
    type: draad
    eigenschappen: { kleur: zwart }
  - id: d2
    type: draad
    eigenschappen: { kleur: blauw }
  - id: d3
    type: draad
    eigenschappen: { kleur: zwart }

plaatsing:                # pootje → gaatje
  led1.kathode: f25       # kort pootje (−)
  led1.anode:   f26       # lang pootje (+)
  r1.1:         h26
  r1.2:         h30
  d1: [j25, bottom-:25]
  d2: [j30, esp32:IO26]
  d3: [bottom-:21, esp32:GND]

# NIET handmatig: het systeem berekent hieruit de netten:
#   net A: esp32:IO26 · d2 · r1.2
#   net B: r1.1 · led1.anode
#   net C: led1.kathode · d1 · rail bottom- · d3 · esp32:GND
# en het stroompad: IO26 → r1 → led1 → GND

bouwstappen:
  - doel: [led1]
    titel: Zet de LED in het breadboard
    simpel: Lange poot rechts in f26, korte poot links in f25.
    verdieping: De LED is een diode; stroom gaat alleen van anode (+) naar kathode (−).
    valkuil: Verkeerd om? Dan blijft hij gewoon uit — er gaat niets stuk.
  - doel: [r1]
    titel: Plaats de weerstand
    simpel: Van h26 naar h30. Richting maakt niet uit.
    verdieping: 220 Ω beperkt de stroom tot ongeveer (3,3 − 2,0) / 220 ≈ 6 mA.
  - doel: [d2]
    titel: Signaaldraad naar IO26
    simpel: Blauwe draad van j30 naar IO26 op het bord.
  - doel: [d1, d3]
    titel: De weg terug (GND)
    simpel: Zwarte draad van j25 naar de min-rail, en van de min-rail naar GND.
    verdieping: Zonder retourpad is de kring niet gesloten en loopt er geen stroom.

code:
  bestand: 2.1_hello_led.py
  bron: |
    import machine
    import time

    led = machine.Pin(26, machine.Pin.OUT)

    while True:
        led.value(1)
        time.sleep(1)
        led.value(0)
        time.sleep(0.5)
  annotaties:             # gekoppeld aan regelnummers
    - regels: [1, 2]
      simpel: We pakken twee gereedschapskisten: één voor de pinnen, één voor tijd.
    - regels: [4]
      simpel: Pin 26 wordt een uitgang — wij bepalen of er stroom uitkomt.
      verdieping: machine.Pin(26, machine.Pin.OUT) configureert GPIO26 als push-pull output.
      koppeling: [esp32:IO26]          # licht op in schema en 3D
    - regels: [6]
      simpel: Alles hieronder blijft zich herhalen, voor altijd.
    - regels: [7]
      simpel: Stroom aan → lampje aan.
      koppeling: [stroompad]           # animatie: stroom gaat lopen
    - regels: [9]
      simpel: Stroom uit → lampje uit.
  speelknoppen:           # waarden die je in de interface kunt verschuiven
    - regel: 8
      waarde: 1
      label: Hoe lang aan (seconden)
      bereik: [0.05, 3]
    - regel: 10
      waarde: 0.5
      label: Hoe lang uit (seconden)
      bereik: [0.05, 3]

verwachting:
  simpel: De LED knippert — 1 seconde aan, een halve seconde uit.

probleemoplossing:
  - symptoom: LED blijft uit
    controleer:
      - De LED zit verkeerd om → draai hem.
      - Blauwe draad zit niet in IO26 → vergelijk met stap 3.
      - De zwarte draad naar GND ontbreekt → de kring is niet gesloten.
  - symptoom: Thonny ziet het bordje niet
    controleer:
      - Rechtsonder "MicroPython (ESP32)" gekozen?
      - USB-kabel die ook data doet (niet alleen opladen)?

uitdagingen:
  - titel: SOS
    opdracht: Laat de LED SOS seinen in morse (··· ––– ···).
  - titel: Andere pin
    opdracht: Verplaats de blauwe draad naar IO25 en pas de code aan.
    toegestane_pinnen: [IO13, IO12, IO14, IO27, IO25, IO33, IO32]
  - titel: Wat als…
    opdracht: Voorspel wat er gebeurt zonder weerstand. (Niet doen — beantwoord de vraag!)
```

## Besluiten

- **Opslagformaat: TypeScript** met typecontrole, zodat een niet-bestaand gaatje of onderdeel meteen
  een fout geeft. (Het YAML-voorbeeld hierboven is alleen voor de leesbaarheid.)
  In de TypeScript-versie staat de plaatsing bij het onderdeel zelf
  (`{ id: 'led1', type: 'led', pootjes: { anode: 'f26', kathode: 'f25' } }`), zodat de pootjesnamen
  per type gecontroleerd worden. Zie `app/src/lessen/2.1-hallo-led.ts`.
- **Elektrisch gedrag: eerst alleen aan/uit.** Het stroompad loopt wel of niet; echte simulatie later.

- **Invoeren: Claude leest af, mens controleert.** Claude zet per les een concept-bouwbestand klaar
  op basis van de bedradingstekening en de tekst. Een controleweergave tekent het bouwbestand als
  breadboard naast het originele plaatje, zodat afwijkingen in één oogopslag zichtbaar zijn. De
  typecontrole vangt structurele fouten af. Die controleweergave is de eerste, platte versie van
  de bouwtafel. Een klik-editor kan later, voor eigen experimenten.

## Open vragen voor de volgende ronde

4. **Lessen met modules** (ultrasoon, DHT11, LCD) worden vaak direct met draadjes op het bord
   aangesloten in plaats van in het breadboard. Het model ondersteunt dat via `esp32:` en
   `module:` aansluitpunten, maar dat moeten we bij les 5.12 of 2.6 nog toetsen.
   *Getoetst met 2.6 en 2.7, zie hieronder: het werkt met `mod:<model>:<pin>`.*

## Uitbreiding (7 december): knop, chip en toestand

Getest met de bouwbestanden van **5.1 Knop lezen** en **2.4 Lichtslinger met een 74HC595**.

- **Drukknop** (`type: 'knop'`): vier pootjes `a1 a2 b1 b2`. a1–a2 en b1–b2 zijn binnenin altijd één
  net; indrukken legt een brug van a naar b.
- **Chip** (`type: 'chip'`, `model: '74hc595'`): alleen `pin1`. De andere 15 gaatjes volgen eruit, want
  een chip staat altijd over het middenkanaal (pin 1 in rij f = inkeping links). De analyse controleert
  VCC, GND, OE en MR, en meldt welke er niet goed zit.
- **Toestand**: het bouwbestand zegt hoe alles vastzit; de toestand zegt wat er nú aan is (hoge
  uitgangen, ingedrukte knoppen, de waarde van elke chip). Stroompaden hangen van de toestand af,
  netten niet. Het schema gebruikt de toestand "alles aan", zodat er niets verspringt.
- **Bronnen**: een hoge ESP32-uitgang, de 3,3 V-pin (altijd), en elke chipuitgang die aan staat.
- **Ingangen**: een ingang leest 1 als zijn net boven de halve voedingsspanning zit. Heeft een ingang
  geen weerstand naar GND of 3,3 V, dan waarschuwt de analyse dat hij zweeft.
- **Gedrag** per les, voor "Zoals de code": `knipper` (2.1), `volg` (5.1: LED volgt knop) en
  `patroon` (2.4: de reeks getallen uit de code, elke 200 ms).
- `bordKolom`: onder welke breadboardkolom het uitbreidingsbord staat, zodat de draden lopen zoals in
  de brontekening.

## Uitbreiding (15 december): hoofdstuk 2 compleet

Getest met de bouwbestanden van **2.2 t/m 2.7**. Wat erbij kwam:

- **PWM** (2.2, 2.3): de toestand kent per pin een duty cycle (`pwm`, 0–1). Een pin met duty 0 is
  geen bron; anders schaalt de stroom mee. Helderheid = helderheid bij volle stroom × √duty.
  Gedrag `adem` (oplopen en weer af, zoals de for-lussen in 2.2).
- **Bruggen** in plaats van één brug per onderdeel: een onderdeel kan meer stroomwegen hebben. Elke brug
  heeft een sleutel (`rgb1.rood`, `seg1.a`), een richting en eventueel een lichtkleur of weerstand.
- **RGB-LED** (`type: 'rgb-led'`): pootjes `rood kathode groen blauw`, gemeenschappelijke kathode.
- **Cijferdisplay** (`type: 'cijfer'`): alleen `pin1` (segment e, rij h). Pinnen 1–5 onder in rij h,
  6–10 boven in rij d, zoals het display in de brontekening staat. Gemeenschappelijke kathode (com1/com2).
- **Modules** (`type: 'module'`, `model: 'lcd1602' | 'ws2812'`): hangen met draden direct aan de ESP32.
  Aansluitpunten heten `mod:<model>:<pin>`, bijvoorbeeld `mod:lcd1602:SDA`. Ze krijgen een vaste plek
  rechts van het uitbreidingsbord (niet op schaal met de brontekening); één module per model per les.
  De analyse controleert dat voeding en GND goed zitten en waarschuwt bij een losse datapin. Wat een
  module laat zien (tekst op het LCD, kleuren van de strip) staat in het gedrag.
- Gedrag `reeks`: een lijst beelden met elk een duur, PWM per pin en/of wat de modules tonen (2.3, 2.6,
  2.7). Een programma dat één keer loopt (2.6) wordt in de simulatie herhaald.
- Staat niets op het breadboard, dan staat het breadboard ook niet in de onderdelenlijst.
- `model/bouwbestanden.test.ts` controleert elke les: geen fouten of onbedoelde waarschuwingen, elk
  onderdeel in precies één bouwstap, annotaties alleen op regels met code, speelknoppen op een regel
  waar hun waarde staat, en koppelingen alleen naar pinnen die gebruikt worden.
- `model/schakelschemas.test.ts` legt per les de netlijst vast zoals die uit het schakelschema
  (`_images/circuit_<les>.png`) is afgelezen, plus de weerstandswaarden. De netten die de analyse uit de
  breadboardplaatsing berekent, moeten daar precies mee overeenkomen. Zo controleren twee onafhankelijke
  bronnen elkaar: een verkeerd gaatje in de breadboardtekening valt op tegen het schema. Een nieuwe les
  is pas af als haar schakelschema in deze test staat.

## Uitbreiding (15 december): hoofdstuk 3, geluid

Getest met **3.1 Piep!** en **3.2 Eigen melodie**.

- **Transistor** (`type: 'transistor'`, S8050 NPN): pootjes `e b c`. Twee bruggen: basis → emitter
  (`t1.be`, 0,7 V drempel) is er altijd; collector → emitter (`t1.ce`, 0,2 V) alleen als de transistor
  open staat. De analyse zoekt eerst met alle transistors dicht, zet daarna de transistors open waar
  basisstroom loopt, en zoekt opnieuw. Zo zie je in het schema twee kringen: de kleine stuurstroom
  (IO14 → 1 kΩ → basis) en de grote (3V3 → zoemer → collector).
- Een brug kan een eigen `drempel` hebben (transistor), naast de drempel van een LED-kleur.
- **Zoemer** (`type: 'zoemer'`, `soort: 'actief' | 'passief'`): pootjes `plus min`, ± 100 Ω belasting.
  In de tekening en in 3D gaan er golven vanaf zolang er stroom loopt.
- **Geluid**: bij "Code" klinkt de zoemer echt (Web Audio), als het geluid aan staat. Een actieve zoemer
  op zijn eigen toon (± 2,3 kHz); een passieve alleen op de toon uit het gedrag (`Beeld.toon`, in Hz).
  Bij "Aan" blijft het stil, anders piept het continu.
- Zonder breadboard (alleen modules) verbergen de tafel en de tekening het breadboard.

## Uitbreiding (15 december): hoofdstuk 4, beweging

Getest met **4.1 Kleine ventilator**, **4.2 Pompen** en **4.3 Zwaaiende servo**.

- **L293D** (`type: 'chip'`, `model: 'l293d'`): pinnen `EN12 1A 1Y GND4 GND5 2Y 2A VCC2 EN34 3A 3Y GND12
  GND13 4Y 4A VCC1`. De vier GND-pinnen zitten binnenin aan elkaar. Per kanaal (xA → xY, met de EN van
  het paar aan 5 V): ingang hoog → uitgang is een bron op de spanning van VCC2 (5 V); ingang laag →
  uitgang is een "put": daar eindigt een stroompad, net als bij GND (`Stroompad.eind`). In het schema
  eindigt zo'n baan bij een pijltje met de uitgang (`2Y`) in plaats van het GND-teken.
- Controles voor de L293D: VCC1, VCC2 en GND moeten aangesloten zijn (fout); de EN van een kanaal
  waar iets aan hangt moet aan 5 V (fout); de ingang van zo'n kanaal hoort aan een ESP32-pin
  (waarschuwing).
- **Alle richtingen**: de analyse "met alles aan" (`volleToestand`, voor het schema en de controles)
  laat elke uitgang van een motordriver tegelijk bron én put zijn. Het schema toont dan beide banen
  door de motor (1Y → motor → 2Y en 2Y → motor → 1Y); bij "Code" loopt steeds één ervan.
  "Aan" (`aanPinnen`) zet de tweede ingang van elk paar (2A, 4A) uit, zodat de motor één kant op draait.
- **Motor, pomp, servo** zijn modules naast het bord, net als het LCD. Nieuw is pinsoort `klem`: een
  lipje van een motor, zonder plus of min. Een motor is een brug die beide kanten op mag (`draait`);
  stroom van `naar` naar `van` is linksom (`draairichting`). De propeller en de waterstraal volgen de
  richting en de duty. De servo krijgt zijn stand uit het gedrag (`ModuleBeeld.hoek`, 0–180°).
- Een module zit standaard rechts naast het bord, ook als hij met draden aan het breadboard hangt.
  Het overzicht in 3D wordt dan breder, zodat de motor in beeld blijft.

## Uitbreiding (15 december): hoofdstuk 5, sensoren

Getest met **5.2 t/m 5.14**: kantelschakelaar, obstakel-, lijn- en bewegingssensor, transistor als
schakelaar, LDR, potmeter, bodemvocht, thermistor, joystick, ultrasoon, DHT11 en IR-ontvanger.

- **Losse sensoren** (`type: 'sensor'`, `model: 'kantel' | 'ldr' | 'thermistor' | 'potmeter' | 'dht11' | 'ir'`)
  steken in het breadboard, met `pootjes` zoals een module zijn `pinnen` heeft. De pinsoorten staan
  in `hardware/sensoren.ts`. **Sensormodules** (obstakel, lijn, pir, grond, joystick, ultrasoon) zijn
  gewone modules naast het bord, met twee nieuwe pinsoorten: `uit` (digitaal signaal naar de ESP32)
  en `analoog` (een spanning tussen 0 en 3,3 V).
- **Regelaars.** Elke sensor heeft schuifjes, schakelaars of toetsen (`REGELAARS`), met een
  standaardwaarde. De stand staat in `Toestand.sensoren` (sleutel `id.sleutel`). Je ziet ze in het
  **sensorpaneel** op de bouwtafel en in de controleweergave.
- **Wat een sensor elektrisch doet.** Kantel: een schakelaar die dicht is als hij rechtop staat.
  LDR en thermistor: een weerstand die met licht of temperatuur verandert. Potmeter: twee weerstanden
  in serie, met de loper ertussen. Een module geeft op zijn `uit`- of `analoog`-pin een spanning,
  maar alleen als hij voeding heeft.
- **Lezen.** De gedragsvormen `lees` (alleen inlezen), `analoog` (een analoge ingang stuurt de
  helderheid van een uitgang) en `volg` met `omgekeerd` lezen de spanning op een pin uit de
  berekende netten. `Les.uitvoer` bootst na wat de code print (in de Thonny-shell), uit een `Meting`
  met `digitaal`, `analoog` (0–4095), `spanning` en de stand van de regelaars.
- **Meer takken per bron.** Een bron (3V3, 5V) kan nu meer stroompaden voeden: één per tak die
  uit het bron-net vertrekt en ergens uitkomt. Nodig voor 5.6, waar 3,3 V zowel de knop als de LED
  aan de collector voedt.
- Controles: een ontbrekend pootje is een fout. Een losse `klem`-pin (behalve NC van de DHT11) is
  een waarschuwing. Een `uit`- of `analoog`-signaal hoort aan een ESP32-pin; een pin die alleen
  kan inlezen (IO34–39) mag ook. Een ingang die met een `uit`-signaal of via een weerstand aan
  GND/3V3 hangt, telt niet als zwevend.

## Uitbreiding (16 december): hoofdstuk 6, spelletjes en projecten

Getest met **6.1 t/m 6.8**: fruitpiano, stromend licht, licht-theremin, parkeerhulp, kleurverloop,
digitale dobbelsteen, raad het getal en plantenwachter.

- **Gedragsvorm `programma`.** Voor code met een toestand (een spel, een ijkmoment, een teller):
  `{ soort: 'programma', tikMs, start, stap(meting, geheugen, ms) }`. Elke tik meet de schakeling
  opnieuw en geeft terug wat er hoog staat, PWM, toon, chipwaarden, wat de modules laten zien en wat
  de code print. Het `geheugen` (getallen) blijft tussen de tikken bewaard, per les. Terug naar een
  eerdere tik begint opnieuw. Bij "Stroom aan" laten de modules de eerste tik zien.
- **Interne pull-up/-down.** `Signaal.intern: 'op' | 'neer'`: de ESP32 houdt de ingang zelf vast,
  zodat een knop zonder weerstand op het breadboard niet "zweeft" (6.6 en 6.8).
- **Meer modules in één les.** Met meer dan één module liggen ze onder elkaar naast het bord, in de
  volgorde van de les (`indelingVan` in weergave/geometrie.ts). Met één module verandert er niets.
  Een test controleert dat modules nooit over elkaar liggen.
- **Fruit** (`model: 'fruit'`): acht stukken fruit als één module, elk aan een aanraakpin. De pinnen
  heten naar hun noot (C4–C5). Geen voeding, dus geen stroompad; `Meting.verbonden(pin, sleutel)`
  zegt of de draad naar dat stuk fruit vastzit.
- **Bedrading.** 6.1 gebruikt het uitbreidingsbord, waar de tekening een losse ESP32 in het
  breadboard laat zien; elektrisch is het gelijk. In 6.6 volgt de knop de tekening, de tekst en de
  code (naar GND), niet het schakelschema (naar 3,3 V). Ingesprongen code die in de handleiding kapot
  is (6.2, 6.8) is hersteld.

