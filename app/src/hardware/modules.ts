/**
 * Losse modules die met draden aan de ESP32 of het breadboard hangen: het LCD-scherm, de ledstrip,
 * de motor, de pomp en de servo. Ze zitten zelf niet in het breadboard. Elke module ligt op een vaste plek rechts naast het bord
 * (zie `modulePinPositie` in weergave/geometrie.ts); een les kan dus één module van elk model hebben.
 */
import type { ModuleModel } from '../model/types'

export interface ModulePinDef {
  naam: string
  /** `klem`: een aansluiting zonder vaste rol, zoals de twee lipjes van een motor. */
  soort: 'gnd' | 'voeding' | 'data' | 'klem'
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
