# Ideeën voor later

Ideeën die we willen bewaren, maar nog niet uitwerken. Nieuwe ideeën komen bovenaan.

---

## Code-lab: zelf code aanpassen en varianten bedenken met AI

*Vastgelegd 8 december 2026 · nog niet uitgewerkt*

**Het idee.** Bij elke les zit voorbeeldcode in MicroPython. Die wil je niet alleen lezen, maar ook
zelf aanpassen en uitproberen. En omdat we precies weten welk circuit je hebt gebouwd (het
bouwbestand), kan AI helpen bedenken wat je er nog meer mee kunt: **dezelfde opbouw, andere code**.

**Waarom het past.** Het bouwbestand kent elk onderdeel, elke pin en elk stroompad. Daarmee kan
een AI-assistent code schrijven die gegarandeerd bij jouw schakeling past. Geen "sluit eerst een
servo aan", maar "met jouw LED op IO26 kun je ook dit doen".

**Mogelijke vormen** (nog kiezen):

- **Speelknoppen in de code.** Die bestaan al in het bouwbestand (`speelknoppen`): waarden als de
  knippertijd aanpassen met een schuifje.
- **Variantkaartjes.** Een paar kant-en-klare suggesties per les, zoals: "Laat hem SOS seinen",
  "Langzaam in- en uitfaden (PWM)", "Hartslag-ritme". Met één klik zie je de code en het verschil.
- **Vraag het aan de AI.** Een chat die het bouwbestand als context meekrijgt: "Wat kan ik nog meer
  met dit circuit?" of "Maak er een verkeerslicht van." Het antwoord is uitgelegde code, op het
  niveau Simpel of Verdieping.
- **Simulatie meteen mee.** Een variant draait direct in het levend schema en op de bouwtafel
  ("Zoals de code"), vóór je hem op het echte bordje zet.
- **Naar het bordje.** De code via Web Serial meteen op de ESP32 zetten (dat stond al gepland bij de
  keuze voor MicroPython).

**Open vragen**

- Welk model en waar draait het (sleutel, kosten, privacy voor een kind)?
- Hoe controleren we dat AI-code alleen pinnen gebruikt die in het circuit zitten? Bijvoorbeeld
  door de code te toetsen tegen `signalen` in het bouwbestand.
- Hoe simuleren we willekeurige code? Nu is "Zoals de code" per les beschreven (`gedrag`), niet
  echt uitgevoerd. Mogelijk een beperkte MicroPython-interpreter in de browser voor `Pin`,
  `sleep` en `PWM`.
- Hoe houden we het leerzaam: zelf proberen eerst, AI als hulp, niet als vervanging?
