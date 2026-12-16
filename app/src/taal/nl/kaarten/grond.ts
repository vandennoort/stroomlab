import type { OnderdeelKaart } from '../../../model/kaart'

export const grondKaart: OnderdeelKaart = {
  sleutel: 'grond',
  type: 'module',
  inHandleiding: ['5.9', '6.8'],
  naam: 'Bodemvochtsensor',
  beeldspraak: 'Een voelspriet in de aarde: hij merkt hoeveel water er om hem heen zit, zonder zelf nat te worden',
  soort: 'sensor',
  richting: {
    heeft: true,
    uitleg: 'De punt gaat de aarde in, het deel met de stekker blijft erboven. De drie draden zijn GND, VCC en AOUT.',
  },
  inHetKort: {
    simpel:
      'Steek de sensor in een bloempot en de ESP32 kan meten hoe nat de aarde is. Hoe natter, hoe kleiner het getal. Zo weet je programma wanneer de plant water nodig heeft.',
    verdieping:
      'Een capacitieve sensor: de baantjes in de print vormen een condensator met de aarde ertussen. Water maakt de capaciteit groter. Een 555-timer stuurt er een blokgolf doorheen, en hoe groter de capaciteit, hoe lager de spanning op AOUT.',
  },
  speeltuin: {
    titel: 'Geef de plant water',
    opdracht: 'Geef water en laat de aarde weer drogen. Kijk naar het getal: vanaf welke waarde zou jij de pomp aanzetten?',
  },
  herkennen: [
    { id: 'meet', label: 'Meetdeel', uitleg: 'Dit deel gaat de aarde in. De koperbaantjes zitten veilig onder een laklaag.' },
    { id: 'lijn', label: 'Grens', uitleg: 'Tot de witte streep mag hij de aarde in, niet verder.' },
    { id: 'stekker', label: 'Aansluiting', uitleg: 'GND, VCC en AOUT. Dit deel mag niet nat worden.' },
  ],
  letOp: [
    'Steek hem niet dieper dan de witte streep. De elektronica erboven is niet waterdicht.',
    'Natter is een kleiner getal. Dat is precies andersom dan je zou denken.',
    'Elke potgrond is anders. Meet eerst droge en natte aarde, en kies daarna pas je grens.',
  ],
  verdieping: {
    tekst: [
      'Goedkopere sensoren sturen stroom door de aarde zelf. Die roesten snel weg. Deze meet door de laklaag heen en gaat daardoor veel langer mee.',
      'Je kunt hem ijken: noteer het getal in droge lucht en in een glas water (tot de streep). Alles wat je daarna meet, ligt daartussen.',
    ],
    tabel: {
      kop: ['Eigenschap', 'Waarde'],
      rijen: [['Voeding', '3,3 – 5,5 V'], ['Uitgang', '0 – 3,0 V'], ['Stroom', '5 mA'], ['Lengte', '98 mm']],
      bron: 'SunFounder-handleiding, onderdeel Soil Moisture Module',
    },
  },
  vragen: [
    {
      vraag: 'Je giet water in de pot. Wat doet het getal?',
      opties: ['Het wordt kleiner', 'Het wordt groter', 'Het blijft gelijk'],
      juist: 0,
      waarom: 'Meer water geeft een lagere spanning op AOUT, en dus een kleiner getal.',
    },
    {
      vraag: 'Waarom roest deze sensor niet weg?',
      opties: ['Hij is van goud', 'Hij staat maar kort aan', 'Er loopt geen stroom door de aarde, het koper zit onder een laklaag'],
      juist: 2,
      waarom: 'Hij voelt het water door de laag heen. Het metaal zelf raakt de natte aarde nooit.',
    },
  ],
}
