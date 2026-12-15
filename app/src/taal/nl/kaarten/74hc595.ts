import type { OnderdeelKaart } from '../../../model/kaart'

export const schuifregisterKaart: OnderdeelKaart = {
  sleutel: '74hc595',
  type: 'chip',
  inHandleiding: ['2.4', '2.5', '6.6'],
  naam: '74HC595',
  beeldspraak: 'Een treintje met 8 wagons: de passagiers stappen één voor één in, en bij het fluitsignaal stappen ze allemaal tegelijk uit op het perron',
  soort: 'chip',
  richting: {
    heeft: true,
    uitleg: 'De inkeping aan één kant wijst de goede richting. Verkeerd om zitten voeding en GND omgedraaid: de chip wordt heet en kan stukgaan.',
  },
  inHetKort: {
    simpel:
      'De ESP32 heeft maar een beperkt aantal pinnen. Met deze chip stuur je 8 LEDs aan met maar 3 draden. Je schuift de standen één voor één de chip in, en met één signaal gaan alle LEDs tegelijk aan of uit.',
    verdieping:
      'De 74HC595 is een 8-bits schuifregister met serieel in, parallel uit. Bits komen binnen via DS en schuiven één plaats op bij elke stijgende flank van SHcp. Een stijgende flank van STcp kopieert het schuifregister naar het opslagregister, dat direct op de uitgangen Q0–Q7 zit. Via Q7′ koppel je meerdere chips achter elkaar.',
  },
  speeltuin: {
    titel: 'Laad de trein',
    opdracht: 'Kies aan of uit, laat de passagier instappen (SHcp) en geef het fluitsignaal (STcp). Lukt het om alleen de eerste en de laatste LED aan te krijgen? Of laat de ESP32 zelf een trein vullen en wegsturen.',
  },
  herkennen: [
    { id: 'inkeping', label: 'Inkeping en pin 1', uitleg: 'De halve maan aan de korte kant is de bovenkant. Pin 1 zit links ernaast; daarna tel je tegen de klok in rond tot pin 16.' },
    { id: 'uitgangen', label: 'Uitgangen Q0–Q7', uitleg: 'De 8 uitgangen. Hier komen de LEDs aan. Q0 zit apart, op pin 15; Q1 tot en met Q7 op pin 1 tot en met 7.' },
    { id: 'ds', label: 'DS: data', uitleg: 'Hier zet de ESP32 de volgende bit klaar: aan (1) of uit (0).' },
    { id: 'shcp', label: 'SHcp: schuiven', uitleg: 'Elke puls schuift alle bits één plek op en neemt de nieuwe bit van DS op. (De trein schuift één wagon door.)' },
    { id: 'stcp', label: 'STcp: doorzetten (latch)', uitleg: 'Eén puls en alle 8 bits gaan tegelijk naar de uitgangen: de LEDs veranderen. (Het fluitsignaal: iedereen stapt uit.)' },
    { id: 'q7s', label: "Q7′: doorgeven", uitleg: 'De bit die er aan het eind uit schuift, komt hier naar buiten. Zo koppel je een tweede chip voor 16 LEDs.' },
    { id: 'stuur', label: 'OE en MR: vastzetten', uitleg: 'OE aan GND betekent "uitgangen aan". MR aan 3,3 V betekent "niet wissen". In de kit zet je ze zo vast.' },
    { id: 'voeding', label: 'VCC en GND', uitleg: 'De voeding: pin 16 naar 3,3 V, pin 8 naar GND.' },
  ],
  letOp: [
    'Zet de chip over het middenkanaal van het breadboard, zodat elke pin een eigen kolom heeft.',
    'Let op de inkeping: verkeerd om kan de chip stukmaken. Dit is het eerste onderdeel waarbij dat echt uitmaakt.',
    'Elke uitgang heeft nog steeds een eigen weerstand nodig voor zijn LED.',
    'Verandert er niets na het schuiven? Dan ben je de puls op STcp (latch) vergeten.',
  ],
  verdieping: {
    tekst: [
      'Bij MSB-first gaat het eerste bit dat je verstuurt het verst: na 8 keer schuiven zit het op Q7. Daarom stuurt de code de bits van hoog naar laag.',
      'Het opslagregister houdt de LEDs stabiel terwijl je de volgende byte inschuift. Zonder die tussenstap zou je de bits zien voorbijflitsen.',
      'MicroPython-code uit de handleiding: rclk.off(), dan 8 keer srclk.off() → sdi.value(bit) → srclk.on(), en tot slot rclk.on().',
    ],
    tabel: {
      kop: ['Pin', 'Naam', 'Functie', 'In de kit'],
      rijen: [
        ['14', 'DS', 'Data in', 'IO25'],
        ['11', 'SHcp', 'Klok schuifregister', 'IO26'],
        ['12', 'STcp', 'Klok opslag (latch)', 'IO27'],
        ['13', 'OE (CE)', 'Uitgangen aan (laag = aan)', 'GND'],
        ['10', 'MR', 'Wissen (laag = wissen)', '3,3 V'],
        ['15, 1–7', 'Q0–Q7', 'Uitgangen', 'LEDs'],
        ['9', "Q7′", 'Serieel uit', '—'],
        ['16 / 8', 'VCC / GND', 'Voeding', '3,3 V / GND'],
      ],
      bron: 'SunFounder-handleiding, onderdeel 74HC595 en les 2.4',
    },
  },
  vragen: [
    {
      vraag: 'Hoeveel pinnen van de ESP32 heb je nodig om met één 74HC595 acht LEDs aan te sturen?',
      opties: ['3', '8', '16'],
      juist: 0,
      waarom: 'DS (data), SHcp (schuiven) en STcp (doorzetten). De andere pinnen van de chip zet je vast aan 3,3 V of GND.',
    },
    {
      vraag: 'Je hebt 8 keer geschoven, maar de LEDs veranderen niet. Wat ben je vergeten?',
      opties: ['Nog een keer schuiven', 'De puls op STcp (latch)', 'De data op DS zetten'],
      juist: 1,
      waarom: 'De bits staan in het schuifregister, maar ze gaan pas naar de uitgangen als STcp een puls geeft.',
    },
    {
      vraag: 'Wat gebeurt er als je de chip verkeerd om in het breadboard zet?',
      opties: ['Niets, hij werkt beide kanten op', 'De LEDs branden in omgekeerde volgorde', 'Voeding en GND zitten omgedraaid; hij kan heet worden en stukgaan'],
      juist: 2,
      waarom: 'Bij een chip zitten de voedingspinnen op vaste plekken. Omgedraaid krijgt pin 8 de 3,3 V en pin 16 de GND, en dat kan de chip beschadigen.',
    },
  ],
}
