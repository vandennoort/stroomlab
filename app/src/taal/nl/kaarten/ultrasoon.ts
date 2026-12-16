import type { OnderdeelKaart } from '../../../model/kaart'

export const ultrasoonKaart: OnderdeelKaart = {
  sleutel: 'ultrasoon',
  type: 'module',
  inHandleiding: ['5.12', '6.4'],
  naam: 'Afstandssensor (ultrasoon)',
  beeldspraak: 'Een vleermuis: hij roept, luistert naar de echo, en weet aan de tijd hoe ver de muur is',
  soort: 'sensor',
  richting: {
    heeft: true,
    uitleg: 'Vier pinnen: Vcc, Trig, Echo en Gnd. De twee ronde ogen wijzen naar wat je wilt meten.',
  },
  inHetKort: {
    simpel:
      'De sensor roept een piep die zo hoog is dat jij hem niet hoort. De piep botst ergens tegenaan en komt terug. Hoe langer dat duurt, hoe verder weg het is. De ESP32 meet de tijd en rekent die om naar centimeters.',
    verdieping:
      'Een HC-SR04. Een puls van 10 µs op Trig laat hem acht golfjes van 40 kHz uitzenden. Daarna is Echo hoog zolang het geluid onderweg is. Geluid gaat ongeveer 340 meter per seconde, en je deelt door twee omdat het heen én terug moet.',
  },
  speeltuin: {
    titel: 'Roep naar de muur',
    opdracht: 'Zet de muur ergens neer en druk op Roep. Volg de piep heen en terug. Wat gebeurt er met de tijd als de muur twee keer zo ver staat?',
  },
  herkennen: [
    { id: 'zender', label: 'Eerste oog (T): roept', uitleg: 'Een klein luidsprekertje voor heel hoog geluid.' },
    { id: 'ontvanger', label: 'Tweede oog (R): luistert', uitleg: 'Een microfoontje voor hetzelfde geluid.' },
    { id: 'pinnen', label: 'Vcc, Trig, Echo en Gnd', uitleg: 'Met Trig laat je hem roepen. Op Echo lees je hoe lang het duurde.' },
  ],
  letOp: [
    'Vcc moet op 5V, niet op 3V3.',
    'Dichterbij dan 2 cm meet hij niet goed: de echo is dan al terug terwijl hij nog roept.',
    'Zachte of schuine dingen, zoals een gordijn, kaatsen het geluid slecht terug. Een vlakke muur werkt het best.',
  ],
  verdieping: {
    tekst: [
      'Snel rekenen: deel de tijd in microseconden door 58 en je hebt centimeters. Een echo van 580 µs is dus 10 cm.',
      'In warme lucht gaat geluid iets sneller dan in koude. Voor een parkeerhulp merk je daar niets van.',
    ],
    formule: { uitdrukking: 'afstand = tijd × 340 m/s / 2', betekenis: 'Gedeeld door twee, want het geluid gaat heen en terug' },
    tabel: {
      kop: ['Eigenschap', 'Waarde'],
      rijen: [['Bereik', '2 – 400 cm'], ['Nauwkeurigheid', 'tot 3 mm'], ['Geluid', '40 kHz'], ['Voeding', '5 V']],
      bron: 'SunFounder-handleiding, onderdeel Ultrasonic Module',
    },
  },
  vragen: [
    {
      vraag: 'Waarom deel je de tijd door twee?',
      opties: ['Er zijn twee ogen', 'Het geluid gaat heen en weer terug', 'De ESP32 telt dubbel'],
      juist: 1,
      waarom: 'De gemeten tijd is voor twee keer de afstand: naar de muur toe en weer terug.',
    },
    {
      vraag: 'De echo duurt 1160 µs. Hoe ver is de muur?',
      opties: ['10 cm', '20 cm', '58 cm'],
      juist: 1,
      waarom: '1160 / 58 = 20. De muur staat op 20 centimeter.',
    },
  ],
}
