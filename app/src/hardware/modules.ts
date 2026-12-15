/**
 * Losse modules die met draden direct aan de ESP32 hangen, zoals het LCD-scherm en de ledstrip.
 * Ze zitten niet in het breadboard. Elke module ligt op een vaste plek rechts naast het bord
 * (zie `modulePinPositie` in weergave/geometrie.ts); een les kan dus één module van elk model hebben.
 */
import type { ModuleModel } from '../model/types'

export interface ModulePinDef {
  naam: string
  soort: 'gnd' | 'voeding' | 'data'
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
}

export const MODULES: Record<ModuleModel, ModuleDef> = {
  // 80 × 36 mm. De I2C-print zit achterop; de vier pinnen steken links uit.
  lcd1602: {
    naam: 'LCD1602',
    pinnen: [{ naam: 'GND', soort: 'gnd' }, { naam: 'VCC', soort: 'voeding' }, { naam: 'SDA', soort: 'data' }, { naam: 'SCL', soort: 'data' }],
    breedte: 31.5, hoogte: 14.2, pinY: 2.2,
  },
  // Een strip met 8 pixels. In het echt 16,6 mm per pixel; hier wat korter, zodat hij naast het bord past.
  ws2812: {
    naam: 'WS2812',
    pinnen: [{ naam: 'GND', soort: 'gnd' }, { naam: 'DIN', soort: 'data' }, { naam: '5V', soort: 'voeding' }],
    breedte: 40, hoogte: 4, pinY: 1,
  },
}

/** Het aantal pixels op de ledstrip uit de kit. */
export const STRIP_PIXELS = 8

export function isModuleModel(naam: string): naam is ModuleModel {
  return naam in MODULES
}
