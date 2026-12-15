import { IR_TOETSEN } from '../../../hardware/sensoren'
import type { Les } from '../../../model/types'

/**
 * Les 5.14 — Afstandsbediening.
 * Bron: MicroPython-les 5.14 "IR Remote Control", bedrading afgelezen van
 * `_images/5.14_ir_receiver_bb.png` en gecontroleerd met `circuit_5.14_receiver.png`.
 */
export const afstandsbediening: Les = {
  id: '5.14-afstandsbediening',
  nummer: '5.14',
  titel: 'Afstandsbediening',
  hoofdstuk: 'sensoren',
  duurMinuten: 25,
  leerdoelen: [
    'Hoe een afstandsbediening met knipperend infrarood licht praat',
    'Een bibliotheek die een functie aanroept als er iets binnenkomt (een callback)',
    'Een code (een getal) vertalen naar de naam van een toets',
  ],
  missie: {
    simpel:
      'Een afstandsbediening knippert heel snel met onzichtbaar licht, in een patroon per toets: een soort morse. De ontvanger vangt dat op en de ESP32 vertaalt het patroon naar de naam van de toets, en print die.',
    verdieping:
      'De afstandsbediening gebruikt het NEC-protocol: 38 kHz-infrarood, aan en uit geschakeld in een reeks van 32 bits (adres en commando). De ontvanger (met een eigen chipje) haalt de 38 kHz eruit en geeft op OUT een schoon signaal. De bibliotheek ir_rx decodeert het en roept callback aan met het commando.',
  },
  bronAfbeelding: '5.14_ir_receiver_bb.png',
  bordKolom: 19,

  onderdelen: [
    { id: 'ir1', type: 'sensor', model: 'ir', pootjes: { OUT: 'f28', GND: 'f29', VCC: 'f30' } },
    { id: 'd1', type: 'draad', kleur: 'blauw', van: 'j28', naar: 'esp32:IO14' },
    { id: 'd2', type: 'draad', kleur: 'zwart', van: 'j29', naar: 'esp32:GND' },
    { id: 'd3', type: 'draad', kleur: 'rood', van: 'j30', naar: 'esp32:3V3' },
  ],
  signalen: [{ pin: 'IO14', richting: 'in' }],

  bouwstappen: [
    {
      titel: 'Zet de ontvanger neer',
      plaats: ['ir1'],
      simpel: 'De drie pootjes in f28, f29 en f30, met het bolletje naar je toe.',
      verdieping: 'Van links naar rechts: OUT, GND en VCC.',
    },
    {
      titel: 'Drie draden',
      plaats: ['d1', 'd2', 'd3'],
      simpel: 'Blauwe draad van j28 naar IO14, zwarte van j29 naar GND, rode van j30 naar 3V3.',
      valkuil: 'Haal het plastic lipje uit de afstandsbediening: dat houdt de batterij los.',
    },
  ],

  code: {
    bestand: '5.14_ir_receiver.py',
    bron: `import time
from machine import Pin, freq
from ir_rx.print_error import print_error
from ir_rx.nec import NEC_8

pin_ir = Pin(14, Pin.IN) # IR receiver

# Decode the received data and return the corresponding key name
def decodeKeyValue(data):
    if data == 0x16:
        return "0"
    if data == 0x0C:
        return "1"
    if data == 0x18:
        return "2"
    if data == 0x5E:
        return "3"
    if data == 0x08:
        return "4"
    if data == 0x1C:
        return "5"
    if data == 0x5A:
        return "6"
    if data == 0x42:
        return "7"
    if data == 0x52:
        return "8"
    if data == 0x4A:
        return "9"
    if data == 0x09:
        return "+"
    if data == 0x15:
        return "-"
    if data == 0x7:
        return "EQ"
    if data == 0x0D:
        return "U/SD"
    if data == 0x19:
        return "CYCLE"
    if data == 0x44:
        return "PLAY/PAUSE"
    if data == 0x43:
        return "FORWARD"
    if data == 0x40:
        return "BACKWARD"
    if data == 0x45:
        return "POWER"
    if data == 0x47:
        return "MUTE"
    if data == 0x46:
        return "MODE"
    return "ERROR"

# User callback
def callback(data, addr, ctrl):
    if data < 0:  # NEC protocol sends repeat codes.
        pass
    else:
        print(decodeKeyValue(data))

ir = NEC_8(pin_ir, callback) # Instantiate the NEC_8 receiver

# Show debug information
ir.error_function(print_error)

# keep the script running until interrupted by a keyboard interrupt (Ctrl+C)
try:
    while True:
        pass
except KeyboardInterrupt:
    ir.close()  # Close the receiver
`,
    idee: {
      kort: {
        simpel: 'De code wacht. Komt er een signaal binnen, dan roept de bibliotheek de functie callback aan met het nummer van de toets. Die zoekt de naam erbij en print hem.',
      },
      stappen: [
        { titel: 'De ontvanger op pin 14', regels: [2, 3, 4, 6], simpel: 'Laad de bibliotheek en zeg op welke pin de ontvanger zit.' },
        { titel: 'Nummer naar naam', regels: [9, 10, 11, 52], simpel: 'Een lange rij: is het nummer 0x16, dan is het toets "0", enzovoort.' },
        { titel: 'Wat er gebeurt bij een toets', regels: [55, 56, 57, 58, 59], simpel: 'Herhaalcodes (ingedrukt houden) overslaan, en anders de naam printen.' },
        { titel: 'Luisteren', regels: [61, 64, 67, 68, 69], simpel: 'Start de ontvanger en blijf wachten.' },
      ],
    },
    annotaties: [
      { regels: [1, 2], simpel: 'Tijd en Pin laden.' },
      { regels: [3, 4], simpel: 'De bibliotheek voor de afstandsbediening.', verdieping: 'ir_rx moet als map op de ESP32 staan, net als lcd1602.py in les 2.6.' },
      { regels: [6], simpel: 'De ontvanger zit op pin 14.', koppeling: ['esp32:IO14'] },
      { regels: [9, 10, 11], simpel: 'Elk nummer hoort bij een toets.', verdieping: '0x16 is hexadecimaal: 22 in gewone getallen.' },
      { regels: [52], simpel: 'Onbekend nummer: "ERROR".' },
      { regels: [55], simpel: 'Deze functie draait bij elke ontvangen toets.' },
      { regels: [56, 57], simpel: 'Een negatief nummer is een herhaalcode: niets doen.' },
      { regels: [58, 59], simpel: 'Anders: print de naam van de toets.' },
      { regels: [61], simpel: 'Start de ontvanger en koppel de functie eraan.' },
      { regels: [64], simpel: 'Toon foutmeldingen van de ontvanger.' },
      { regels: [67, 68, 69], simpel: 'Blijf wachten. Het werk gebeurt in callback.' },
      { regels: [70, 71], simpel: 'Stop je het programma, dan sluit de ontvanger netjes af.' },
    ],
  },

  gedrag: { soort: 'lees' },
  uitvoer: (m) => {
    const toets = m.waarde('ir1.toets')
    return m.werkt('ir1') && toets >= 0 ? [IR_TOETSEN[toets]] : []
  },

  verwachting: {
    simpel: 'Richt de afstandsbediening op de ontvanger en druk op een toets (in de app: de toetsen rechtsonder). De Shell print de naam van de toets.',
  },

  probleemoplossing: [
    {
      symptoom: 'ImportError: no module named \'ir_rx\'',
      controleer: ['Zet de map ir_rx uit de code van de kit op de ESP32 (zie les 1.4 in de handleiding).'],
    },
    {
      symptoom: 'Er komt niets binnen',
      controleer: ['Zit het plastic lipje nog in de afstandsbediening?', 'Richt recht op het bolletje, binnen een paar meter.', 'De pootjes in de verkeerde volgorde: OUT, GND, VCC van links naar rechts.'],
    },
  ],

  uitdagingen: [
    { titel: 'Lamp aan, lamp uit', opdracht: 'Zet een LED aan met toets 1 en uit met toets 0.' },
    { titel: 'Volume', opdracht: 'Maak een LED feller met + en zachter met − (PWM).' },
  ],
}
