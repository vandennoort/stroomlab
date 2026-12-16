import type { OnderdeelKaart } from '../../../model/kaart'

export const esp32Kaart: OnderdeelKaart = {
  sleutel: 'esp32',
  inHandleiding: ['2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7', '3.1', '3.2', '4.1', '4.2', '4.3', '5.1', '5.2', '5.3', '5.4', '5.5', '5.6', '5.7', '5.8', '5.9', '5.10', '5.11', '5.12', '5.13', '5.14', '6.1', '6.2', '6.3', '6.4', '6.5', '6.6', '6.7', '6.8'],
  naam: 'ESP32-bord',
  beeldspraak: 'De dirigent: hij maakt zelf geen muziek, maar vertelt elk onderdeel wanneer het aan de beurt is',
  soort: 'bord',
  richting: {
    heeft: true,
    uitleg: 'Het bord past maar op één manier goed in het uitbreidingsbord: de USB-aansluitingen van allebei de borden wijzen dezelfde kant op.',
  },
  inHetKort: {
    simpel:
      'De ESP32 is een kleine computer zonder scherm of toetsenbord. In plaats daarvan heeft hij pinnen. Jouw programma zet daar stroom op (een kraantje open of dicht) of kijkt of er stroom op staat. Zo bestuurt hij LEDs en motoren, en leest hij knoppen en sensoren.',
    verdieping:
      'Een microcontroller met twee rekenkernen (Xtensa LX6), wifi en bluetooth. De pinnen werken op 3,3 V. Elke GPIO kan digitaal lezen, de meeste kunnen ook schrijven en PWM maken. Een deel kan een spanning meten (ADC) of een aanraking voelen.',
  },
  speeltuin: {
    titel: 'Welke pin kan dit?',
    opdracht: 'Kies wat je wilt doen en tik op een pin. Niet elke pin kan alles: zoek uit welke geschikt zijn, en waarom de andere dat niet zijn.',
  },
  herkennen: [
    { id: 'usb', label: 'USB-aansluiting', uitleg: 'Hier gaat de kabel naar je computer in. Die geeft stroom en brengt je code naar het bord.' },
    { id: 'chip', label: 'De ESP32 zelf', uitleg: 'Onder het metalen kapje zitten de rekenkernen, het geheugen en de radio.' },
    { id: 'antenne', label: 'Antenne', uitleg: 'Het kronkelende baantje aan het eind is de antenne voor wifi en bluetooth. Leg daar geen metaal tegenaan.' },
    { id: 'voeding', label: '3V3, 5V en GND', uitleg: 'Hier haal je stroom vandaan voor je schakeling. 3V3 voor de meeste onderdelen, 5V voor motoren en de ledstrip. GND is de weg terug.' },
    { id: 'invoer', label: 'IO34, IO35, IO36 en IO39', uitleg: 'Deze vier kunnen alleen lezen. Ideaal voor sensoren, maar een LED gaat er niet van branden.' },
  ],
  letOp: [
    'Verbind 3V3 of 5V nooit rechtstreeks met GND. Dat is kortsluiting.',
    'De pinnen kunnen maar 3,3 V hebben. Zet nooit 5 V op een pin die leest.',
    'Laat een pin geen motor of pomp aandrijven: die vragen veel te veel stroom. Daar is de L293D voor.',
    'Houd IO12 vrij of laag bij het opstarten. Staat er 3,3 V op, dan start het bord niet goed op.',
  ],
  verdieping: {
    tekst: [
      'Bij het aanzetten kijkt de ESP32 even naar vijf pinnen (strapping pins): IO0, IO2, IO5, IO12 en IO15. Wat daar op staat, bepaalt hoe hij opstart. Daarna zijn het gewone pinnen.',
      'Er zijn twee spanningsmeters: ADC1 en ADC2. ADC2 werkt niet zolang wifi of bluetooth aan staat. Meet je iets, kies dan bij voorkeur een pin van ADC1: IO32 tot en met IO36 en IO39.',
    ],
    tabel: {
      kop: ['Pinnen', 'Wat kan het?'],
      rijen: [
        ['IO34, 35, 36, 39', 'Alleen lezen'],
        ['IO32–36, 39', 'Spanning meten (ADC1)'],
        ['IO0, 2, 4, 12–15, 25–27', 'Spanning meten (ADC2), niet met wifi'],
        ['IO0, 2, 4, 12–15, 27, 32, 33', 'Aanraking voelen'],
        ['RXD, TXD', 'Praten met de computer: vrijhouden'],
      ],
      bron: 'SunFounder-handleiding, onderdeel ESP32 Board',
    },
  },
  vragen: [
    {
      vraag: 'Je sluit een LED aan op IO34. De code klopt, maar hij blijft uit. Waarom?',
      opties: ['IO34 geeft te weinig stroom', 'IO34 kan alleen lezen, niet aansturen', 'IO34 is voor wifi'],
      juist: 1,
      waarom: 'IO34, 35, 36 en 39 zijn alleen ingangen. Verplaats de draad naar bijvoorbeeld IO26 en pas het nummer in de code aan.',
    },
    {
      vraag: 'Wat is GND?',
      opties: ['De weg terug voor de stroom', 'Een extra sterke plus', 'Een pin om mee te meten'],
      juist: 0,
      waarom: 'Stroom loopt altijd in een kring. Hij komt uit 3V3, 5V of een pin, en moet via GND weer terug kunnen.',
    },
  ],
}
