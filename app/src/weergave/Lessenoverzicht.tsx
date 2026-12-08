import type { Voortgang } from '../voortgang'

export function Lessenoverzicht({ onOpen }: { voortgang: Voortgang; onOpen(id: string): void; onWerk(): void }) {
  return <button onClick={() => onOpen('2.1-hallo-led')}>2.1</button>
}
