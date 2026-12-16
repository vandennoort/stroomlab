import type { OnderdeelKaart } from '../../../model/kaart'

export const ws2812Kaart: OnderdeelKaart = {
  sleutel: 'ws2812',
  type: 'module',
  inHandleiding: ['2.7', '6.2', '6.5'],
  naam: 'Ledstrip (WS2812)',
  beeldspraak: 'Een rij mensen die briefjes doorgeven: ieder houdt het eerste briefje zelf en geeft de rest door',
  soort: 'lichtbron',
  richting: {
    heeft: true,
    uitleg: 'De data moet aan de kant van DIN (data in) binnenkomen en loopt één kant op. Aan het andere eind (DO) gebeurt er niets.',
  },
  inHetKort: {
    simpel:
      'Op de strip zitten acht RGB-LEDs, en elke LED heeft zijn eigen chipje. Je stuurt over één draad een rij kleuren. De eerste LED pakt de eerste kleur en geeft de rest door, enzovoort. Zo geef je elke LED een eigen kleur met maar één pin.',
    verdieping:
      'Elke WS2812 leest 24 bits: 8 per kleur. Alles wat daarna komt stuurt hij opnieuw versterkt door naar de volgende. Na een korte pauze nemen alle LEDs tegelijk hun nieuwe kleur aan.',
  },
  speeltuin: {
    titel: 'Geef de kleuren door',
    opdracht: 'Kies een kleur en tik op een LED in de lijst. Er gebeurt nog niets op de strip. Druk dan op Versturen: pas nu gaat de lijst over de draad.',
  },
  herkennen: [
    { id: 'din', label: 'DIN: data in', uitleg: 'Hier komt de draad van de ESP32. De pijltjes op de strip wijzen van DIN af.' },
    { id: 'led', label: 'LED met chip', uitleg: 'In het witte vierkantje zitten rood, groen en blauw, plus het chipje dat luistert.' },
    { id: 'voeding', label: '5V en GND', uitleg: 'Lopen over de hele strip door en voeden alle LEDs.' },
    { id: 'do', label: 'DO: data uit', uitleg: 'Hier komt de rest van de rij er weer uit. Je kunt er een volgende strip aan koppelen.' },
  ],
  letOp: [
    'Verwissel 5V en GND niet: dan gaan de chipjes stuk.',
    'Sluit de data aan op de kant waar DIN staat. Aan de andere kant gebeurt er niets.',
    'IO33 werkt niet voor de ledstrip op het uitbreidingsbord. Kies een andere pin.',
    'Vergeet in de code niet pixels.write(): zonder die regel blijft de strip zoals hij was.',
  ],
  verdieping: {
    tekst: [
      'Eén LED op vol wit vraagt ongeveer 0,3 W. Voor acht LEDs is dat 2,4 W, bijna een halve ampère op 5 V. Zet ze dus niet onnodig op vol.',
      'De bits gaan heel snel over de draad: een 1 is een lange puls en een 0 een korte. De bibliotheek neopixel regelt dat tempo voor je.',
    ],
    tabel: {
      kop: ['Eigenschap', 'Waarde'],
      rijen: [['Spanning', '5 V'], ['Stappen per kleur', '256'], ['Bits per LED', '24'], ['Vermogen per LED', '0,3 W']],
      bron: 'SunFounder-handleiding, onderdeel WS2812',
    },
  },
  vragen: [
    {
      vraag: 'Hoeveel datapinnen van de ESP32 heb je nodig voor acht LEDs op deze strip?',
      opties: ['1', '8', '24'],
      juist: 0,
      waarom: 'Alle kleuren gaan achter elkaar over één draad. De LEDs verdelen ze onderling.',
    },
    {
      vraag: 'Je zet pixels[0] op rood, maar er verandert niets. Wat ontbreekt er?',
      opties: ['Een weerstand', 'Een tweede draad', 'pixels.write()'],
      juist: 2,
      waarom: 'Je hebt alleen de lijst in het geheugen veranderd. Pas met write() gaat de lijst naar de strip.',
    },
  ],
}
