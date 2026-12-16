import type { OnderdeelKaart } from '../../../model/kaart'

export const motorKaart: OnderdeelKaart = {
  sleutel: 'motor',
  type: 'module',
  inHandleiding: ['4.1'],
  naam: 'Motor',
  beeldspraak: 'Een draaimolen met magneten: steeds als hij bij de magneet aankomt, springt die weer een stukje verder',
  soort: 'beweger',
  richting: {
    heeft: true,
    uitleg: 'Draai je plus en min om, dan draait de motor de andere kant op. Er gaat niets stuk.',
  },
  inHetKort: {
    simpel:
      'Zet stroom op de motor en het asje gaat draaien. Meer spanning is sneller. Wissel je de twee draden om, dan draait hij de andere kant op. Hij heeft veel stroom nodig, dus de ESP32 stuurt hem via een L293D.',
    verdieping:
      'Een gelijkstroommotor met borstels. De stroom maakt van de draaiende spoelen magneten, en die worden aangetrokken en afgestoten door de vaste magneten eromheen. De borstels keren elke halve slag de stroom om, zodat hij blijft draaien.',
  },
  speeltuin: {
    titel: 'Gas geven',
    opdracht: 'Schuif de spanning naar rechts en naar links. Wat gebeurt er precies in het midden, en wat als je onder nul gaat?',
  },
  herkennen: [
    { id: 'as', label: 'Asje', uitleg: '2 mm dik. Hier druk je de propeller op.' },
    { id: 'huis', label: 'Metalen huis', uitleg: 'Aan de binnenkant zitten de vaste magneten.' },
    { id: 'draden', label: 'Twee draden', uitleg: 'De kleur bepaalt alleen welke kant hij op draait. Ze gaan naar 1Y en 2Y van de L293D.' },
  ],
  letOp: [
    'Nooit rechtstreeks op een pin: de motor vraagt 350 tot 400 mA, een pin kan maar een paar tientallen aan.',
    'Steek het batterijpakket in. Alleen via USB kan de ESP32 opnieuw opstarten zodra de motor start.',
    'Houd je vingers en losse haren weg bij de propeller.',
  ],
  verdieping: {
    tekst: [
      'Het moment van starten kost de meeste stroom. Zolang de motor stilstaat remt niets de stroom af, en daarom zakt de spanning juist dan in.',
      'Houd je de as tegen, dan blijft die grote stroom lopen en wordt de motor heet. Doe dat dus niet te lang.',
    ],
    tabel: {
      kop: ['Eigenschap', 'Waarde'],
      rijen: [['Spanning', '3 – 6 V'], ['Stroom', '0,35 – 0,4 A'], ['Snelheid op 3 V', '19.000 toeren per minuut'], ['As', '2 mm dik, 8 mm lang']],
      bron: 'SunFounder-handleiding, onderdeel DC Motor',
    },
  },
  vragen: [
    {
      vraag: 'Hoe laat je de motor de andere kant op draaien?',
      opties: ['Meer spanning geven', 'Plus en min omwisselen', 'De propeller omdraaien'],
      juist: 1,
      waarom: 'De stroom loopt dan de andere kant op, en de magneten duwen dus ook de andere kant op. De L293D doet dit voor je.',
    },
    {
      vraag: 'Waarom start de ESP32 soms opnieuw op als de motor begint te draaien?',
      opties: ['De motor trekt bij het starten zoveel stroom dat de spanning inzakt', 'De motor stuurt een signaal terug', 'De code is te lang'],
      juist: 0,
      waarom: 'Met het batterijpakket erbij is er genoeg stroom voor allebei.',
    },
  ],
}
