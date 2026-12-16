import type { OnderdeelKaart } from '../../../model/kaart'

export const pompKaart: OnderdeelKaart = {
  sleutel: 'pomp',
  type: 'module',
  inHandleiding: ['4.2', '6.8'],
  naam: 'Waterpomp',
  beeldspraak: 'Een ventilator onder water: hij slingert het water naar buiten, de slang in',
  soort: 'beweger',
  richting: {
    heeft: true,
    uitleg: 'Aan de zijkant gaat het water erin, door het tuitje gaat het eruit. Wissel je de draden om, dan pompt hij slecht of niet.',
  },
  inHetKort: {
    simpel:
      'In de pomp draait een motor een wieltje met schoepen rond. Dat slingert het water naar de buitenkant, en daar zit maar één uitweg: de slang. De pomp moet helemaal onder water staan. Dat water koelt hem ook.',
    verdieping:
      'Een centrifugaalpomp: de waaier zet draaiing om in druk. De motor zit waterdicht ingepakt en drijft de waaier aan met magneten, dus er loopt geen as door het huis. Je stuurt hem net als een motor, via de L293D.',
  },
  speeltuin: {
    titel: 'Pompen of verhitten',
    opdracht: 'Zet de pomp aan en laat het waterpeil zakken. Let op de temperatuur zodra hij droog komt te staan.',
  },
  herkennen: [
    { id: 'in', label: 'Inlaat', uitleg: 'Hier zuigt hij water aan. Houd deze kant vrij van zand en blaadjes.' },
    { id: 'uit', label: 'Uitlaat', uitleg: 'Hierop past de slang. Buitenmaat 7,8 mm.' },
    { id: 'draden', label: 'Twee draden', uitleg: 'Naar 1Y en 2Y van de L293D. De stekker zelf moet droog blijven.' },
  ],
  letOp: [
    'Laat de pomp nooit droog draaien: zonder water wordt hij te heet.',
    'Houd de ESP32 en het breadboard ver van het water, en zet ze hoger dan de bak.',
    'Komt er niets uit? Er zit misschien lucht in de slang. Houd de pomp even schuin onder water.',
  ],
  verdieping: {
    tekst: [
      'De opvoerhoogte is hoe hoog hij het water kan duwen: 35 tot 55 centimeter. Hoe hoger het eind van de slang, hoe minder water eruit komt.',
      'Ligt het eind van de slang lager dan de bak, dan kan het water blijven lopen nadat de pomp uit staat. Dat heet een hevel. Leg het eind daarom hoger dan het water.',
    ],
    tabel: {
      kop: ['Eigenschap', 'Waarde'],
      rijen: [['Spanning', '3 – 4,5 V'], ['Stroom', '120 – 180 mA'], ['Opvoerhoogte', '0,35 – 0,55 m'], ['Hoeveelheid', '80 – 100 liter per uur']],
      bron: 'SunFounder-handleiding, onderdeel Centrifugal Pump',
    },
  },
  vragen: [
    {
      vraag: 'Waarom moet de pomp onder water staan?',
      opties: ['Het water koelt hem', 'Anders maakt hij te veel lawaai', 'Hij drijft anders weg'],
      juist: 0,
      waarom: 'Zonder water raakt hij zijn warmte niet kwijt en kan hij oververhit raken. En er valt ook niets te pompen.',
    },
    {
      vraag: 'De pomp staat uit, maar het water blijft lopen. Wat is er aan de hand?',
      opties: ['De code is stuk', 'Het eind van de slang ligt lager dan het water in de bak', 'De pomp is te sterk'],
      juist: 1,
      waarom: 'Het water trekt zichzelf dan naar beneden: een hevel. Leg het eind van de slang hoger dan het wateroppervlak.',
    },
  ],
}
