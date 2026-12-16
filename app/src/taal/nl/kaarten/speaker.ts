import type { OnderdeelKaart } from '../../../model/kaart'

export const speakerKaart: OnderdeelKaart = {
  sleutel: 'speaker',
  inHandleiding: [],
  naam: 'Audiomodule en speaker',
  beeldspraak: 'Een fluisteraar met een megafoon: de ESP32 fluistert, de module maakt het hard genoeg',
  soort: 'geluid',
  richting: {
    heeft: true,
    uitleg: 'Bij de module doen plus en GND ertoe. De twee draden van de speaker zelf mag je omwisselen: dat hoor je niet.',
  },
  inHetKort: {
    simpel:
      'Een speaker kan veel meer dan een zoemer: muziek en stemmen. Daarvoor moet het papieren vlies precies de vorm van het geluid volgen. De ESP32 kan dat signaal wel maken, maar is te zwak om de speaker te bewegen. De audiomodule versterkt het.',
    verdieping:
      'De module gebruikt een HXJ8002-versterkerchip. Die volgt het kleine ingangssignaal en stuurt een veel grotere stroom door de spoel van de speaker. De spoel zit in een magneetveld en duwt het vlies naar voren en naar achteren.',
  },
  speeltuin: {
    titel: 'Van fluisteren naar hard',
    opdracht: 'Maak het signaal van de ESP32 sterker of zwakker en zet de versterker aan en uit. Let op het vlies van de speaker.',
  },
  herkennen: [
    { id: 'module', label: 'Audiomodule', uitleg: 'Het kleine printje. Er komt een zwak signaal in en er gaat een sterk signaal uit.' },
    { id: 'chip', label: 'Versterkerchip', uitleg: 'De HXJ8002. Hij haalt de kracht uit de voeding, niet uit het signaal.' },
    { id: 'vlies', label: 'Vlies', uitleg: 'Het ronde deel dat trilt en de lucht in beweging zet. Niet aanraken: het is dun.' },
    { id: 'draden', label: 'Speakerdraden', uitleg: 'Twee draden, 10 cm lang, van de module naar de speaker.' },
  ],
  letOp: [
    'Sluit de speaker niet rechtstreeks aan op een pin van de ESP32. Met 8 Ω vraagt hij veel te veel stroom.',
    'Duw niet op het vlies.',
    'Begin zacht. Op vol vermogen gaat het geluid vervormen.',
  ],
  verdieping: {
    tekst: [
      'In de 34 MicroPython-lessen komt dit onderdeel niet voor. De Arduino-lessen 7.3 (Bluetooth-speaker) en 7.5 (mp3-speler) uit de handleiding gebruiken het wel.',
      'Het verschil met een zoemer: een zoemer krijgt alleen aan en uit, een speaker krijgt alle standen daartussen. Daardoor kan hij een stem laten horen.',
    ],
    tabel: {
      kop: ['Eigenschap', 'Waarde'],
      rijen: [['Voeding module', '2,0 – 5,5 V'], ['Vermogen bij 8 Ω', '1,5 W'], ['Speaker', '8 Ω, 1,5 W (max. 2 W)'], ['Afmeting speaker', '20 × 30 × 7 mm']],
      bron: 'SunFounder-handleiding, onderdeel Audio Module and Speaker',
    },
  },
  vragen: [
    {
      vraag: 'Waar komt de kracht voor het harde geluid vandaan?',
      opties: ['Uit de pin van de ESP32', 'Uit de speaker zelf', 'Uit de voeding van de audiomodule'],
      juist: 2,
      waarom: 'Het signaal van de ESP32 is alleen het voorbeeld. De module maakt het groot met stroom uit de voeding.',
    },
    {
      vraag: 'Wat kan een speaker wat een zoemer niet kan?',
      opties: ['Een stem laten horen', 'Piepen', 'Werken zonder stroom'],
      juist: 0,
      waarom: 'Een zoemer kent alleen aan en uit. Het vlies van een speaker volgt elke vorm, dus ook die van een stem.',
    },
  ],
}
