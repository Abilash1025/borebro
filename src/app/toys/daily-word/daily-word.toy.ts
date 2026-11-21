import { Component, HostListener, OnDestroy, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { isTypingTarget } from '../../shared/swipe.directive';
import { DAILY_WORDS } from './words';

const TOY_ID = 'daily-word';
const ROWS = 6;
const LEN = 5;
const STATS_KEY = 'bb-daily-word-stats';
const DAY_PREFIX = 'bb-daily-word:';

type Mark = 'hit' | 'near' | 'miss';
type Mode = 'daily' | 'practice';

interface Stats {
  played: number;
  wins: number;
  streak: number;
  lastWinDay: string | null;
}

interface DayState {
  guesses: string[];
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function score(guess: string, answer: string): Mark[] {
  const marks: Mark[] = Array(LEN).fill('miss');
  const remaining: Record<string, number> = {};
  for (let i = 0; i < LEN; i++) {
    if (guess[i] === answer[i]) {
      marks[i] = 'hit';
    } else {
      remaining[answer[i]] = (remaining[answer[i]] ?? 0) + 1;
    }
  }
  for (let i = 0; i < LEN; i++) {
    if (marks[i] === 'hit') continue;
    const letter = guess[i];
    if ((remaining[letter] ?? 0) > 0) {
      marks[i] = 'near';
      remaining[letter]--;
    }
  }
  return marks;
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch (error) {
    console.warn(`[BoreBro] Daily Word could not read "${key}".`, error);
    return fallback;
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`[BoreBro] Daily Word could not save "${key}".`, error);
  }
}

@Component({
  selector: 'app-daily-word-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="modes" role="tablist" aria-label="Mode">
          <button type="button" role="tab" class="bb-chip" [class.bb-chip--active]="mode === 'daily'" [attr.aria-selected]="mode === 'daily'" (click)="setMode('daily')">Today</button>
          <button type="button" role="tab" class="bb-chip" [class.bb-chip--active]="mode === 'practice'" [attr.aria-selected]="mode === 'practice'" (click)="setMode('practice')">Practice</button>
        </div>
        <div class="scores">
          <div class="toy-stat"><span>Streak</span><strong>{{ stats.streak }}</strong></div>
          <div class="toy-stat"><span>Wins</span><strong>{{ stats.wins }}/{{ stats.played }}</strong></div>
        </div>
      </div>

      <div class="board" [class.shake]="shaking" aria-label="Guesses">
        @for (row of rowIndexes; track row) {
          <div class="row">
            @for (col of colIndexes; track col) {
              <div
                class="tile"
                [class.filled]="!!letterAt(row, col)"
                [class.hit]="markAt(row, col) === 'hit'"
                [class.near]="markAt(row, col) === 'near'"
                [class.miss]="markAt(row, col) === 'miss'"
                [style.transition-delay]="col * 70 + 'ms'"
              >
                {{ letterAt(row, col) }}
              </div>
            }
          </div>
        }
      </div>

      <p class="toy-hint message" aria-live="polite">{{ message }}</p>

      @if (finished) {
        <div class="toy-actions actions">
          @if (mode === 'practice') {
            <button type="button" class="bb-btn" (click)="newPractice()">Next word</button>
          } @else {
            <button type="button" class="bb-btn" (click)="setMode('practice')">Play practice rounds</button>
          }
        </div>
      }

      <div class="keyboard" aria-label="Keyboard">
        @for (row of keyRows; track $index) {
          <div class="krow">
            @for (key of row; track key) {
              <button
                type="button"
                class="key"
                [class.wide]="key === 'ENTER' || key === 'DEL'"
                [class.hit]="keyMarks[key] === 'hit'"
                [class.near]="keyMarks[key] === 'near'"
                [class.miss]="keyMarks[key] === 'miss'"
                [attr.aria-label]="key === 'DEL' ? 'Delete' : key"
                (click)="press(key)"
              >
                {{ key === 'DEL' ? '⌫' : key }}
              </button>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 480px;
        margin-inline: auto;
      }
      .modes,
      .scores {
        display: flex;
        gap: 0.5rem 1.1rem;
        flex-wrap: wrap;
        align-items: center;
      }
      .board {
        display: grid;
        gap: 0.4rem;
        width: min(330px, 100%);
        margin-inline: auto;
      }
      .board.shake {
        animation: shake 360ms ease;
      }
      @keyframes shake {
        20%, 60% { transform: translateX(-6px); }
        40%, 80% { transform: translateX(6px); }
      }
      .row {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 0.4rem;
      }
      .tile {
        aspect-ratio: 1;
        display: grid;
        place-items: center;
        border: 1.5px solid var(--bb-line);
        border-radius: 10px;
        background: var(--bb-white);
        color: var(--bb-navy);
        font-weight: 700;
        font-size: clamp(1.2rem, 6vw, 1.75rem);
        text-transform: uppercase;
        transition: background 240ms var(--bb-ease), border-color 240ms var(--bb-ease), color 240ms var(--bb-ease);
      }
      .tile.filled {
        border-color: var(--bb-line-strong);
      }
      .tile.hit,
      .key.hit {
        background: var(--bb-navy);
        border-color: var(--bb-navy);
        color: var(--bb-white);
      }
      .tile.near,
      .key.near {
        background: var(--bb-navy-soft);
        border-color: var(--bb-ink-soft);
        color: var(--bb-navy);
      }
      .tile.miss,
      .key.miss {
        background: var(--bb-bg-deep);
        border-color: var(--bb-bg-deep);
        color: var(--bb-muted);
      }
      .message {
        min-height: 1.5em;
        text-align: center;
        color: var(--bb-navy);
        font-weight: 650;
      }
      .actions {
        justify-content: center;
      }
      .keyboard {
        display: grid;
        gap: 0.4rem;
        padding: 0.55rem;
        border-radius: 16px;
        border: 1px solid var(--bb-line);
        background: var(--bb-panel);
      }
      .krow {
        display: flex;
        justify-content: center;
        gap: 0.3rem;
      }
      .key {
        flex: 1 1 0;
        max-width: 44px;
        min-height: 52px;
        border: 1px solid var(--bb-line);
        border-radius: 8px;
        background: var(--bb-white);
        color: var(--bb-navy);
        font-weight: 700;
        font-size: 0.9rem;
        cursor: pointer;
        touch-action: manipulation;
      }
      .key.wide {
        flex: 1.6 1 0;
        max-width: 70px;
        font-size: 0.72rem;
      }
      .key:active {
        transform: scale(0.95);
      }
      @media (max-width: 420px) {
        .key {
          min-height: 46px;
          font-size: 0.8rem;
        }
      }
    `,
  ],
})
export class DailyWordToy implements OnDestroy {
  private readonly progress = inject(ProgressService);

  readonly rowIndexes = Array.from({ length: ROWS }, (_, i) => i);
  readonly colIndexes = Array.from({ length: LEN }, (_, i) => i);
  readonly keyRows = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DEL'],
  ];

  mode: Mode = 'daily';
  answer = '';
  guesses: string[] = [];
  marks: Mark[][] = [];
  current = '';
  message = '';
  finished = false;
  shaking = false;
  keyMarks: Record<string, Mark> = {};
  stats: Stats = readStorage<Stats>(STATS_KEY, { played: 0, wins: 0, streak: 0, lastWinDay: null });
  private shakeTimer?: ReturnType<typeof setTimeout>;
  private readonly today = dayKey(new Date());

  constructor() {
    this.setMode('daily');
  }

  ngOnDestroy(): void {
    if (this.shakeTimer) clearTimeout(this.shakeTimer);
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      this.press('ENTER');
    } else if (event.key === 'Backspace') {
      this.press('DEL');
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      this.press(event.key.toUpperCase());
    }
  }

  setMode(mode: Mode): void {
    this.mode = mode;
    if (mode === 'daily') {
      const dayNumber = Math.floor(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 86_400_000);
      this.answer = DAILY_WORDS[dayNumber % DAILY_WORDS.length];
      const saved = readStorage<DayState>(DAY_PREFIX + this.today, { guesses: [] });
      this.restore(saved.guesses);
    } else {
      this.newPractice();
    }
  }

  newPractice(): void {
    this.mode = 'practice';
    let next = this.answer;
    while (next === this.answer) {
      next = DAILY_WORDS[Math.floor(Math.random() * DAILY_WORDS.length)];
    }
    this.answer = next;
    this.restore([]);
    this.message = 'Practice round. Doesn’t affect your streak.';
  }

  letterAt(row: number, col: number): string {
    if (row < this.guesses.length) return this.guesses[row][col];
    if (row === this.guesses.length) return this.current[col] ?? '';
    return '';
  }

  markAt(row: number, col: number): Mark | null {
    return this.marks[row]?.[col] ?? null;
  }

  press(key: string): void {
    if (this.finished) return;
    if (key === 'ENTER') {
      this.submit();
    } else if (key === 'DEL') {
      this.current = this.current.slice(0, -1);
    } else if (this.current.length < LEN) {
      this.current += key;
      this.message = '';
    }
  }

  private submit(): void {
    if (this.current.length < LEN) {
      this.message = 'Not enough letters';
      this.shake();
      return;
    }
    this.applyGuess(this.current);
    this.current = '';
    if (this.mode === 'daily') {
      writeStorage(DAY_PREFIX + this.today, { guesses: this.guesses } satisfies DayState);
    }
    const won = this.guesses[this.guesses.length - 1] === this.answer;
    if (won || this.guesses.length === ROWS) {
      this.finish(won);
    }
  }

  private restore(guesses: string[]): void {
    this.guesses = [];
    this.marks = [];
    this.keyMarks = {};
    this.current = '';
    this.finished = false;
    this.message = '';
    guesses.forEach((guess) => this.applyGuess(guess));
    const won = this.guesses.includes(this.answer);
    if (won || this.guesses.length === ROWS) {
      this.finished = true;
      this.message = won ? 'Solved today’s word. Come back tomorrow!' : `Today’s word was ${this.answer}.`;
    }
  }

  private applyGuess(guess: string): void {
    const result = score(guess, this.answer);
    this.guesses = [...this.guesses, guess];
    this.marks = [...this.marks, result];
    const rank: Record<Mark, number> = { miss: 0, near: 1, hit: 2 };
    result.forEach((mark, i) => {
      const letter = guess[i];
      const existing = this.keyMarks[letter];
      if (!existing || rank[mark] > rank[existing]) {
        this.keyMarks = { ...this.keyMarks, [letter]: mark };
      }
    });
  }

  private finish(won: boolean): void {
    this.finished = true;
    const praise = ['Genius!', 'Brilliant!', 'Great!', 'Nice!', 'Solid.', 'Phew!'];
    this.message = won ? `${praise[this.guesses.length - 1]} Solved in ${this.guesses.length}.` : `The word was ${this.answer}.`;
    if (this.mode !== 'daily') return;

    const yesterday = dayKey(new Date(Date.now() - 86_400_000));
    const streak = won ? (this.stats.lastWinDay === yesterday ? this.stats.streak + 1 : 1) : 0;
    this.stats = {
      played: this.stats.played + 1,
      wins: this.stats.wins + (won ? 1 : 0),
      streak,
      lastWinDay: won ? this.today : this.stats.lastWinDay,
    };
    writeStorage(STATS_KEY, this.stats);
    if (won) this.progress.reportScore(TOY_ID, streak, 'high');
  }

  private shake(): void {
    this.shaking = true;
    if (this.shakeTimer) clearTimeout(this.shakeTimer);
    this.shakeTimer = setTimeout(() => (this.shaking = false), 380);
  }
}
