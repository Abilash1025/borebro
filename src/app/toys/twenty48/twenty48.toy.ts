import { Component, HostListener, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';
import { SwipeDirection, SwipeDirective, isTypingTarget, keyToDirection } from '../../shared/swipe.directive';

const SIZE = 4;
const TOY_ID = 'twenty48';

type Phase = 'playing' | 'won' | 'over';

@Component({
  selector: 'app-twenty48-toy',
  standalone: true,
  imports: [GameOverlayComponent, SwipeDirective],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Score</span><strong>{{ score.toLocaleString() }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best.toLocaleString() }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="undo()" [disabled]="!previous">Undo</button>
          <button type="button" class="bb-btn" (click)="newGame()">New game</button>
        </div>
      </div>

      <div class="board" (appSwipe)="move($event)" role="grid" aria-label="2048 board. Use arrow keys or swipe.">
        @for (value of cells; track $index) {
          <div class="cell" role="gridcell" [attr.data-v]="value > 2048 ? 'big' : value" [class.pop]="popped.has($index)">
            {{ value || '' }}
          </div>
        }

        @if (phase === 'won') {
          <app-game-overlay eyebrow="You made it" title="2048!" [detail]="'Score ' + score.toLocaleString()" [record]="newRecord">
            <button type="button" class="bb-btn" (click)="keepGoing()">Keep going</button>
            <button type="button" class="bb-btn bb-btn--ghost" (click)="newGame()">New game</button>
          </app-game-overlay>
        }
        @if (phase === 'over') {
          <app-game-overlay eyebrow="No moves left" title="Game over" [detail]="'Final score ' + score.toLocaleString()" [record]="newRecord">
            <button type="button" class="bb-btn" (click)="newGame()">Play again</button>
            @if (previous) {
              <button type="button" class="bb-btn bb-btn--ghost" (click)="undo()">Undo last move</button>
            }
          </app-game-overlay>
        }
      </div>
      <p class="toy-hint">Arrow keys or WASD on desktop. Swipe on the board on touch screens.</p>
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
        gap: 1.25rem;
      }
      .board {
        position: relative;
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: clamp(0.4rem, 1.6vw, 0.7rem);
        padding: clamp(0.4rem, 1.6vw, 0.7rem);
        border-radius: 20px;
        border: 1px solid var(--bb-line);
        background: var(--bb-bg-deep);
        box-shadow: var(--bb-shadow-soft);
        user-select: none;
      }
      .cell {
        aspect-ratio: 1;
        display: grid;
        place-items: center;
        border-radius: 12px;
        background: rgba(255, 252, 246, 0.55);
        color: var(--bb-navy);
        font-family: var(--bb-font-display);
        font-weight: 700;
        font-size: clamp(1.4rem, 7vw, 2.4rem);
        transition: background 120ms var(--bb-ease), color 120ms var(--bb-ease);
      }
      .cell.pop {
        animation: pop 180ms var(--bb-ease);
      }
      @keyframes pop {
        0% { transform: scale(0.82); }
        60% { transform: scale(1.08); }
        100% { transform: scale(1); }
      }
      .cell[data-v='2'] { background: var(--bb-white); }
      .cell[data-v='4'] { background: var(--bb-navy-soft); }
      .cell[data-v='8'] { background: #bccadd; }
      .cell[data-v='16'] { background: #93a7c2; }
      .cell[data-v='32'] { background: #6a82a4; color: var(--bb-white); }
      .cell[data-v='64'] { background: #46608a; color: var(--bb-white); }
      .cell[data-v='128'] { background: #2e4a72; color: var(--bb-white); font-size: clamp(1.2rem, 6vw, 2rem); }
      .cell[data-v='256'] { background: #213b61; color: var(--bb-white); font-size: clamp(1.2rem, 6vw, 2rem); }
      .cell[data-v='512'] { background: #182f51; color: var(--bb-white); font-size: clamp(1.2rem, 6vw, 2rem); }
      .cell[data-v='1024'],
      .cell[data-v='2048'],
      .cell[data-v='big'] {
        background: var(--bb-navy);
        color: var(--bb-white);
        font-size: clamp(1rem, 5vw, 1.7rem);
        box-shadow: inset 0 0 0 2px rgba(255, 252, 246, 0.18);
      }
    `,
  ],
})
export class Twenty48Toy {
  private readonly progress = inject(ProgressService);

  cells: number[] = [];
  score = 0;
  best = 0;
  phase: Phase = 'playing';
  newRecord = false;
  popped = new Set<number>();
  previous: { cells: number[]; score: number } | null = null;
  private continued = false;

  constructor() {
    this.best = this.progress.getBest(TOY_ID) ?? 0;
    this.newGame();
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event)) return;
    const direction = keyToDirection(event.key);
    if (!direction) return;
    event.preventDefault();
    this.move(direction);
  }

  newGame(): void {
    this.cells = Array(SIZE * SIZE).fill(0);
    this.score = 0;
    this.phase = 'playing';
    this.newRecord = false;
    this.continued = false;
    this.previous = null;
    this.popped = new Set();
    this.spawn();
    this.spawn();
  }

  keepGoing(): void {
    this.continued = true;
    this.phase = 'playing';
  }

  undo(): void {
    if (!this.previous) return;
    this.cells = this.previous.cells;
    this.score = this.previous.score;
    this.previous = null;
    this.phase = 'playing';
    this.popped = new Set();
  }

  move(direction: SwipeDirection): void {
    if (this.phase !== 'playing') return;
    const snapshot = { cells: [...this.cells], score: this.score };
    const next = [...this.cells];
    const merged = new Set<number>();
    let gained = 0;
    let moved = false;

    for (const line of this.lines(direction)) {
      const values = line.map((index) => next[index]).filter((value) => value !== 0);
      const result: number[] = [];
      for (let i = 0; i < values.length; i++) {
        if (values[i] === values[i + 1]) {
          const sum = values[i] * 2;
          result.push(sum);
          gained += sum;
          merged.add(line[result.length - 1]);
          i++;
        } else {
          result.push(values[i]);
        }
      }
      while (result.length < SIZE) result.push(0);
      line.forEach((index, i) => {
        if (next[index] !== result[i]) moved = true;
        next[index] = result[i];
      });
    }

    if (!moved) return;
    this.previous = snapshot;
    this.cells = next;
    this.score += gained;
    this.popped = merged;
    const spawned = this.spawn();
    if (spawned !== null) this.popped.add(spawned);

    if (this.progress.reportScore(TOY_ID, this.score, 'high')) {
      this.newRecord = true;
      this.best = this.score;
    }
    if (!this.continued && this.cells.includes(2048)) {
      this.phase = 'won';
    } else if (!this.canMove()) {
      this.phase = 'over';
    }
  }

  private spawn(): number | null {
    const empty = this.cells.map((value, index) => (value === 0 ? index : -1)).filter((index) => index >= 0);
    if (!empty.length) return null;
    const index = empty[Math.floor(Math.random() * empty.length)];
    this.cells[index] = Math.random() < 0.9 ? 2 : 4;
    return index;
  }

  /** Index lists ordered so position 0 is the edge tiles slide toward. */
  private lines(direction: SwipeDirection): number[][] {
    const lines: number[][] = [];
    for (let a = 0; a < SIZE; a++) {
      const line: number[] = [];
      for (let b = 0; b < SIZE; b++) {
        switch (direction) {
          case 'left':
            line.push(a * SIZE + b);
            break;
          case 'right':
            line.push(a * SIZE + (SIZE - 1 - b));
            break;
          case 'up':
            line.push(b * SIZE + a);
            break;
          case 'down':
            line.push((SIZE - 1 - b) * SIZE + a);
            break;
          default: {
            const unhandled: never = direction;
            throw new Error(`Unknown direction ${unhandled}`);
          }
        }
      }
      lines.push(line);
    }
    return lines;
  }

  private canMove(): boolean {
    if (this.cells.includes(0)) return true;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const value = this.cells[r * SIZE + c];
        if (c < SIZE - 1 && value === this.cells[r * SIZE + c + 1]) return true;
        if (r < SIZE - 1 && value === this.cells[(r + 1) * SIZE + c]) return true;
      }
    }
    return false;
  }
}
