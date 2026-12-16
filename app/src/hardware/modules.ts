/**
 * Losse modules die met draden aan de ESP32 of het breadboard hangen: het LCD-scherm, de ledstrip,
 * de motor, de pomp en de servo. Ze zitten zelf niet in het breadboard. Elke module ligt op een vaste plek rechts naast het bord
 * (zie `modulePinPositie` in weergave/geometrie.ts); een les kan dus één module van elk model hebben.
 */
import type { ModuleModel } from '../model/types'

export interface ModulePinDef {
  naam: string
  /**
   * `data`: de ESP32 stuurt een signaal naar de module. `uit`: de module geeft zelf een 0 of 1 terug
   * (een sensor). `analoog`: de module geeft een spanning terug die de ESP32 meet (ADC).
   * `klem`: een aansluiting zonder vaste rol, zoals de twee lipjes van een motor.
   */
  soort: 'gnd' | 'voeding' | 'data' | 'uit' | 'analoog' | 'klem'
}

export interface ModuleDef {
  naam: string
  /** Pinnen van boven naar onder, zoals in de bedradingstekening. */
  pinnen: ModulePinDef[]
  /** Maten in gaatjes (2,54 mm), voor de tekening en de 3D-tafel. */
  breedte: number
  hoogte: number
  /** Hoe ver de bovenste pin onder de bovenkant van de module zit. */
  pinY: number
  /** Sleutel in de kit (taal/nl/kit.ts), voor het plaatje en de onderdeelkaart. */
  kit: string
  /** Als belasting: ongeveer de stroom die hij in het echt trekt, als weerstand in ohm. */
  ohm: number
}

/** De acht noten van de fruitpiano, van laag naar hoog. */
export const FRUIT_NOTEN = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']

export const MODULES: Record<ModuleModel, ModuleDef> = {
  // 80 × 36 mm. De I2C-print zit achterop; de vier pinnen steken links uit.
  lcd1602: {
    naam: 'LCD1602',
    pinnen: [{ naam: 'GND', soort: 'gnd' }, { naam: 'VCC', soort: 'voeding' }, { naam: 'SDA', soort: 'data' }, { naam: 'SCL', soort: 'data' }],
    breedte: 31.5, hoogte: 14.2, pinY: 2.2, kit: 'lcd', ohm: 250,
  },
  // Een strip met 8 pixels. In het echt 16,6 mm per pixel; hier wat korter, zodat hij naast het bord past.
  ws2812: {
    naam: 'WS2812',
    pinnen: [{ naam: 'GND', soort: 'gnd' }, { naam: 'DIN', soort: 'data' }, { naam: '5V', soort: 'voeding' }],
    breedte: 40, hoogte: 4, pinY: 1, kit: 'ws2812', ohm: 100,
  },
  // Een klein gelijkstroommotortje (± 25 mm lang) met een propeller op de as. De twee lipjes hebben geen
  // plus of min: welke kant de stroom op gaat, bepaalt welke kant hij op draait.
  motor: {
    naam: 'Motor',
    pinnen: [{ naam: 'A', soort: 'klem' }, { naam: 'B', soort: 'klem' }],
    breedte: 16, hoogte: 9, pinY: 3.5, kit: 'motor', ohm: 30,
  },
  // Een dompelpompje met een rode en een zwarte draad. Ook een motor: de draden mogen allebei kanten op.
  pomp: {
    naam: 'Pomp',
    pinnen: [{ naam: 'zwart', soort: 'klem' }, { naam: 'rood', soort: 'klem' }],
    breedte: 16, hoogte: 10, pinY: 4, kit: 'pomp', ohm: 30,
  },
  // Een SG90-servo, van boven gezien. Drie draden: oranje signaal, rode plus, bruine min.
  servo: {
    naam: 'Servo',
    pinnen: [{ naam: 'SIG', soort: 'data' }, { naam: 'VCC', soort: 'voeding' }, { naam: 'GND', soort: 'gnd' }],
    breedte: 14, hoogte: 9, pinY: 3, kit: 'servo', ohm: 50,
  },
  // Een infrarood-obstakelsensor: een zender en een ontvanger vooraan, een draaiknopje voor de afstand.
  // OUT is 0 als er iets voor zit (dan brandt het tweede lampje), anders 1.
  obstakel: {
    naam: 'Obstakelsensor',
    pinnen: [{ naam: 'OUT', soort: 'uit' }, { naam: 'GND', soort: 'gnd' }, { naam: 'VCC', soort: 'voeding' }],
    breedte: 17, hoogte: 6, pinY: 2, kit: 'obstakel', ohm: 200,
  },
  // Een lijnvolger (TCRT5000): kijkt met infrarood naar de grond. S is 1 boven zwart, 0 boven wit.
  lijn: {
    naam: 'Lijnvolger',
    pinnen: [{ naam: 'G', soort: 'gnd' }, { naam: 'V+', soort: 'voeding' }, { naam: 'S', soort: 'uit' }],
    breedte: 14, hoogte: 5, pinY: 1.5, kit: 'lijn', ohm: 200,
  },
  // Een PIR-bewegingssensor met een witte koepel. OUT wordt 1 als er iets warms beweegt.
  pir: {
    naam: 'PIR',
    pinnen: [{ naam: 'GND', soort: 'gnd' }, { naam: 'OUT', soort: 'uit' }, { naam: 'VCC', soort: 'voeding' }],
    breedte: 13, hoogte: 10, pinY: 4, kit: 'pir', ohm: 50000,
  },
  // Een capacitieve bodemvochtsensor: een lange pen die je in de aarde steekt. Natter is een lagere spanning.
  grond: {
    naam: 'Bodemvochtsensor',
    pinnen: [{ naam: 'GND', soort: 'gnd' }, { naam: 'VCC', soort: 'voeding' }, { naam: 'AOUT', soort: 'analoog' }],
    breedte: 30, hoogte: 8.5, pinY: 3.2, kit: 'grond', ohm: 660,
  },
  // Een joystick: twee draaiknoppen (x en y) onder één hendel, en een drukknop als je hem indrukt.
  joystick: {
    naam: 'Joystick',
    pinnen: [
      { naam: 'GND', soort: 'gnd' }, { naam: 'VCC', soort: 'voeding' },
      { naam: 'VRX', soort: 'analoog' }, { naam: 'VRY', soort: 'analoog' }, { naam: 'SW', soort: 'uit' },
    ],
    breedte: 15, hoogte: 11, pinY: 3, kit: 'joystick', ohm: 10000,
  },
  // Een ultrasone afstandssensor (HC-SR04) met twee "ogen": een luidspreker en een microfoon.
  ultrasoon: {
    naam: 'HC-SR04',
    pinnen: [{ naam: 'Vcc', soort: 'voeding' }, { naam: 'Trig', soort: 'data' }, { naam: 'Echo', soort: 'uit' }, { naam: 'Gnd', soort: 'gnd' }],
    breedte: 18, hoogte: 9, pinY: 3, kit: 'ultrasoon', ohm: 330,
  },
  // Acht stukken fruit (les 6.1), elk aan een aanraakpin. Geen onderdeel uit de kit: de ESP32 meet zelf
  // hoeveel lading de pin vasthoudt, en een hand op het fruit verandert dat. De pinnen heten naar hun noot.
  fruit: {
    naam: 'Fruit',
    pinnen: FRUIT_NOTEN.map((naam) => ({ naam, soort: 'analoog' as const })),
    breedte: 12, hoogte: 10, pinY: 1, kit: 'fruit', ohm: 1_000_000,
  },
}

/** Modules met een motor erin: die draaien als er stroom door loopt, de ene of de andere kant op. */
export function isMotor(model: ModuleModel) {
  return model === 'motor' || model === 'pomp'
}

/** Het aantal pixels op de ledstrip uit de kit. */
export const STRIP_PIXELS = 8

export function isModuleModel(naam: string): naam is ModuleModel {
  return naam in MODULES
}
