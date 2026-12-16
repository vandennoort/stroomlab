import type { OnderdeelKaart } from '../../../model/kaart'

export const condensatorKaart: OnderdeelKaart = {
  sleutel: 'condensator',
  inHandleiding: [],
  naam: 'Condensator',
  beeldspraak: 'Een emmertje voor stroom: het loopt vol, en geeft het water terug als de kraan dichtgaat',
  soort: 'remmer',
  richting: {
    heeft: true,
    uitleg: 'Het ronde busje (elektrolytisch) heeft een plus en een min: de streep wijst de min aan. Het platte schijfje (keramisch) kan beide kanten op.',
  },
  inHetKort: {
    simpel:
      'Een condensator slaat een klein beetje elektriciteit op en geeft het weer af. Hij vangt schommelingen op: zakt de spanning even in, dan vult hij het gat. Een groot emmertje loopt langzaam vol, een klein emmertje bijna meteen.',
    verdieping:
      'Een condensator houdt lading vast tussen twee geleiders die elkaar net niet raken. Hoeveel lading bij een spanning past, heet de capaciteit, in farad (F). In de kit zitten keramische condensatoren (103 en 104) en elektrolytische.',
  },
  speeltuin: {
    titel: 'Vul het emmertje',
    opdracht: 'Zet de voeding eraan en kijk hoe de spanning stijgt. Haal hem er weer af en zie hem leeglopen. Kies daarna het kleine emmertje: zie je het verschil?',
  },
  herkennen: [
    { id: 'streep', label: 'Streep: de min', uitleg: 'De lichte streep met minnetjes loopt langs de kant van de min-poot.' },
    { id: 'plus', label: 'Lange poot: plus', uitleg: 'Net als bij een LED is de lange poot de plus.' },
    { id: 'min', label: 'Korte poot: min', uitleg: 'Deze poot gaat naar GND.' },
    { id: 'opdruk', label: 'Opdruk', uitleg: 'Op het busje staan de capaciteit (bijvoorbeeld 10 µF) en de hoogste spanning. Op een keramisch schijfje staat een code: 103 of 104.' },
  ],
  letOp: [
    'Sluit een elektrolytische condensator nooit verkeerd om aan. Hij kan warm worden en openbarsten.',
    'Blijf onder de spanning die op het busje staat.',
    'Een condensator kan nog geladen zijn als de stroom al uit is. Bij 3,3 V is dat ongevaarlijk, in apparaten op het stopcontact niet.',
  ],
  verdieping: {
    tekst: [
      'Laad je een condensator op via een weerstand, dan gaat dat eerst snel en dan steeds langzamer. Na de tijd R × C zit hij op 63%, na vijf keer die tijd is hij zo goed als vol.',
      'De code op een keramische condensator lees je als: twee cijfers, en dan het aantal nullen, in picofarad. 104 is dus 10 met vier nullen: 100.000 pF, oftewel 100 nF.',
    ],
    formule: { uitdrukking: 'τ = R × C', betekenis: 'Tijd tot 63% vol = weerstand × capaciteit' },
    tabel: {
      kop: ['Opdruk', 'Waarde'],
      rijen: [['103', '10.000 pF = 10 nF'], ['104', '100.000 pF = 100 nF'], ['10 µF', '10.000 nF']],
      bron: 'SunFounder-handleiding, onderdeel Capacitor',
    },
  },
  vragen: [
    {
      vraag: 'Op een condensator staat 104. Hoe groot is hij?',
      opties: ['104 farad', '104 nF', '100 nF'],
      juist: 2,
      waarom: 'Twee cijfers (10) en vier nullen: 100.000 picofarad. Dat is 100 nF.',
    },
    {
      vraag: 'Waar zit de min van een elektrolytische condensator?',
      opties: ['Bij de streep', 'Bij de lange poot', 'Dat maakt niet uit'],
      juist: 0,
      waarom: 'De streep op het busje wijst de min aan. Alleen bij een keramische condensator maakt de richting niet uit.',
    },
  ],
}
