import { Component, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'word-groups';

interface GroupDef {
  title: string;
  tier: 0 | 1 | 2 | 3;
  words: [string, string, string, string];
}

type PuzzleDef = [GroupDef, GroupDef, GroupDef, GroupDef];

const PUZZLES: PuzzleDef[] = [
  [
    { title: 'Citrus fruits', tier: 0, words: ['LEMON', 'LIME', 'ORANGE', 'GRAPEFRUIT'] },
    { title: 'Keyboard keys', tier: 1, words: ['SHIFT', 'ENTER', 'SPACE', 'ESCAPE'] },
    { title: 'Coffee drinks', tier: 2, words: ['LATTE', 'MOCHA', 'CORTADO', 'ESPRESSO'] },
    { title: 'Things with crowns', tier: 3, words: ['TOOTH', 'TREE', 'MONARCH', 'HAT'] },
  ],
  [
    { title: 'Shades of blue', tier: 0, words: ['NAVY', 'COBALT', 'CYAN', 'INDIGO'] },
    { title: 'Desk supplies', tier: 1, words: ['STAPLER', 'RULER', 'TAPE', 'CLIP'] },
    { title: 'Things that bounce', tier: 2, words: ['BALL', 'CHECK', 'ECHO', 'IDEA'] },
    { title: '___ Berry', tier: 3, words: ['STRAW', 'BLACK', 'ELDER', 'GOOSE'] },
  ],
  [
    { title: 'Planets', tier: 0, words: ['MARS', 'VENUS', 'SATURN', 'MERCURY'] },
    { title: 'Pasta shapes', tier: 1, words: ['PENNE', 'FUSILLI', 'RIGATONI', 'ORZO'] },
    { title: 'Parts of a clock', tier: 2, words: ['FACE', 'HAND', 'SPRING', 'CHIME'] },
    { title: 'Silent first letter', tier: 3, words: ['KNIGHT', 'GNOME', 'PSALM', 'WRIST'] },
  ],
  [
    { title: 'Web browsers', tier: 0, words: ['CHROME', 'SAFARI', 'FIREFOX', 'EDGE'] },
    { title: 'Card suits', tier: 1, words: ['HEART', 'CLUB', 'SPADE', 'DIAMOND'] },
    { title: 'Units of time', tier: 2, words: ['SECOND', 'MINUTE', 'ERA', 'EPOCH'] },
    { title: 'Double meaning: Code & Nature', tier: 3, words: ['BRANCH', 'ROOT', 'TREE', 'BUG'] },
  ],
  [
    { title: 'Weather phenomena', tier: 0, words: ['SLEET', 'HAIL', 'DRIZZLE', 'FROST'] },
    { title: 'Music tempos', tier: 1, words: ['PRESTO', 'ADAGIO', 'ALLEGRO', 'LENTO'] },
    { title: 'Things with strings', tier: 2, words: ['VIOLIN', 'PUPPET', 'APRON', 'KITE'] },
    { title: '___ Cake', tier: 3, words: ['PAN', 'CUP', 'CHEESE', 'SHORT'] },
  ],
  [
    { title: 'Gemstones', tier: 0, words: ['RUBY', 'OPAL', 'JADE', 'TOPAZ'] },
    { title: 'Font styles', tier: 1, words: ['SERIF', 'MONO', 'ITALIC', 'BOLD'] },
    { title: 'Things you can break', tier: 2, words: ['RECORD', 'SILENCE', 'HABIT', 'NEWS'] },
    { title: 'Poker terms', tier: 3, words: ['FOLD', 'BLUFF', 'RIVER', 'FLUSH'] },
  ],
  [
    { title: 'Tools in a shed', tier: 0, words: ['HAMMER', 'WRENCH', 'PLIERS', 'CHISEL'] },
    { title: 'Cloud types', tier: 1, words: ['CIRRUS', 'CUMULUS', 'STRATUS', 'NIMBUS'] },
    { title: 'Words after "Paper"', tier: 2, words: ['WEIGHT', 'TRAIL', 'BACK', 'WORK'] },
    { title: 'Starts with a Greek letter', tier: 3, words: ['ALPHABET', 'BETTER', 'GAMBLE', 'DELIGHT'] },
  ],
  [
    { title: 'Baked goods', tier: 0, words: ['BAGEL', 'MUFFIN', 'SCONE', 'BRIOCHE'] },
    { title: 'Olympic events', tier: 1, words: ['FENCING', 'ROWING', 'JUDO', 'ARCHERY'] },
    { title: 'Things with keys', tier: 2, words: ['PIANO', 'MAP', 'CIPHER', 'LOCK'] },
    { title: 'Famous rivers', tier: 3, words: ['NILE', 'THAMES', 'SEINE', 'DANUBE'] },
  ],
];

@Component({
  selector: 'app-word-groups-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Puzzle</span><strong>#{{ puzzleIdx + 1 }}/{{ puzzles.length }}</strong></div>
          <div class="toy-stat"><span>Mistakes left</span><strong>{{ mistakesLeft }}</strong></div>
          <div class="toy-stat"><span>Wins</span><strong>{{ wins }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="nextPuzzle()">Next set</button>
        </div>
      </div>

      <div class="stage-wrap">
        @for (group of solved; track group.title) {
          <div class="solved-band" [attr.data-tier]="group.tier">
            <strong>{{ group.title }}</strong>
            <span>{{ group.words.join(' · ') }}</span>
          </div>
        }

        @if (pool.length) {
          <div class="grid" role="group" aria-label="Word tiles">
            @for (word of pool; track word) {
              <button
                type="button"
                class="tile"
                [class.selected]="selected.includes(word)"
                [disabled]="ended"
                (click)="toggle(word)"
                [attr.aria-pressed]="selected.includes(word)"
              >
                {{ word }}
              </button>
            }
          </div>
        }

        @if (ended) {
          <app-game-overlay
            [eyebrow]="won ? 'All 4 groups found' : 'Out of guesses'"
            [title]="won ? 'Solved!' : 'Good try'"
            [detail]="won ? 'Cleared with ' + mistakesLeft + ' mistakes left.' : 'Review the groups or jump to the next set.'"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="nextPuzzle()">Next puzzle</button>
          </app-game-overlay>
        }
      </div>

      <div class="toy-actions" style="justify-content: center">
        <button type="button" class="bb-btn bb-btn--ghost" (click)="shufflePool()" [disabled]="!pool.length || ended">Shuffle</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="selected = []" [disabled]="!selected.length || ended">Deselect</button>
        <button type="button" class="bb-btn" (click)="submit()" [disabled]="selected.length !== 4 || ended">Submit (4)</button>
      </div>
      <p class="toy-hint" aria-live="polite">{{ message }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 520px;
        margin-inline: auto;
      }
      .scores {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
      }
      .stage-wrap {
        position: relative;
        display: grid;
        gap: 0.5rem;
      }
      .solved-band {
        display: grid;
        gap: 0.15rem;
        padding: 0.75rem 1rem;
        border-radius: 14px;
        text-align: center;
        color: var(--bb-navy);
        animation: bb-pop-in 240ms var(--bb-ease) both;
      }
      .solved-band strong {
        font-size: 0.84rem;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
      .solved-band span {
        font-size: 0.86rem;
        font-weight: 600;
      }
      .solved-band[data-tier='0'] { background: #fef08a; }
      .solved-band[data-tier='1'] { background: #bbf7d0; }
      .solved-band[data-tier='2'] { background: #bfdbfe; }
      .solved-band[data-tier='3'] { background: #ddd6fe; }
      .grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.45rem;
      }
      .tile {
        min-height: 62px;
        padding: 0.4rem 0.25rem;
        border-radius: 12px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        color: var(--bb-navy);
        font-size: clamp(0.68rem, 2.2vw, 0.84rem);
        font-weight: 750;
        letter-spacing: 0.02em;
        cursor: pointer;
        box-shadow: var(--bb-shadow-soft);
        transition: background 120ms var(--bb-ease), color 120ms var(--bb-ease), transform 100ms var(--bb-ease);
        word-break: break-word;
      }
      .tile:hover:not(:disabled) {
        background: var(--bb-navy-soft);
      }
      .tile.selected {
        background: var(--bb-navy);
        color: var(--bb-white);
        border-color: var(--bb-navy);
        transform: translateY(-2px);
      }
      .tile:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
    `,
  ],
})
export class WordGroupsToy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  readonly puzzles = PUZZLES;
  puzzleIdx = Math.floor(Math.random() * PUZZLES.length);
  pool: string[] = [];
  selected: string[] = [];
  solved: GroupDef[] = [];
  mistakesLeft = 4;
  wins = 0;
  won = false;
  ended = false;
  newRecord = false;
  message = 'Group 16 words into four sets of four.';

  constructor() {
    this.setupPuzzle();
  }

  toggle(word: string): void {
    if (this.ended) return;
    if (this.selected.includes(word)) {
      this.selected = this.selected.filter((w) => w !== word);
      this.sound.click();
      return;
    }
    if (this.selected.length >= 4) return;
    this.selected = [...this.selected, word];
    this.sound.click();
  }

  shufflePool(): void {
    const arr = [...this.pool];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j]!, arr[i]!];
    }
    this.pool = arr;
  }

  submit(): void {
    if (this.selected.length !== 4 || this.ended) return;
    const def = this.puzzles[this.puzzleIdx]!;
    const picked = new Set(this.selected);
    const exact = def.find((g) => g.words.every((w) => picked.has(w)));
    if (exact) {
      this.solved = [...this.solved, exact];
      this.pool = this.pool.filter((w) => !picked.has(w));
      this.selected = [];
      this.sound.good();
      this.message = `Found “${exact.title}”!`;
      if (this.solved.length === 4) {
        this.won = true;
        this.ended = true;
        this.wins += 1;
        this.newRecord = this.progress.reportScore(TOY_ID, this.wins, 'high');
        this.sound.chime();
      }
      return;
    }

    const oneAway = def.some((g) => g.words.filter((w) => picked.has(w)).length === 3);
    this.mistakesLeft -= 1;
    this.sound.bad();
    if (this.mistakesLeft <= 0) {
      this.ended = true;
      this.won = false;
      this.solved = [...def];
      this.pool = [];
      this.selected = [];
      this.message = 'Out of mistakes — here are all four groups.';
      return;
    }
    this.message = oneAway ? `One away! (${this.mistakesLeft} left)` : `Not a group. (${this.mistakesLeft} left)`;
  }

  nextPuzzle(): void {
    this.puzzleIdx = (this.puzzleIdx + 1) % this.puzzles.length;
    this.setupPuzzle();
  }

  private setupPuzzle(): void {
    const def = this.puzzles[this.puzzleIdx]!;
    this.pool = def.flatMap((g) => g.words);
    this.shufflePool();
    this.selected = [];
    this.solved = [];
    this.mistakesLeft = 4;
    this.won = false;
    this.ended = false;
    this.newRecord = false;
    this.message = 'Pick 4 related words and tap Submit.';
  }
}
