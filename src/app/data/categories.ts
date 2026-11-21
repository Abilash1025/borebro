export type ToyKind = 'tool' | 'game' | 'chill';

export interface Category {
  slug: string;
  name: string;
  tagline: string;
  kind: ToyKind;
}

export const CATEGORIES: Category[] = [
  { slug: 'puzzles', name: 'Puzzles', tagline: 'Slow-burn brain games with a clear finish line.', kind: 'game' },
  { slug: 'arcade', name: 'Arcade', tagline: 'Fast reflex games. One more round, always.', kind: 'game' },
  { slug: 'desk-tools', name: 'Desk tools', tagline: 'Small utilities that actually save you a minute.', kind: 'tool' },
  { slug: 'chill', name: 'Chill & fidget', tagline: 'No score, no pressure. Poke things and breathe.', kind: 'chill' },
  { slug: 'curious', name: 'Curious & silly', tagline: 'Facts, verdicts, and tiny questionable decisions.', kind: 'chill' },
];
