import { Component, HostListener, OnDestroy, inject } from '@angular/core';
import { ProgressService, formatScore } from '../../core/progress.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';
import { isTypingTarget, keyToDirection } from '../../shared/swipe.directive';

const TOY_ID = 'mini-sudoku';
const N = 6;
const BOX_ROWS = 2;
const BOX_COLS = 3;

type Level = 'easy' | 'hard';

const TARGET_GIVENS: Record<Level, number> = { easy: 16, hard: 11 };

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function boxOf(index: number): number {
  const r = Math.floor(index / N);
  const c = index % N;
  return Math.floor(r / BOX_ROWS) * (N / BOX_COLS) + Math.floor(c / BOX_COLS);
}

function peers(index: number): number[] {
  const r = Math.floor(index / N);
  const c = index % N;
  const box = boxOf(index);
  const result: number[] = [];
  for (let i = 0; i < N * N; i++) {
    if (i === index) continue;
    if (Math.floor(i / N) === r || i % N === c || boxOf(i) === box) result.push(i);
  }
  return result;
}

const PEERS = Array.from({ length: N * N }, (_, i) => peers(i));

function countSolutions(grid: number[], limit = 2): number {
  const empty = grid.indexOf(0);
  if (empty < 0) return 1;
  let count = 0;
  for (let v = 1; v <= N && count < limit; v++) {
    if (PEERS[empty].some((p) => grid[p] === v)) continue;
    grid[empty] = v;
    count += countSolutions(grid, limit - count);
    grid[empty] = 0;
  }
  return count;
}

function makeSolution(): number[] {
  const base = Array.from({ length: N * N }, (_, i) => {
    const r = Math.floor(i / N);
    const c = i % N;
    return ((r * BOX_COLS + Math.floor(r / BOX_ROWS) + c) % N) + 1;
  });
  const digits = shuffle([1, 2, 3, 4, 5, 6]);
  const bands = shuffle([0, 1, 2]);
  const rows = bands.flatMap((band) => shuffle([0, 1]).map((offset) => band * BOX_ROWS + offset));
  const stacks = shuffle([0, 1]);
  const cols = stacks.flatMap((stack) => shuffle([0, 1, 2]).map((offset) => stack * BOX_COLS + offset));
  return Array.from({ length: N * N }, (_, i) => {
    const r = rows[Math.floor(i / N)];
    const c = cols[i % N];
    return digits[base[r * N + c] - 1];
  });
}

function makePuzzle(solution: number[], givens: number): number[] {
  const puzzle = [...solution];
  let filled = N * N;
  for (const index of shuffle(Array.from({ length: N * N }, (_, i) => i))) {
    if (filled <= givens) break;
    const saved = puzzle[index];
    puzzle[index] = 0;
    if (countSolutions([...puzzle]) !== 1) {
      puzzle[index] = saved;
    } else {
      filled--;
    }
  }
  return puzzle;
}

@Component({
  selector: 'app-mini-sudoku-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Time</span><strong>{{ timeLabel }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ bestLabel }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-chip" [class.bb-chip--active]="level === 'easy'" (click)="newGame('easy')">Easy</button>
          <button type="button" class="bb-chip" [class.bb-chip--active]="level === 'hard'" (click)="newGame('hard')">Hard</button>
        </div>
      </div>

      <div class="board" role="grid" aria-label="Mini sudoku board">
        @for (value of grid; track $index) {
          <button
            type="button"
            role="gridcell"
            class="cell"
            [class.given]="givens[$index]"
            [class.selected]="selected === $index"
            [class.related]="isRelated($index)"
            [class.same]="sameValue($index)"
            [class.conflict]="conflicts.has($index)"
            [class.edge-r]="$index % 6 === 2"
            [class.edge-b]="rowOf($index) === 1 || rowOf($index) === 3"
            [attr.aria-label]="'Row ' + (rowOf($index) + 1) + ', column ' + (($index % 6) + 1) + (value ? ', ' + value : ', empty')"
            (click)="select($index)"
          >
            {{ value || '' }}
          </button>
        }

        @if (solved) {
          <app-game-overlay eyebrow="Solved" title="Nicely done" [detail]="'Finished in ' + timeLabel" [record]="newRecord">
            <button type="button" class="bb-btn" (click)="newGame(level)">Next puzzle</button>
          </app-game-overlay>
        }
      </div>

      <div class="pad">
        @for (n of digits; track n) {
          <button type="button" class="bb-btn bb-btn--ghost num" [disabled]="digitDone(n)" (click)="enter(n)">{{ n }}</button>
        }
        <button type="button" class="bb-btn bb-btn--ghost num erase" aria-label="Erase" (click)="enter(0)">⌫</button>
      </div>
      <p class="toy-hint">Type 1–6 or use the pad. Arrow keys move the selection. Clashes highlight softly.</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 460px;
        margin-inline: auto;
      }
      .scores {
        display: flex;
        gap: 1.25rem;
      }
      .board {
        position: relative;
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        border: 1px solid var(--bb-line-strong);
        border-radius: 16px;
        overflow: hidden;
        background: var(--bb-white);
        box-shadow: var(--bb-shadow-soft);
      }
      .cell {
        aspect-ratio: 1;
        border: 0;
        border-right: 1px solid var(--bb-line);
        border-bottom: 1px solid var(--bb-line);
        background: var(--bb-white);
        color: var(--bb-ink-soft);
        font-size: clamp(1.25rem, 6vw, 1.8rem);
        font-weight: 600;
        cursor: pointer;
        touch-action: manipulation;
      }
      .cell.edge-r {
        border-right: 2px solid var(--bb-navy);
      }
      .cell.edge-b {
        border-bottom: 2px solid var(--bb-navy);
      }
      .cell.given {
        color: var(--bb-navy);
        font-weight: 700;
      }
      .cell.related {
        background: var(--bb-panel);
      }
      .cell.same {
        background: var(--bb-navy-soft);
      }
      .cell.selected {
        background: var(--bb-navy);
        color: var(--bb-white);
      }
      .cell.conflict {
        color: #8a2e2e;
        background: #f3e8e8;
      }
      .cell.conflict.selected {
        color: var(--bb-white);
        background: var(--bb-ink-soft);
      }
      .pad {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 0.4rem;
      }
      .num {
        padding: 0;
        height: 52px;
        min-height: 48px;
        border-radius: 14px;
        border-color: var(--bb-line-strong);
        font-size: 1.2rem;
        touch-action: manipulation;
      }
      @media (max-width: 420px) {
        .pad {
          gap: 0.3rem;
        }
        .num {
          height: 46px;
          font-size: 1.05rem;
        }
      }
    `,
  ],
})
export class MiniSudokuToy implements OnDestroy {
  private readonly progress = inject(ProgressService);

  readonly digits = [1, 2, 3, 4, 5, 6];
  level: Level = 'easy';
  solution: number[] = [];
  grid: number[] = [];
  givens: boolean[] = [];
  selected: number | null = null;
  conflicts = new Set<number>();
  seconds = 0;
  solved = false;
  newRecord = false;
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    this.newGame('easy');
  }

  get timeLabel(): string {
    return formatScore(this.seconds, 's');
  }

  get bestLabel(): string {
    const best = this.progress.getBest(TOY_ID);
    return best === null ? '—' : formatScore(best, 's');
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event) || this.solved) return;
    if (/^[1-6]$/.test(event.key)) {
      this.enter(Number(event.key));
      return;
    }
    if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
      this.enter(0);
      return;
    }
    const direction = keyToDirection(event.key);
    if (!direction || !event.key.startsWith('Arrow')) return;
    event.preventDefault();
    const current = this.selected ?? 0;
    const r = Math.floor(current / N);
    const c = current % N;
    switch (direction) {
      case 'up':
        this.selected = ((r + N - 1) % N) * N + c;
        break;
      case 'down':
        this.selected = ((r + 1) % N) * N + c;
        break;
      case 'left':
        this.selected = r * N + ((c + N - 1) % N);
        break;
      case 'right':
        this.selected = r * N + ((c + 1) % N);
        break;
      default: {
        const unhandled: never = direction;
        throw new Error(`Unknown direction ${unhandled}`);
      }
    }
  }

  newGame(level: Level): void {
    this.level = level;
    this.solution = makeSolution();
    this.grid = makePuzzle(this.solution, TARGET_GIVENS[level]);
    this.givens = this.grid.map((value) => value !== 0);
    this.selected = this.grid.indexOf(0);
    this.conflicts = new Set();
    this.solved = false;
    this.newRecord = false;
    this.seconds = 0;
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => this.seconds++, 1000);
  }

  rowOf(index: number): number {
    return Math.floor(index / N);
  }

  select(index: number): void {
    this.selected = index;
  }

  isRelated(index: number): boolean {
    return this.selected !== null && this.selected !== index && PEERS[this.selected].includes(index);
  }

  sameValue(index: number): boolean {
    if (this.selected === null || this.selected === index) return false;
    const value = this.grid[this.selected];
    return value !== 0 && this.grid[index] === value;
  }

  digitDone(n: number): boolean {
    return this.grid.filter((value) => value === n).length >= N && !this.grid.some((_, i) => this.conflicts.has(i));
  }

  enter(value: number): void {
    if (this.selected === null || this.givens[this.selected] || this.solved) return;
    this.grid = this.grid.map((current, i) => (i === this.selected ? value : current));
    this.updateConflicts();
    if (!this.grid.includes(0) && this.conflicts.size === 0) this.finish();
  }

  private updateConflicts(): void {
    const next = new Set<number>();
    this.grid.forEach((value, i) => {
      if (value && PEERS[i].some((p) => this.grid[p] === value)) next.add(i);
    });
    this.conflicts = next;
  }

  private finish(): void {
    this.solved = true;
    if (this.timer) clearInterval(this.timer);
    this.newRecord = this.progress.reportScore(TOY_ID, Math.max(1, this.seconds), 'low');
  }
}
