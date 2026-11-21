export type ToyKind = 'tool' | 'game' | 'chill';

export interface Category {
  slug: string;
  name: string;
  tagline: string;
  kind: ToyKind;
}

/**
 * Boredom-desk taxonomy (from casual / hypercasual / word / idle research):
 * puzzles · words · arcade · sort · idle · desk-tools · chill · curious
 */
export const CATEGORIES: Category[] = [
  { slug: 'puzzles', name: 'Puzzles', tagline: 'Logic boards and pattern games with a clear finish.', kind: 'game' },
  { slug: 'words', name: 'Word play', tagline: 'Letters, guesses, and tiny vocab hits for waiting rooms.', kind: 'game' },
  { slug: 'arcade', name: 'Arcade', tagline: 'Fast reflex loops. One more round, always.', kind: 'game' },
  { slug: 'sort', name: 'Sort & tidy', tagline: 'Pour, flip, and slide until everything lines up.', kind: 'game' },
  { slug: 'idle', name: 'Idle & clicks', tagline: 'Tap, upgrade, watch numbers climb while you wander.', kind: 'game' },
  { slug: 'desk-tools', name: 'Desk tools', tagline: 'Small utilities that actually save you a minute.', kind: 'tool' },
  { slug: 'chill', name: 'Chill & fidget', tagline: 'Satisfying taps. No score pressure required.', kind: 'chill' },
  { slug: 'curious', name: 'Curious & silly', tagline: 'Facts, trivia bites, and tiny questionable decisions.', kind: 'chill' },
];
