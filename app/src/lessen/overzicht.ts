/**
 * Alle 34 MicroPython-lessen uit de handleiding, ook de lessen die nog geen bouwbestand hebben.
 * Het lessenoverzicht toont ze allemaal; alleen lessen met een bouwbestand zijn te openen.
 */
import type { Les } from '../model/types'
import { LESSEN } from './index'

export type Hoofdstuk = Les['hoofdstuk']

export const HOOFDSTUKKEN: { id: Hoofdstuk; nummer: number; titel: string; kort: string }[] = [
  { id: 'licht', nummer: 2, titel: 'Licht en beeld', kort: 'LEDs, kleuren, cijfers en letters' },
  { id: 'geluid', nummer: 3, titel: 'Geluid', kort: 'Piepen en melodietjes' },
  { id: 'beweging', nummer: 4, titel: 'Beweging', kort: 'Motor, pompje en servo' },
  { id: 'sensoren', nummer: 5, titel: 'Sensoren', kort: 'Het bordje voelt, ziet en meet' },
  { id: 'projecten', nummer: 6, titel: 'Projecten', kort: 'Alles samen in een eigen uitvinding' },
]

export interface LesKort {
  nummer: string
  titel: string
  hoofdstuk: Hoofdstuk
  /** In één regel: wat je maakt. */
  wat: string
  /** Het bouwbestand, als die er al is. */
  les?: Les
}

const ALLE: Omit<LesKort, 'les'>[] = [
  { nummer: '2.1', titel: 'Hallo, LED!', hoofdstuk: 'licht', wat: 'Je eerste lampje laten knipperen' },
  { nummer: '2.2', titel: 'Een LED laten ademen', hoofdstuk: 'licht', wat: 'Langzaam feller en zachter' },
  { nummer: '2.3', titel: 'Kleurenlicht', hoofdstuk: 'licht', wat: 'Een RGB-LED in elke kleur' },
  { nummer: '2.4', titel: 'Lichtslinger met een 74HC595', hoofdstuk: 'licht', wat: 'Acht lampjes met drie draadjes' },
  { nummer: '2.5', titel: 'Cijferdisplay', hoofdstuk: 'licht', wat: 'Cijfers op een display van 7 streepjes' },
  { nummer: '2.6', titel: 'Letters op een scherm', hoofdstuk: 'licht', wat: 'Tekst op een LCD-scherm' },
  { nummer: '2.7', titel: 'RGB-ledstrip', hoofdstuk: 'licht', wat: 'Een strip vol gekleurde lichtjes' },
  { nummer: '3.1', titel: 'Piep!', hoofdstuk: 'geluid', wat: 'Een zoemer laten piepen' },
  { nummer: '3.2', titel: 'Eigen melodie', hoofdstuk: 'geluid', wat: 'Toonhoogtes maken en een liedje spelen' },
  { nummer: '4.1', titel: 'Klein ventilatortje', hoofdstuk: 'beweging', wat: 'Een motor laten draaien, beide kanten op' },
  { nummer: '4.2', titel: 'Pompen', hoofdstuk: 'beweging', wat: 'Water verplaatsen met een pompje' },
  { nummer: '4.3', titel: 'Zwaaiende servo', hoofdstuk: 'beweging', wat: 'Een arm precies laten draaien' },
  { nummer: '5.1', titel: 'Knop lezen', hoofdstuk: 'sensoren', wat: 'Het bordje merkt dat je drukt' },
  { nummer: '5.2', titel: 'Kantel het!', hoofdstuk: 'sensoren', wat: 'Een kantelschakelaar' },
  { nummer: '5.3', titel: 'Obstakel zien', hoofdstuk: 'sensoren', wat: 'Merken dat er iets voor staat' },
  { nummer: '5.4', titel: 'De lijn volgen', hoofdstuk: 'sensoren', wat: 'Zwart en wit uit elkaar houden' },
  { nummer: '5.5', titel: 'Beweging zien', hoofdstuk: 'sensoren', wat: 'Merken dat er iemand langsloopt' },
  { nummer: '5.6', titel: 'Twee soorten transistors', hoofdstuk: 'sensoren', wat: 'Een kleine stroom stuurt een grote' },
  { nummer: '5.7', titel: 'Licht voelen', hoofdstuk: 'sensoren', wat: 'Meten hoe licht het is' },
  { nummer: '5.8', titel: 'Aan de knop draaien', hoofdstuk: 'sensoren', wat: 'Een draaiknop uitlezen' },
  { nummer: '5.9', titel: 'Natte grond meten', hoofdstuk: 'sensoren', wat: 'Heeft de plant water nodig?' },
  { nummer: '5.10', titel: 'Thermometer', hoofdstuk: 'sensoren', wat: 'De temperatuur meten' },
  { nummer: '5.11', titel: 'Joystick', hoofdstuk: 'sensoren', wat: 'Links, rechts, op en neer uitlezen' },
  { nummer: '5.12', titel: 'Afstand meten', hoofdstuk: 'sensoren', wat: 'Meten met geluid, net als een vleermuis' },
  { nummer: '5.13', titel: 'Temperatuur en vocht', hoofdstuk: 'sensoren', wat: 'Hoe warm en hoe vochtig is het?' },
  { nummer: '5.14', titel: 'Afstandsbediening', hoofdstuk: 'sensoren', wat: 'Signalen van een infrarood-afstandsbediening' },
  { nummer: '6.1', titel: 'Fruitpiano', hoofdstuk: 'projecten', wat: 'Muziek maken met fruit' },
  { nummer: '6.2', titel: 'Stromend licht', hoofdstuk: 'projecten', wat: 'Een lichtje dat rondloopt' },
  { nummer: '6.3', titel: 'Licht-theremin', hoofdstuk: 'projecten', wat: 'Muziek maken met je hand en licht' },
  { nummer: '6.4', titel: 'Parkeerhulp', hoofdstuk: 'projecten', wat: 'Piepen als je te dichtbij komt' },
  { nummer: '6.5', titel: 'Kleurverloop', hoofdstuk: 'projecten', wat: 'Kleuren mengen met een draaiknop' },
  { nummer: '6.6', titel: 'Digitale dobbelsteen', hoofdstuk: 'projecten', wat: 'Gooien zonder dobbelsteen' },
  { nummer: '6.7', titel: 'Raad het getal', hoofdstuk: 'projecten', wat: 'Een spelletje met de afstandsbediening' },
  { nummer: '6.8', titel: 'Plantenwachter', hoofdstuk: 'projecten', wat: 'Je plant houdt zichzelf in de gaten' },
]

export const OVERZICHT: LesKort[] = ALLE.map((l) => {
  const les = LESSEN.find((x) => x.nummer === l.nummer)
  return { ...l, titel: les?.titel ?? l.titel, les }
})

/** Volgorde van de lessen die je kunt doen, voor "Verder waar je was" en "volgende les". */
export function volgendeLes(id: string): Les | undefined {
  const beschikbaar = OVERZICHT.flatMap((l) => (l.les ? [l.les] : []))
  const i = beschikbaar.findIndex((l) => l.id === id)
  return i >= 0 ? beschikbaar[i + 1] : undefined
}
