import type { OnderdeelKaart } from '../../../model/kaart'

export const weerstandKaart: OnderdeelKaart = {
  sleutel: 'weerstand',
  type: 'weerstand',
  inHandleiding: ['2.1', '2.2', '2.3', '2.4', '2.5', '3.1', '3.2', '5.1', '5.2', '5.5', '5.6', '5.7', '5.8', '5.10', '6.1', '6.3', '6.4', '6.6', '6.8'],
  naam: 'Weerstand',
  beeldspraak: 'De smalle plek in een tuinslang: hoe smaller, hoe minder er doorheen stroomt',
  soort: 'remmer',
  richting: {
    heeft: false,
    uitleg: 'Een weerstand werkt beide kanten op even goed. Hoe je hem erin steekt maakt niet uit.',
  },
  inHetKort: {
    simpel:
      'Een weerstand remt de stroom af. Je gebruikt hem om andere onderdelen te beschermen, zoals een LED die anders te veel stroom krijgt. De gekleurde ringen vertellen hoe sterk hij remt.',
    verdieping:
      'Een vaste weerstand beperkt de stroom volgens de wet van Ohm: I = V / R. De waarde staat in ohm (Ω); 1 kΩ = 1000 Ω, 1 MΩ = 1000 kΩ. De kit gebruikt weerstanden met 5 kleurringen en 1% tolerantie.',
  },
  speeltuin: {
    titel: 'Knijp de slang dicht',
    opdracht: 'Schuif door de weerstandswaarden en kijk wat er met de stroom en de LED gebeurt. Let op de kleurringen: die veranderen mee.',
  },
  herkennen: [
    { id: 'ring1', label: 'Ring 1: eerste cijfer', uitleg: 'Rood = 2. Begin aan de kant waar de ringen dicht bij elkaar staan.' },
    { id: 'ring2', label: 'Ring 2: tweede cijfer', uitleg: 'Rood = 2.' },
    { id: 'ring3', label: 'Ring 3: derde cijfer', uitleg: 'Zwart = 0. Samen: 220.' },
    { id: 'ring4', label: 'Ring 4: vermenigvuldiger', uitleg: 'Zwart = ×1. Dus 220 × 1 = 220 Ω. Bruin zou ×10 zijn, rood ×100.' },
    { id: 'gat', label: 'Tussenruimte', uitleg: 'Vóór de laatste ring zit een iets grotere ruimte. Zo weet je van welke kant je moet lezen.' },
    { id: 'ring5', label: 'Ring 5: tolerantie', uitleg: 'Bruin = ±1%. De echte waarde ligt tussen 217,8 en 222,2 Ω.' },
  ],
  letOp: [
    'De ringen lees je vanaf de kant zonder tussenruimte. Twijfel je? Meet hem met een multimeter.',
    'Een kleinere weerstand betekent méér stroom. Onder ± 65 Ω krijgt een LED op 3,3 V te veel.',
    'Een weerstand wordt warm als er veel stroom door gaat. In deze kit gebeurt dat bijna nooit.',
  ],
  verdieping: {
    tekst: [
      'De spanning die de weerstand "opeet" is V = I × R. In een LED-schakeling verdeelt de spanning zich: een deel over de LED (de drempel), de rest over de weerstand.',
      'Een pin van de ESP32 kan veilig zo\'n 20 mA leveren (maximaal ± 40 mA). Ook daarom zit er altijd een weerstand tussen een pin en een LED.',
    ],
    formule: { uitdrukking: 'R = (V − Vf) / I', betekenis: 'Benodigde weerstand = (spanning − drempel van de LED) / gewenste stroom' },
    tabel: {
      kop: ['Kleur', 'Cijfer', 'Vermenigvuldiger'],
      rijen: [
        ['Zwart', '0', '×1'], ['Bruin', '1', '×10'], ['Rood', '2', '×100'], ['Oranje', '3', '×1 k'],
        ['Geel', '4', '×10 k'], ['Groen', '5', '×100 k'], ['Blauw', '6', '×1 M'], ['Paars', '7', ''],
        ['Grijs', '8', ''], ['Wit', '9', ''], ['Goud', '', '×0,1'], ['Zilver', '', '×0,01'],
      ],
      bron: 'SunFounder-handleiding, onderdeel Resistor',
    },
  },
  vragen: [
    {
      vraag: 'Welke waarde heeft een weerstand met de ringen rood · rood · zwart · zwart · bruin?',
      opties: ['22 Ω', '220 Ω', '2,2 kΩ'],
      juist: 1,
      waarom: 'Rood (2), rood (2), zwart (0) geeft 220; de vierde ring, zwart, betekent ×1. Dus 220 Ω, met bruin voor ±1%.',
    },
    {
      vraag: 'Je zet de weerstand andersom in het breadboard. Wat gebeurt er?',
      opties: ['Niets, hij werkt precies hetzelfde', 'De LED gaat uit', 'De weerstand wordt warm'],
      juist: 0,
      waarom: 'Een weerstand heeft geen richting. Alleen de leesrichting van de ringen draait om.',
    },
    {
      vraag: 'Je vervangt 220 Ω door 1 kΩ. Wat gebeurt er met de LED?',
      opties: ['Hij brandt feller', 'Hij brandt zwakker', 'Hij gaat uit'],
      juist: 1,
      waarom: 'Een grotere weerstand laat minder stroom door: (3,3 − 2,0) / 1000 ≈ 1,3 mA in plaats van ± 6 mA. Zwakker, maar nog zichtbaar.',
    },
  ],
}
