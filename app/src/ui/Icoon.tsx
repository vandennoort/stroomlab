/**
 * De iconenset van de app: één raster van 16 px, lijndikte 1,5. Nieuwe iconen horen hier, zodat ze
 * overal even groot en even zwaar zijn. `vol` is voor de paar tekens die gevuld horen (Run, Stop).
 */
const PADEN = {
  // Richting en algemeen
  terug: 'M10 3.5 5.5 8l4.5 4.5',
  verder: 'M6 3.5 10.5 8 6 12.5',
  sluit: 'M4 4l8 8M12 4l-8 8',
  vink: 'M3 8.5 6.5 12 13 4.5',
  info: 'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2M8 7.3v3.6M8 5.1v.01',
  vraag: 'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2M6.3 6.4a1.75 1.75 0 1 1 2.6 1.7c-.6.3-.9.7-.9 1.3M8 11.3v.01',
  vonk: 'M8 2c.5 3.6 2.4 5.5 6 6-3.6.5-5.5 2.4-6 6-.5-3.6-2.4-5.5-6-6 3.6-.5 5.5-2.4 6-6z',
  richting: 'M2.5 8h11M9.8 4.3 13.5 8l-3.7 3.7',
  beide: 'M2 8h12M4.8 5.2 2 8l2.8 2.8M11.2 5.2 14 8l-2.8 2.8',
  letOp: 'M8 2.5 14.5 13.5h-13zM8 6.8v3M8 11.6v.01',
  // De stappen van een les
  missie: 'M4 14V2.5M4 3h8l-1.8 2.7L12 8.5H4',
  onderdelen: 'M2 5.5h12v8H2zM5.5 5.5V3h5v2.5M2 9.2h4.5M9.5 9.2H14M6.5 8h3v2.5h-3z',
  bouwen: 'M9.8 4.2a.7.7 0 0 0 0 .9l1.1 1.1a.7.7 0 0 0 .9 0l2.5-2.5a4 4 0 0 1-5.3 5.3l-4.6 4.6a1.4 1.4 0 0 1-2-2L7 7a4 4 0 0 1 5.3-5.3z',
  code: 'M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5',
  // Kijken op de tafel
  volg: 'M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2',
  overzicht: 'M2 9.5 9.5 12 14 7 6.5 4.5zM2 9.5v1.8l7.5 2.5L14 8.8V7',
  boven: 'M2 4.5h12v7H2zM2 8h12M5 6.2h.01M8 6.2h.01M11 6.2h.01M5 9.8h.01M8 9.8h.01M11 9.8h.01',
  heel: 'M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8M8 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
  rontgen: 'M2.5 5V2.5H5M11 2.5h2.5V5M13.5 11v2.5H11M5 13.5H2.5V11M2.5 8h11M6 5.5v1M10 5.5v1M6 9.5v1M10 9.5v1',
  drieD: 'M8 1.8 13.5 5v6L8 14.2 2.5 11V5zM2.5 5 8 8.2 13.5 5M8 8.2v6',
  tekening: 'M1.5 8H4M12 8h2.5M4 5.5h8v5H4z',
  // Instellingen
  verdieping: 'M8 2 14 5 8 8 2 5zM2 8l6 3 6-3M2 11l6 3 6-3',
  geluid: 'M2.5 6v4H5l3.5 3V3L5 6zM11 6a3 3 0 0 1 0 4M12.8 4.2a5.5 5.5 0 0 1 0 7.6',
  stil: 'M2.5 6v4H5l3.5 3V3L5 6zM11.5 6.2l3 3.6M14.5 6.2l-3 3.6',
  // De ESP32
  usb: 'M8 2v9.5M8 2 6.3 4M8 2l1.7 2M4.7 6.7v1.6L8 10.3M11.3 5.3V8L8 10M8 11.5a1.2 1.2 0 1 0 0 2.5 1.2 1.2 0 0 0 0-2.5',
  opnieuw: 'M13.3 8a5.3 5.3 0 1 1-1.6-3.8M13.3 2.7V6H10',
  run: 'M5.2 3.6v8.8L12.6 8z',
  stop: 'M4.5 4.5h7v7h-7z',
  stuur: 'M3.3 8H12M8.7 4 12.7 8l-4 4',
} as const

export type IcoonNaam = keyof typeof PADEN

export function Icoon({ naam, vol, className }: { naam: IcoonNaam; vol?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={`ik${vol ? ' ik--vol' : ''}${className ? ` ${className}` : ''}`} aria-hidden>
      <path d={PADEN[naam]} />
    </svg>
  )
}
