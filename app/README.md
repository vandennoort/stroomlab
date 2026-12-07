# Stroomlab

Nederlandse, interactieve leeromgeving voor de SunFounder ESP32 Starter Kit (MicroPython).
Ontwerpkeuzes staan in [`../ontwerp`](../ontwerp).

```bash
npm install
npm run dev      # controleweergave op http://localhost:5173
npm test         # netberekening en controles
```

## Structuur

- `src/model/types.ts`: het bouwbestand (typen)
- `src/model/netten.ts`: berekent verbindingen, stroompad en controles uit de plaatsing
- `src/hardware/`: breadboard, ESP32-uitbreidingsbord, onderdelen
- `src/lessen/`: één bestand per les
- `src/weergave/`: controleweergave (2D-breadboard naast het origineel)
