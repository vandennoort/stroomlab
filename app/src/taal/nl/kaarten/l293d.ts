import type { OnderdeelKaart } from '../../../model/kaart'

export const l293dKaart: OnderdeelKaart = {
  sleutel: 'l293d',
  type: 'chip',
  inHandleiding: ['4.1', '4.2', '6.8'],
  naam: 'L293D',
  beeldspraak: 'De spierballen van de ESP32: die geeft een seintje, de chip doet het zware werk',
  soort: 'chip',
  richting: {
    heeft: true,
    uitleg: 'De inkeping wijst aan waar pin 1 zit. Verkeerd om komt de voeding op de verkeerde pinnen en kan de chip stukgaan.',
  },
  inHetKort: {
    simpel:
      'Een motor vraagt veel meer stroom dan een pin van de ESP32 kan leveren. De L293D zit er tussenin: hij luistert naar de pinnen en stuurt zelf de grote stroom. Met twee pinnen kies je ook de richting: vooruit, achteruit of stil.',
    verdieping:
      'Een motordriver met vier kanalen. Elke uitgang (Y) volgt zijn ingang (A), maar dan op de motorspanning VCC2. Met twee kanalen maak je een H-brug: door de ene kant hoog en de andere laag te maken, kies je de draairichting. EN zet een paar kanalen aan of uit.',
  },
  speeltuin: {
    titel: 'Vooruit, achteruit, stop',
    opdracht: 'Zet 1A en 2A aan of uit en kijk wat de motor doet. Wat gebeurt er als ze allebei hetzelfde zijn? En als EN uit staat?',
  },
  herkennen: [
    { id: 'inkeping', label: 'Inkeping en pin 1', uitleg: 'Met de inkeping links zit pin 1 linksonder. Daarna tel je tegen de klok in tot pin 16.' },
    { id: 'en', label: 'EN: aan/uit', uitleg: '1,2EN hoort bij de kanalen 1 en 2, 3,4EN bij 3 en 4. Hoog is aan. In de kit ligt EN vast aan de plus.' },
    { id: 'in', label: 'A: ingangen', uitleg: '1A en 2A komen van de ESP32. Dit zijn alleen seintjes, er loopt bijna geen stroom.' },
    { id: 'uit', label: 'Y: uitgangen', uitleg: '1Y en 2Y gaan naar de motor. Hier komt de grote stroom vandaan.' },
    { id: 'vcc1', label: 'VCC1: voeding van de chip', uitleg: 'Hier werkt de chip zelf op: 5 V.' },
    { id: 'vcc2', label: 'VCC2: voeding van de motor', uitleg: 'Deze spanning gaat naar de motor. In de kit ook 5 V.' },
    { id: 'gnd', label: 'GND', uitleg: 'De vier middelste pinnen. Ze zijn allemaal met elkaar verbonden en voeren ook warmte af.' },
  ],
  letOp: [
    'Controleer de inkeping voordat je stroom aanzet.',
    'Gebruik het batterijpakket. Alleen via USB kan de spanning inzakken als de motor start, en dan begint de ESP32 opnieuw.',
    'Draait de motor de verkeerde kant op? Wissel de twee motordraden, of wissel 1A en 2A in de code.',
  ],
  verdieping: {
    tekst: [
      'Een motor is een spoel. Zet je hem uit, dan geeft hij een korte, hoge spanningspiek. De D in L293D staat voor de diodes die zo\'n piek wegleiden, zodat de rest heel blijft.',
      'Stuur je 1A met PWM in plaats van gewoon aan of uit, dan regel je ook de snelheid.',
    ],
    tabel: {
      kop: ['EN', '1A', '2A', 'Motor'],
      rijen: [['aan', 'hoog', 'laag', 'de ene kant op'], ['aan', 'laag', 'hoog', 'de andere kant op'], ['aan', 'gelijk', 'gelijk', 'stil'], ['uit', '–', '–', 'stil']],
      bron: 'SunFounder-handleiding, onderdeel L293D en les 4.1',
    },
  },
  vragen: [
    {
      vraag: '1A en 2A zijn allebei hoog. Wat doet de motor?',
      opties: ['Hij draait dubbel zo hard', 'Hij staat stil', 'Hij draait achteruit'],
      juist: 1,
      waarom: 'Aan beide kanten van de motor staat dan dezelfde spanning. Zonder verschil loopt er geen stroom.',
    },
    {
      vraag: 'Waarom zit de motor niet rechtstreeks aan de ESP32?',
      opties: ['Een motor vraagt veel meer stroom dan een pin kan leveren', 'De ESP32 kent geen motoren', 'De motor draait dan te snel'],
      juist: 0,
      waarom: 'De motor trekt honderden milliampères, een pin kan er maar een paar tientallen aan. De L293D haalt die stroom uit de voeding.',
    },
  ],
}
