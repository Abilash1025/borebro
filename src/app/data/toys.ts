import { ToyKind } from './categories';

export type ScoreUnit = 'pts' | 'ms' | 's' | 'wpm' | 'round' | 'wins' | 'streak' | 'moves';

export interface ScoreMeta {
  label: string;
  better: 'high' | 'low';
  unit: ScoreUnit;
  /** Key used by toys that stored a best score before the shared progress service existed. */
  legacyKey?: string;
}

export interface Toy {
  id: string;
  name: string;
  tagline: string;
  category: string;
  kind: ToyKind;
  minutes: number;
  howTo: string[];
  score?: ScoreMeta;
  isNew?: boolean;
}

export const TOYS: Toy[] = [
  // Puzzles
  {
    id: 'twenty48',
    name: '2048',
    tagline: 'Slide tiles, merge numbers, chase the 2048 tile.',
    category: 'puzzles',
    kind: 'game',
    minutes: 5,
    howTo: ['Swipe or use arrow keys to slide every tile.', 'Equal tiles merge into one.', 'Reach 2048 before the board fills up.'],
    score: { label: 'Best score', better: 'high', unit: 'pts' },
    isNew: true,
  },
  {
    id: 'daily-word',
    name: 'Daily Word',
    tagline: 'Guess the five-letter word in six tries.',
    category: 'puzzles',
    kind: 'game',
    minutes: 3,
    howTo: ['Type any five-letter guess and press Enter.', 'Navy = right spot, outlined = in the word, grey = not in it.', 'A new word every day, or play practice rounds.'],
    score: { label: 'Best streak', better: 'high', unit: 'streak' },
    isNew: true,
  },
  {
    id: 'minesweeper',
    name: 'Minesweeper',
    tagline: 'Clear the field without touching a mine.',
    category: 'puzzles',
    kind: 'game',
    minutes: 4,
    howTo: ['Tap a cell to reveal it. Your first tap is always safe.', 'Numbers show how many mines touch that cell.', 'Right-click, long-press, or use Flag mode to mark mines.'],
    score: { label: 'Wins', better: 'high', unit: 'wins' },
    isNew: true,
  },
  {
    id: 'mini-sudoku',
    name: 'Mini Sudoku',
    tagline: 'A quick 6×6 sudoku you can finish on a coffee break.',
    category: 'puzzles',
    kind: 'game',
    minutes: 4,
    howTo: ['Fill every row, column, and 2×3 box with 1–6.', 'Pick a cell, then tap a number or type it.', 'Clashing numbers are highlighted for you.'],
    score: { label: 'Best time', better: 'low', unit: 's' },
    isNew: true,
  },
  {
    id: 'memory-grid',
    name: 'Memory Grid',
    tagline: 'Match all eight pairs in as few moves as you can.',
    category: 'puzzles',
    kind: 'game',
    minutes: 2,
    howTo: ['Flip two cards per move.', 'Matching cards stay face up.', 'Clear the board in the fewest moves.'],
    score: { label: 'Fewest moves', better: 'low', unit: 'moves' },
  },
  {
    id: 'maze-minute',
    name: 'Maze Minute',
    tagline: 'Escape a fresh maze before the minute runs out.',
    category: 'puzzles',
    kind: 'game',
    minutes: 1,
    howTo: ['Move with arrow keys, WASD, or the on-screen pad.', 'Reach the exit before the timer ends.', 'Turn on fog for a harder run.'],
    score: { label: 'Best time', better: 'low', unit: 's', legacyKey: 'bb-maze-best' },
  },
  {
    id: 'odd-one',
    name: 'Odd One Out',
    tagline: 'Spot the tile that is slightly different.',
    category: 'puzzles',
    kind: 'game',
    minutes: 2,
    howTo: ['One tile is a slightly different shade.', 'Tap it to score and level up.', 'The difference gets smaller every round.'],
  },

  // Arcade
  {
    id: 'snake',
    name: 'Snake',
    tagline: 'The classic. Eat, grow, and don’t bite yourself.',
    category: 'arcade',
    kind: 'game',
    minutes: 3,
    howTo: ['Steer with arrow keys, WASD, swipe, or the pad.', 'Eat food to grow and score.', 'Press Space to pause. Pick a speed before you start.'],
    score: { label: 'High score', better: 'high', unit: 'pts' },
    isNew: true,
  },
  {
    id: 'brick-breaker',
    name: 'Brick Breaker',
    tagline: 'Bounce the ball, clear the wall, level up.',
    category: 'arcade',
    kind: 'game',
    minutes: 4,
    howTo: ['Move the paddle with your mouse, finger, or arrow keys.', 'Break every brick to reach the next level.', 'You have three lives.'],
    score: { label: 'High score', better: 'high', unit: 'pts' },
    isNew: true,
  },
  {
    id: 'simon',
    name: 'Simon Says',
    tagline: 'Watch the pattern, then play it back.',
    category: 'arcade',
    kind: 'game',
    minutes: 2,
    howTo: ['Watch which pads light up.', 'Repeat the sequence in the same order.', 'Each round adds one more step.'],
    score: { label: 'Best round', better: 'high', unit: 'round' },
    isNew: true,
  },
  {
    id: 'tic-tac-toe',
    name: 'Tic-tac-toe',
    tagline: 'Play against a bot that ranges from friendly to flawless.',
    category: 'arcade',
    kind: 'game',
    minutes: 2,
    howTo: ['You are X and always move first.', 'Get three in a row to win.', 'Hard mode never loses. Try to force a draw.'],
    score: { label: 'Wins', better: 'high', unit: 'wins' },
    isNew: true,
  },
  {
    id: 'typing-dash',
    name: 'Typing Dash',
    tagline: 'A 45-second typing sprint. How fast are you really?',
    category: 'arcade',
    kind: 'game',
    minutes: 1,
    howTo: ['Press start and type the words shown.', 'Accuracy counts as much as speed.', 'Your best words-per-minute is saved.'],
    score: { label: 'Best speed', better: 'high', unit: 'wpm', legacyKey: 'bb-typing-best' },
  },
  {
    id: 'reaction-lab',
    name: 'Reaction Lab',
    tagline: 'Measure your reaction time in milliseconds.',
    category: 'arcade',
    kind: 'game',
    minutes: 1,
    howTo: ['Press start and wait for the pad to turn navy.', 'Click as fast as you can.', 'Clicking early resets the round.'],
    score: { label: 'Fastest', better: 'low', unit: 'ms', legacyKey: 'bb-reaction-best' },
  },

  // Desk tools
  {
    id: 'focus-timer',
    name: 'Focus Timer',
    tagline: 'A Pomodoro timer for real work sprints.',
    category: 'desk-tools',
    kind: 'tool',
    minutes: 25,
    howTo: ['Pick 25 or 50 minutes of focus, or a 5-minute break.', 'Press start. The tab title shows the countdown.', 'Finished rounds are counted on this device.'],
  },
  {
    id: 'scratch-pad',
    name: 'Scratch Pad',
    tagline: 'Quick notes that stay in this browser.',
    category: 'desk-tools',
    kind: 'tool',
    minutes: 1,
    howTo: ['Type anything. It saves automatically.', 'Copy puts everything on your clipboard.', 'Notes never leave this device.'],
  },
  {
    id: 'password-forge',
    name: 'Password Forge',
    tagline: 'Generate strong passwords in one click.',
    category: 'desk-tools',
    kind: 'tool',
    minutes: 1,
    howTo: ['Choose length and character types.', 'Press Generate, then Copy.', 'Passwords are created locally and never sent anywhere.'],
  },
  {
    id: 'unit-lab',
    name: 'Unit Lab',
    tagline: 'Convert length, weight, and temperature.',
    category: 'desk-tools',
    kind: 'tool',
    minutes: 1,
    howTo: ['Pick a measurement type.', 'Enter a value and choose units.', 'The result updates as you type.'],
  },
  {
    id: 'name-picker',
    name: 'Name Picker',
    tagline: 'Paste a list and pick one at random, fairly.',
    category: 'desk-tools',
    kind: 'tool',
    minutes: 1,
    howTo: ['Paste one option per line.', 'Press Pick one for a random winner.', 'Shuffle reorders the whole list.'],
  },
  {
    id: 'coin-flip',
    name: 'Coin Flip',
    tagline: 'Heads or tails, with a running history.',
    category: 'desk-tools',
    kind: 'tool',
    minutes: 1,
    howTo: ['Tap the coin to flip it.', 'Totals and recent flips are tracked.', 'Reset whenever you like.'],
  },

  // Chill & fidget
  {
    id: 'bubble-pop',
    name: 'Bubble Pop',
    tagline: 'Pop drifting bubbles and chain combos.',
    category: 'chill',
    kind: 'chill',
    minutes: 2,
    howTo: ['Tap bubbles to pop them.', 'Pop quickly in a row for combos.', 'Tap empty space to spawn more.'],
    score: { label: 'Best score', better: 'high', unit: 'pts', legacyKey: 'bb-bubble-best' },
  },
  {
    id: 'fidget-orb',
    name: 'Fidget Orb',
    tagline: 'Drag a springy orb around. That’s it. It’s great.',
    category: 'chill',
    kind: 'chill',
    minutes: 1,
    howTo: ['Drag the orb anywhere.', 'Let go and it springs back.'],
  },
  {
    id: 'color-spill',
    name: 'Ink Spill',
    tagline: 'Drop ink blots and build a messy little artwork.',
    category: 'chill',
    kind: 'chill',
    minutes: 2,
    howTo: ['Tap to drop ink.', 'Undo or clear any time.'],
  },
  {
    id: 'draw-doodle',
    name: 'Blank Canvas',
    tagline: 'Doodle freely. Nobody is grading this.',
    category: 'chill',
    kind: 'chill',
    minutes: 3,
    howTo: ['Draw with mouse, finger, or pen.', 'Hold Shift for straight lines.', 'Undo and clear are in the toolbar.'],
  },
  {
    id: 'sound-pad',
    name: 'Sound Pad',
    tagline: 'A grid of silly beeps you can record and loop.',
    category: 'chill',
    kind: 'chill',
    minutes: 2,
    howTo: ['Tap pads to play sounds.', 'Record a pattern, then play it back.'],
  },
  {
    id: 'emoji-storm',
    name: 'Glyph Storm',
    tagline: 'Tap to make it rain shapes.',
    category: 'chill',
    kind: 'chill',
    minutes: 1,
    howTo: ['Tap the sky to drop shapes.', 'Tap faster for a stronger storm.'],
  },
  {
    id: 'cat-chaos',
    name: 'Cat Chaos',
    tagline: 'Spawn bouncing cats. Pet them. No notes.',
    category: 'chill',
    kind: 'chill',
    minutes: 1,
    howTo: ['Spawn cats with the button.', 'Tap a cat to pet it.'],
  },
  {
    id: 'rage-smash',
    name: 'Rage Smash',
    tagline: 'Smash shapes until you feel better.',
    category: 'chill',
    kind: 'chill',
    minutes: 1,
    howTo: ['Tap shapes to smash them.', 'Some shapes need two hits.'],
  },

  // Curious & silly
  {
    id: 'fact-blast',
    name: 'Fact Blast',
    tagline: 'Weird but true facts, one tap at a time.',
    category: 'curious',
    kind: 'chill',
    minutes: 1,
    howTo: ['Tap the card for a new fact.', 'Save the ones you like.'],
  },
  {
    id: 'decision-doom',
    name: 'Decision Doom',
    tagline: 'Two terrible options. You must pick one.',
    category: 'curious',
    kind: 'chill',
    minutes: 2,
    howTo: ['Read both options.', 'Pick one and see your fate.'],
  },
  {
    id: 'compliment-roulette',
    name: 'Compliment or Roast',
    tagline: 'Spin for praise… or a little shade.',
    category: 'curious',
    kind: 'chill',
    minutes: 1,
    howTo: ['Press spin.', 'Hope for a compliment.'],
  },
  {
    id: 'mood-meter',
    name: 'Mood Meter',
    tagline: 'Slide your energy and chaos. Get a diagnosis.',
    category: 'curious',
    kind: 'chill',
    minutes: 1,
    howTo: ['Set your energy and chaos levels.', 'Read your (very unscientific) verdict.'],
  },
  {
    id: 'pixel-pet',
    name: 'Pixel Pet',
    tagline: 'Feed, pet, and nap a tiny creature.',
    category: 'curious',
    kind: 'chill',
    minutes: 2,
    howTo: ['Keep hunger low and mood high.', 'Let it nap when energy drops.'],
  },
];

/** Games rotated through as "Game of the day". */
export const DAILY_GAME_IDS = ['daily-word', 'twenty48', 'minesweeper', 'mini-sudoku', 'snake', 'brick-breaker', 'simon'];
