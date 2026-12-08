# Stroomlab

Nederlandse, interactieve leeromgeving voor de SunFounder ESP32 Starter Kit (MicroPython).
Ontwerpkeuzes staan in [`../ontwerp`](../ontwerp).

Nodig: Node.js 20.19 of nieuwer (22 LTS aanbevolen) en git.

```bash
git clone https://github.com/vandennoort/stroomlab.git
cd stroomlab
git checkout main-ve6utd
cd app
npm install
npm run dev      # app op http://localhost:5173 (start op de Bouwtafel)
npm test         # netberekening, stroomlijnen en controles
```

## Structuur

- `src/model/types.ts`: het bouwbestand (typen)
- `src/model/netten.ts`: berekent verbindingen, stroompad en controles uit de plaatsing
- `src/hardware/`: breadboard, ESP32-uitbreidingsbord, onderdelen
- `src/lessen/`: één bestand per les
- `src/weergave/`: controleweergave (2D-breadboard naast het origineel)
