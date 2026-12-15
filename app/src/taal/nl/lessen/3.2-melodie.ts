import type { Beeld, Les } from '../../../model/types'
import { piep } from './3.1-piep'

/** Toonladder uit de code: C4 tot B4, elk 250 ms met 50 % duty, dan 500 ms stil. */
const NOTEN = [262, 294, 330, 349, 392, 440, 494]
const LADDER: Beeld[] = NOTEN.flatMap((toon, i): Beeld[] => [
  { ms: 250, pwm: { IO14: 0.5 }, toon },
  // Na de laatste noot is het programma klaar; in de simulatie even stil en dan opnieuw.
  { ms: i === NOTEN.length - 1 ? 2000 : 500 },
])

/**
 * Les 3.2 — Eigen melodie.
 * Bron: MicroPython-les 3.2 "Custom Tone". Zelfde schakeling als 3.1 (`_images/3.1_buzzer_bb.png`,
 * `_images/circuit_3.1_buzzer.png`), maar met de passieve zoemer.
 */
export const melodie: Les = {
  id: '3.2-melodie',
  nummer: '3.2',
  titel: 'Eigen melodie',
  hoofdstuk: 'geluid',
  duurMinuten: 25,
  leerdoelen: [
    'Het verschil tussen een actieve en een passieve zoemer',
    'Toonhoogte maken met PWM: de frequentie bepaalt de noot',
    'Een eigen functie met drie parameters: tone(pin, frequency, duration)',
  ],
  missie: {
    simpel:
      'Een zoemer die maar één toon kent is saai. Met de andere zoemer uit de kit kies je zelf de toonhoogte, en speel je een toonladder: do, re, mi, fa, sol, la, si.',
    verdieping:
      'Een passieve zoemer heeft geen eigen oscillator. Met PWM laat je IO14 een blokgolf maken: 262 keer per seconde aan en uit geeft een C4 (262 Hz). De duty cycle van 512 (50 %) maakt het plaatje binnenin gelijkmatig heen en weer gaan.',
  },
  bronAfbeelding: '3.1_buzzer_bb.png',
  bordKolom: piep.bordKolom,

  // Precies de schakeling van 3.1, alleen met de passieve zoemer.
  onderdelen: piep.onderdelen.map((o) => (o.type === 'zoemer' ? { ...o, soort: 'passief' as const } : o)),
  signalen: piep.signalen,

  bouwstappen: piep.bouwstappen.map((s) =>
    s.plaats.includes('z1')
      ? {
          ...s,
          simpel: 'Pak nu de zoemer met het groene printje aan de achterkant: de passieve. Het plusje naar rechts: de korte poot in f28, de lange in f31. Oranje draadje van i26 naar i28.',
          verdieping: 'Heb je 3.1 nog staan? Wissel dan alleen de zoemer. De rest van de schakeling blijft hetzelfde.',
          valkuil: 'Met de actieve zoemer (dichte achterkant) hoor je bij elke noot dezelfde toon.',
        }
      : s,
  ),

  code: {
    bestand: '3.2_custom_tone.py',
    bron: `import machine
import time

# Define the frequencies of several musical notes in Hz
C4 = 262
D4 = 294
E4 = 330
F4 = 349
G4 = 392
A4 = 440
B4 = 494

# Create a PWM object representing pin 14 and assign it to the buzzer variable
buzzer = machine.PWM(machine.Pin(14))

# Define a tone function that takes as input a Pin object representing the buzzer, a frequency in Hz, and a duration in milliseconds
def tone(pin, frequency, duration):
    pin.freq(frequency) # Set the frequency
    pin.duty(512) # Set the duty cycle
    time.sleep_ms(duration) # Pause for the duration in milliseconds
    pin.duty(0) # Set the duty cycle to 0 to stop the tone

# Play a sequence of notes with different frequency inputs and durations
tone(buzzer, C4, 250)
time.sleep_ms(500)
tone(buzzer, D4, 250)
time.sleep_ms(500)
tone(buzzer, E4, 250)
time.sleep_ms(500)
tone(buzzer, F4, 250)
time.sleep_ms(500)
tone(buzzer, G4, 250)
time.sleep_ms(500)
tone(buzzer, A4, 250)
time.sleep_ms(500)
tone(buzzer, B4, 250)
`,
    idee: {
      kort: {
        simpel:
          'Geluid is trillen. Hoe sneller iets trilt, hoe hoger de toon. Je laat de pin heel snel aan en uit gaan, honderden keren per seconde, en het plaatje in de zoemer trilt mee. Voor elke noot kies je een andere snelheid.',
        verdieping:
          'freq() zet de frequentie van de PWM-blokgolf in Hz; duty(512) zet hem op 50 %. duty(0) zet de pin stil. Elke noot heeft een vaste frequentie: A4 = 440 Hz is de stemtoon van een orkest.',
      },
      stappen: [
        { titel: 'De noten als getallen', regels: [5, 6, 7, 8, 9, 10, 11], simpel: 'Elke noot krijgt een naam en een frequentie: hoe vaak per seconde de pin aan en uit gaat.' },
        { titel: 'PWM op IO14', regels: [14], simpel: 'IO14 wordt een PWM-pin: die kan heel snel aan en uit.' },
        { titel: 'Eén functie voor een noot', regels: [17, 18, 19, 20, 21], simpel: 'tone() speelt één noot: toonhoogte kiezen, aan, wachten, uit.' },
        { titel: 'De toonladder', regels: [24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36], simpel: 'Zeven noten na elkaar, met een halve seconde stilte ertussen.' },
      ],
      vragen: [
        {
          vraag: 'Waarom piept de zoemer uit 3.1 niet anders?',
          simpel: 'Die maakt zelf zijn toon. Of de pin nu 262 of 494 keer per seconde aan gaat, je hoort steeds zijn eigen piep.',
          verdieping: 'Een actieve zoemer heeft een ingebouwde oscillator. Een passieve zoemer is alleen een plaatje met een spoel: hij trilt precies zo snel als jij hem aanstuurt.',
        },
        {
          vraag: 'Wat gebeurt er als je de duty verandert?',
          simpel: 'De toonhoogte blijft hetzelfde, de klank verandert een beetje.',
          verdieping: 'De frequentie bepaalt de toonhoogte. De duty cycle verandert de vorm van de golf en daarmee de klank en hoe hard hij klinkt. 512 (50 %) geeft de volste toon.',
        },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'machine voor de pin, time voor het wachten.' },
      { regels: [5, 6, 7, 8, 9, 10, 11], simpel: 'De noten C, D, E, F, G, A, B (do tot si) met hun frequentie in Hz.', verdieping: 'De 4 staat voor het octaaf. C5 is twee keer zo hoog als C4: 523 Hz.' },
      { regels: [14], simpel: 'IO14 wordt een PWM-pin.', koppeling: ['esp32:IO14'] },
      {
        regels: [17],
        simpel: 'Een eigen functie met drie dingen die je meegeeft: welke pin, welke toonhoogte en hoe lang.',
        verdieping: 'pin, frequency en duration zijn parameters. Binnen de functie gebruik je die namen; bij het aanroepen vul je de echte waarden in.',
      },
      { regels: [18], simpel: 'Kies de toonhoogte.' },
      { regels: [19], simpel: 'Aan: de pin gaat de helft van de tijd aan en uit. Het plaatje trilt.', koppeling: ['stroompad'] },
      { regels: [20], simpel: 'Zo lang laten klinken.' },
      { regels: [21], simpel: 'Uit: stilte.' },
      { regels: [24, 26, 28, 30, 32, 34, 36], simpel: 'Speel een noot, 250 milliseconden lang.' },
      { regels: [25, 27, 29, 31, 33, 35], simpel: 'Een halve seconde stil tussen de noten.' },
    ],
  },

  gedrag: { soort: 'reeks', beelden: LADDER },

  verwachting: {
    simpel: 'Je hoort een toonladder omhoog: zeven noten, elk kort, met een pauze ertussen. Daarna is het stil.',
    verdieping: 'Het programma loopt één keer. Druk opnieuw op Run (F5) om het nog eens te horen.',
  },

  probleemoplossing: [
    {
      symptoom: 'Elke noot klinkt hetzelfde',
      controleer: ['Je gebruikt de actieve zoemer (dichte achterkant). Wissel hem voor die met het groene printje.'],
    },
    {
      symptoom: 'Je hoort niets',
      controleer: [
        'De transistor zit andersom: de platte kant hoort naar je toe te wijzen.',
        'Het oranje draadje van i26 naar i28 ontbreekt.',
        'De rode draad zit niet op 3V3.',
      ],
    },
  ],

  uitdagingen: [
    { titel: 'Een liedje', opdracht: 'Speel "Ode an die Freude" met een lijst van noten en een for-lus, zoals in 3.2_custom_tone_music.py uit de handleiding.' },
    { titel: 'Toonladder omlaag', opdracht: 'Speel de toonladder ook weer terug, van B4 naar C4.' },
    { titel: 'Sirene', opdracht: 'Laat de toon langzaam stijgen en dalen met een for-lus over de frequentie, zoals een sirene.' },
  ],
}
