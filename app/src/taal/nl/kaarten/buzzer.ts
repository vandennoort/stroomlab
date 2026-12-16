import type { OnderdeelKaart } from '../../../model/kaart'

export const zoemerKaart: OnderdeelKaart = {
  sleutel: 'buzzer',
  type: 'zoemer',
  inHandleiding: ['3.1', '3.2', '6.1', '6.3', '6.4'],
  naam: 'Zoemer',
  beeldspraak: 'Een trommeltje: bij elke stroomstoot tikt het plaatje, en snel achter elkaar wordt dat een toon',
  soort: 'geluid',
  richting: {
    heeft: true,
    uitleg: 'De lange poot (bij het plusteken) is de plus. Verkeerd om blijft de zoemer stil.',
  },
  inHetKort: {
    simpel:
      'Geluid is trillen. In de zoemer zit een dun plaatje dat heen en weer beweegt. Er zitten er twee in de kit. De actieve trilt uit zichzelf: stroom erop en hij piept. De passieve trilt alleen als jij de stroom snel aan en uit zet, en daardoor kun je er liedjes mee spelen.',
    verdieping:
      'De actieve zoemer heeft een ingebouwde oscillator en werkt op gelijkspanning. De passieve heeft een blokgolf nodig, bijvoorbeeld PWM met 50% duty. De frequentie van die golf is de toonhoogte die je hoort.',
  },
  speeltuin: {
    titel: 'Laat het plaatje trillen',
    opdracht: 'Druk op Speel en schuif met de toonhoogte. Kies daarna de actieve zoemer: wat doet de schuif dan nog? Zachtjes beginnen, het piept echt.',
  },
  herkennen: [
    { id: 'plus', label: 'Plusteken', uitleg: 'Bovenop staat een + aan de kant van de plus-poot.' },
    { id: 'lang', label: 'Lange poot: plus', uitleg: 'Deze kant gaat naar de voeding.' },
    { id: 'kort', label: 'Korte poot: min', uitleg: 'Deze kant gaat naar de transistor.' },
    { id: 'onder', label: 'Onderkant: actief of passief?', uitleg: 'Draai hem om. Zie je een groen printje? Dan is het de passieve. Is hij dicht en zwart? Dan is het de actieve.' },
  ],
  letOp: [
    'Een liedje speel je met de passieve zoemer. De actieve kent maar één toon.',
    'Sluit de zoemer aan via een transistor, niet rechtstreeks op een pin.',
    'Blijft het stil? Controleer de plus, en of je de goede van de twee hebt gepakt.',
  ],
  verdieping: {
    tekst: [
      'Elke noot is een aantal trillingen per seconde, in hertz (Hz). Verdubbel je dat aantal, dan hoor je dezelfde noot een octaaf hoger: 440 Hz en 880 Hz zijn allebei een A.',
      'Volgens de handleiding werkt de passieve zoemer het best tussen 2000 en 5000 Hz. Lagere tonen hoor je ook, maar zachter.',
    ],
    tabel: {
      kop: ['', 'Actief', 'Passief'],
      rijen: [['Onderkant', 'Dicht, zwart', 'Groen printje'], ['Wat heeft hij nodig?', 'Alleen stroom', 'Een blokgolf (PWM)'], ['Tonen', 'Eén', 'Alle']],
      bron: 'SunFounder-handleiding, onderdeel Buzzer',
    },
  },
  vragen: [
    {
      vraag: 'Je wilt een melodie spelen. Welke zoemer pak je?',
      opties: ['De actieve, met de dichte onderkant', 'De passieve, met het groene printje', 'Dat maakt niet uit'],
      juist: 1,
      waarom: 'Bij de passieve bepaal jij hoe snel het plaatje trilt, en dus welke toon je hoort.',
    },
    {
      vraag: 'Wat gebeurt er als je de stroom sneller aan en uit zet?',
      opties: ['De toon wordt hoger', 'Het geluid wordt harder', 'De toon wordt lager'],
      juist: 0,
      waarom: 'Meer trillingen per seconde hoor je als een hogere toon.',
    },
  ],
}
