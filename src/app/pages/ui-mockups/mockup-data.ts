export type MockupView = 'home' | 'tool' | 'game';
export type MockupDevice = 'desktop' | 'mobile';
export type MockKind = 'tool' | 'game' | 'chill';

export interface MockToy {
  readonly id: string;
  readonly name: string;
  readonly blurb: string;
  readonly kind: MockKind;
  readonly minutes: number;
}

export interface MockDirection {
  readonly code: string;
  readonly key: MockDirectionKey;
  readonly name: string;
  readonly pitch: string;
  readonly type: string;
  readonly swatches: readonly string[];
}

export type MockDirectionKey = 'desk-os' | 'quiet-studio' | 'bento' | 'arcade' | 'console';

export const MOCK_DIRECTIONS: readonly MockDirection[] = [
  {
    code: 'M1',
    key: 'desk-os',
    name: 'Desk OS',
    pitch: 'App-grade shell: icon sidebar, ⌘K search, bento dashboard, tools with an inspector panel.',
    type: 'Geist + Geist Mono',
    swatches: ['#ffffff', '#0b1f3a', '#3a63d8', '#eef1f6'],
  },
  {
    code: 'M2',
    key: 'quiet-studio',
    name: 'Quiet Studio',
    pitch: 'Swiss-minimal and editorial: numbered index catalogue, distraction-free focus mode inside tools.',
    type: 'Fraunces + Manrope',
    swatches: ['#ffffff', '#0b1f3a', '#a8834a', '#f3f1ec'],
  },
  {
    code: 'M3',
    key: 'bento',
    name: 'Bento Playground',
    pitch: 'Tinted bento tiles with live mini previews; tools and games sit in a stage tile with stat tiles.',
    type: 'Plus Jakarta Sans',
    swatches: ['#ffffff', '#0b1f3a', '#e6eefb', '#e7f2ec', '#f7efe3'],
  },
  {
    code: 'M4',
    key: 'arcade',
    name: 'Arcade Cabinet',
    pitch: 'Bold neo-brutalist play: hard shadows, sticker badges, LCD readouts and a cabinet frame for games.',
    type: 'Bricolage Grotesque',
    swatches: ['#ffffff', '#0b1f3a', '#ffd23f', '#ff7a59'],
  },
  {
    code: 'M5',
    key: 'console',
    name: 'Night Console',
    pitch: 'White site, deep-navy console stage for every tool and game, mono HUD readouts and a live log.',
    type: 'Sora + JetBrains Mono',
    swatches: ['#ffffff', '#0a1830', '#8ab4ff', '#8fd3b6'],
  },
];

export const MOCK_TOYS: readonly MockToy[] = [
  { id: 'focus-timer', name: 'Focus Timer', blurb: 'Pomodoro sprints for real work.', kind: 'tool', minutes: 25 },
  { id: 'daily-word', name: 'Daily Word', blurb: 'Five letters, six tries, one word a day.', kind: 'game', minutes: 4 },
  { id: 'twenty48', name: '2048', blurb: 'Slide, merge, climb to 2048.', kind: 'game', minutes: 6 },
  { id: 'minesweeper', name: 'Minesweeper', blurb: 'Clear the field without a bang.', kind: 'game', minutes: 5 },
  { id: 'color-sort', name: 'Color Sort', blurb: 'Pour colors until every tube is pure.', kind: 'game', minutes: 4 },
  { id: 'password-forge', name: 'Password Forge', blurb: 'Strong passwords in one click.', kind: 'tool', minutes: 1 },
  { id: 'unit-lab', name: 'Unit Lab', blurb: 'Length, weight and temperature.', kind: 'tool', minutes: 1 },
  { id: 'coin-flip', name: 'Coin Flip', blurb: 'A fair flip with a running tally.', kind: 'tool', minutes: 1 },
  { id: 'dice-tray', name: 'Dice Tray', blurb: 'Roll up to six dice at once.', kind: 'tool', minutes: 1 },
  { id: 'scratch-pad', name: 'Scratch Pad', blurb: 'Quick notes that stay in this browser.', kind: 'tool', minutes: 2 },
  { id: 'snake', name: 'Snake', blurb: 'Classic snake with tidy controls.', kind: 'game', minutes: 3 },
  { id: 'bubble-wrap', name: 'Bubble Wrap', blurb: 'Pop a sheet. Then another.', kind: 'chill', minutes: 2 },
  { id: 'fidget-orb', name: 'Fidget Orb', blurb: 'Squish, spin, breathe.', kind: 'chill', minutes: 2 },
];

export function pickToys(ids: readonly string[]): MockToy[] {
  return ids
    .map((id) => MOCK_TOYS.find((toy) => toy.id === id))
    .filter((toy): toy is MockToy => toy !== undefined);
}

export function kindLabel(kind: MockKind): string {
  switch (kind) {
    case 'tool':
      return 'Tool';
    case 'game':
      return 'Game';
    case 'chill':
      return 'Chill';
    default: {
      const unhandled: never = kind;
      throw new Error(`Unhandled toy kind: ${String(unhandled)}`);
    }
  }
}

/** Sample 2048 mid-game board, row-major, 0 = empty. */
export const MOCK_2048: readonly number[] = [2, 0, 4, 8, 0, 16, 2, 0, 32, 64, 4, 2, 128, 256, 512, 8];

export const MOCK_GAME_STATS = { score: 2468, best: 9120, moves: 142 } as const;

export const MOCK_TIMER = {
  display: '18:42',
  remaining: 0.748,
  round: 3,
  rounds: 4,
  modes: ['25m focus', '50m focus', '5m break'],
} as const;

/** stroke-dashoffset for an SVG ring showing `fraction` (0–1) of its circumference. */
export function ringOffset(radius: number, fraction: number): number {
  return 2 * Math.PI * radius * (1 - fraction);
}

export function ringLength(radius: number): number {
  return 2 * Math.PI * radius;
}
