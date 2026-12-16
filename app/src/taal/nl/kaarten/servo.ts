import type { OnderdeelKaart } from '../../../model/kaart'

export const servoKaart: OnderdeelKaart = {
  sleutel: 'servo',
  type: 'module',
  inHandleiding: ['4.3'],
  naam: 'Servo',
  beeldspraak: 'Een arm die luistert: jij zegt een hoek, hij gaat ernaartoe en houdt die vast',
  soort: 'beweger',
  richting: {
    heeft: true,
    uitleg: 'Drie draden met een vaste taak: bruin is GND, rood is 5 V en oranje is het signaal.',
  },
  inHetKort: {
    simpel:
      'Een motor draait maar door, een servo gaat naar een precieze stand. Je stuurt hem elke 20 milliseconden een pulsje. De lengte van dat pulsje is de hoek: kort is 0 graden, lang is 180 graden.',
    verdieping:
      'In de servo zitten een motor, tandwielen, een potmeter en een printje. De potmeter meet de stand van de as. Het printje vergelijkt die met de gevraagde stand en laat de motor draaien tot ze gelijk zijn. Dat heet terugkoppeling.',
  },
  speeltuin: {
    titel: 'Pulsje wordt hoek',
    opdracht: 'Kies een hoek en kijk hoe het pulsje langer of korter wordt. Hoe lang is het pulsje precies in het midden?',
  },
  herkennen: [
    { id: 'arm', label: 'Armpje', uitleg: 'Zit op de as en draait ongeveer een halve cirkel: van 0 tot 180 graden.' },
    { id: 'huis', label: 'Blauw huis', uitleg: 'Hierin zitten de motor, de tandwielen, de potmeter en het printje.' },
    { id: 'draden', label: 'Drie draden', uitleg: 'Bruin: GND. Rood: 5 V. Oranje: signaal van de ESP32.' },
  ],
  letOp: [
    'Draai het armpje niet met de hand: de plastic tandwieltjes kunnen afbreken.',
    'Bromt of trilt hij? Dan duwt hij tegen zijn grens aan. Kies een iets kleinere hoek.',
    'Geef hem 5 V, en het batterijpakket als hij iets zwaars moet bewegen.',
  ],
  verdieping: {
    tekst: [
      'De pulslengte loopt van 0,5 ms (0 graden) tot 2,5 ms (180 graden). In het midden, bij 90 graden, is dat 1,5 ms.',
      'Elke 20 ms een puls is 50 Hz. Op de ESP32 reken je de puls om naar een getal van 0 tot 1023: 1,5 ms van de 20 ms is 1,5 / 20 × 1023 ≈ 77.',
    ],
    formule: { uitdrukking: 'puls = 0,5 + hoek / 180 × 2', betekenis: 'Pulslengte in ms bij een hoek van 0 tot 180 graden' },
    tabel: {
      kop: ['Hoek', 'Puls', 'Duty (0–1023)'],
      rijen: [['0°', '0,5 ms', '26'], ['90°', '1,5 ms', '77'], ['180°', '2,5 ms', '128']],
      bron: 'SunFounder-handleiding, onderdeel Servo en les 4.3',
    },
  },
  vragen: [
    {
      vraag: 'Waaraan herkent de servo welke hoek je wilt?',
      opties: ['Aan de hoogte van de spanning', 'Aan het aantal pulsjes', 'Aan de lengte van het pulsje'],
      juist: 2,
      waarom: 'De pulsjes komen altijd even vaak, elke 20 ms. Alleen hoe lang ze duren verandert.',
    },
    {
      vraag: 'Hoe weet de servo dat hij op de goede plek staat?',
      opties: ['Een potmeter binnenin meet de stand', 'De ESP32 kijkt mee', 'Hij telt de seconden'],
      juist: 0,
      waarom: 'De potmeter zit aan de as vast en draait mee. Zo weet het printje wanneer de motor moet stoppen.',
    },
  ],
}
