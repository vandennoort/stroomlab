import type { OnderdeelKaart } from '../../../model/kaart'

export const knopKaart: OnderdeelKaart = {
  sleutel: 'knop',
  type: 'knop',
  inHandleiding: ['5.1', '5.6', '6.6', '6.8'],
  naam: 'Drukknop',
  beeldspraak: 'Een ophaalbrug die alleen dicht is zolang jij duwt',
  soort: 'sensor',
  richting: {
    heeft: true,
    uitleg: 'De pootjes zijn twee aan twee al met elkaar verbonden. Een kwartslag gedraaid lijkt het alsof de knop altijd ingedrukt is. Een halve slag maakt niets uit.',
  },
  inHetKort: {
    simpel:
      'Druk je op de knop, dan maakt hij verbinding. Laat je los, dan is de verbinding weer weg. De ESP32 leest 1 of 0. Er hoort een weerstand bij die zorgt dat de pin zonder druk echt 0 leest, en niet zomaar wat.',
    verdieping:
      'Een pin die nergens aan vastzit, zweeft: hij vangt storing op en leest willekeurig 0 of 1. Een pull-down-weerstand (10 kΩ naar GND) trekt hem naar 0. Druk je de knop in, dan wint de directe verbinding met 3,3 V en leest de pin 1.',
  },
  speeltuin: {
    titel: 'De zwevende pin',
    opdracht: 'Houd de knop ingedrukt en kijk wat de pin leest. Haal daarna de weerstand weg en laat de knop los. Wat leest de pin nu?',
  },
  herkennen: [
    { id: 'dop', label: 'Drukdop', uitleg: 'Hier druk je. Een veertje duwt hem weer omhoog.' },
    { id: 'links', label: 'Eén paar pootjes', uitleg: 'Deze twee zijn altijd met elkaar verbonden, ook als je niet drukt.' },
    { id: 'rechts', label: 'Het andere paar', uitleg: 'Ook met elkaar verbonden. Drukken verbindt het ene paar met het andere.' },
  ],
  letOp: [
    'Zet de knop over het middenkanaal van het breadboard. Leest de pin altijd 1? Draai hem een kwartslag.',
    'Vergeet de weerstand van 10 kΩ niet: zonder leest de pin soms 1 terwijl je niet drukt.',
    'Eén druk kan in de code als meerdere tellen. De metalen plaatjes stuiteren heel even na.',
  ],
  verdieping: {
    tekst: [
      'De ESP32 heeft ook weerstanden ingebouwd. Met Pin(14, Pin.IN, Pin.PULL_DOWN) zet je er een aan, en dan kan de losse weerstand weg. Op IO34 tot en met IO39 werkt dat niet.',
      'Het nastuiteren heet contactdender (bounce) en duurt een paar milliseconden. Even wachten na de eerste verandering lost het op.',
    ],
    tabel: {
      kop: ['Knop', 'Met pull-down', 'Zonder weerstand'],
      rijen: [['Los', '0', '0 of 1, toevallig'], ['Ingedrukt', '1', '1']],
      bron: 'Les 5.1',
    },
  },
  vragen: [
    {
      vraag: 'Wat doet de weerstand van 10 kΩ bij de knop?',
      opties: ['De knop beschermen tegen te hard drukken', 'Zorgen dat de pin 0 leest als je niet drukt', 'De LED zachter maken'],
      juist: 1,
      waarom: 'Zonder die weerstand hangt de pin los en leest hij zomaar iets. De weerstand trekt hem rustig naar 0.',
    },
    {
      vraag: 'De pin leest altijd 1, ook als je niet drukt. Wat is waarschijnlijk?',
      opties: ['De knop zit een kwartslag gedraaid', 'De ESP32 is stuk', 'De knop is te klein'],
      juist: 0,
      waarom: 'Je gebruikt dan twee pootjes die altijd al met elkaar verbonden zijn.',
    },
  ],
}
