import { Component, OnDestroy, inject } from '@angular/core';
import { ProgressService, formatScore } from '../../core/progress.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'minesweeper';
const LONG_PRESS_MS = 420;

type Level = 'easy' | 'medium' | 'hard';
type Phase = 'ready' | 'playing' | 'won' | 'lost' | 'review';

interface Cell {
  index: number;
  mine: boolean;
  open: boolean;
  flag: boolean;
  count: number;
  boom?: boolean;
}

const LEVELS: Record<Level, { cols: number; rows: number; mines: number; label: string }> = {
  easy: { cols: 9, rows: 9, mines: 10, label: 'Easy' },
  medium: { cols: 12, rows: 12, mines: 22, label: 'Medium' },
  hard: { cols: 16, rows: 16, mines: 40, label: 'Hard' },
};

@Component({
  selector: 'app-minesweeper-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Mines left</span><strong>{{ minesLeft }}</strong></div>
          <div class="toy-stat"><span>Time</span><strong>{{ seconds }}s</strong></div>
          <div class="toy-stat"><span>Best ({{ config.label }})</span><strong>{{ bestLabel }}</strong></div>
        </div>
        <div class="toy-actions">
          @for (option of levels; track option) {
            <button type="button" class="bb-chip" [class.bb-chip--active]="level === option" (click)="setLevel(option)">
              {{ levelConfig(option).label }}
            </button>
          }
        </div>
      </div>

      <div class="toy-actions bar">
        <button
          type="button"
          class="bb-btn"
          [class.bb-btn--ghost]="!flagMode"
          [attr.aria-pressed]="flagMode"
          (click)="flagMode = !flagMode"
        >
          ⚑ Flag mode {{ flagMode ? 'on' : 'off' }}
        </button>
        <button type="button" class="bb-btn" [class.bb-btn--ghost]="phase !== 'review'" (click)="newGame()">New board</button>
      </div>

      <div class="scroller">
        <div
          class="board"
          [style.grid-template-columns]="'repeat(' + config.cols + ', var(--cell))'"
          [style.--cols]="config.cols"
          (contextmenu)="$event.preventDefault()"
        >
          @for (cell of cells; track cell.index) {
            <button
              type="button"
              class="cell"
              [class.open]="cell.open"
              [class.flag]="cell.flag"
              [class.mine]="cell.open && cell.mine"
              [class.boom]="cell.boom"
              [attr.data-n]="cell.open && !cell.mine ? cell.count : null"
              [attr.aria-label]="ariaLabel(cell)"
              (click)="onClick(cell)"
              (contextmenu)="onFlag($event, cell)"
              (pointerdown)="onPressStart($event, cell)"
              (pointerup)="onPressEnd()"
              (pointerleave)="onPressEnd()"
              (pointercancel)="onPressEnd()"
            >
              @if (cell.flag && !cell.open) {
                ⚑
              } @else if (cell.open && cell.mine) {
                ●
              } @else if (cell.open && cell.count > 0) {
                {{ cell.count }}
              }
            </button>
          }

          @if (phase === 'won') {
            <app-game-overlay eyebrow="Field cleared" title="You win!" [detail]="'Cleared ' + config.label + ' in ' + seconds + 's'" [record]="newRecord">
              <button type="button" class="bb-btn" (click)="newGame()">Play again</button>
            </app-game-overlay>
          }
          @if (phase === 'lost') {
            <app-game-overlay eyebrow="Boom" title="You hit a mine" detail="Every sweeper does. Try another board.">
              <button type="button" class="bb-btn" (click)="newGame()">Try again</button>
              <button type="button" class="bb-btn bb-btn--ghost" (click)="dismissLoss()">See board</button>
            </app-game-overlay>
          }
        </div>
      </div>
      <p class="toy-hint">Right-click or long-press to flag. Tap a number whose flags are all placed to clear its neighbours.</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 640px;
        margin-inline: auto;
      }
      .scores {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem 1.25rem;
      }
      .scroller {
        overflow-x: auto;
        padding-bottom: 0.25rem;
      }
      .board {
        --cell: clamp(26px, calc((min(100vw - 2.5rem, 600px) - 3rem) / var(--cols)), 44px);
        position: relative;
        display: grid;
        gap: 3px;
        width: max-content;
        margin-inline: auto;
        padding: 6px;
        border-radius: 16px;
        border: 1px solid var(--bb-line);
        background: var(--bb-bg-deep);
        box-shadow: var(--bb-shadow-soft);
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
      }
      .cell {
        width: var(--cell);
        height: var(--cell);
        padding: 0;
        border: 0;
        border-radius: 6px;
        background: var(--bb-white);
        box-shadow: inset 0 -2px 0 rgba(11, 31, 58, 0.1);
        color: var(--bb-navy);
        font-weight: 700;
        font-size: calc(var(--cell) * 0.46);
        cursor: pointer;
        touch-action: manipulation;
      }
      .cell:hover:not(.open) {
        background: var(--bb-navy-soft);
      }
      .cell.open {
        background: transparent;
        box-shadow: none;
        cursor: default;
      }
      .cell.flag {
        color: var(--bb-navy);
        background: var(--bb-navy-soft);
      }
      .cell.mine {
        color: var(--bb-navy);
      }
      .cell.boom {
        background: var(--bb-navy);
        color: var(--bb-white);
      }
      .cell[data-n='1'] { color: #3d5f8f; }
      .cell[data-n='2'] { color: var(--bb-success); }
      .cell[data-n='3'] { color: #8a2e2e; }
      .cell[data-n='4'] { color: var(--bb-navy); }
      .cell[data-n='5'],
      .cell[data-n='6'],
      .cell[data-n='7'],
      .cell[data-n='8'] { color: var(--bb-ink-soft); }
    `,
  ],
})
export class MinesweeperToy implements OnDestroy {
  private readonly progress = inject(ProgressService);

  readonly levels: Level[] = ['easy', 'medium', 'hard'];
  level: Level = 'easy';
  cells: Cell[] = [];
  phase: Phase = 'ready';
  seconds = 0;
  flagMode = false;
  newRecord = false;
  private timer?: ReturnType<typeof setInterval>;
  private pressTimer?: ReturnType<typeof setTimeout>;
  private suppressClick = false;

  constructor() {
    this.newGame();
  }

  get config() {
    return LEVELS[this.level];
  }

  levelConfig(level: Level) {
    return LEVELS[level];
  }

  get minesLeft(): number {
    return this.config.mines - this.cells.filter((cell) => cell.flag).length;
  }

  get bestLabel(): string {
    const best = this.progress.getBest(`${TOY_ID}:${this.level}`);
    return best === null ? '—' : formatScore(best, 's');
  }

  ngOnDestroy(): void {
    this.stopTimer();
    if (this.pressTimer) clearTimeout(this.pressTimer);
  }

  setLevel(level: Level): void {
    this.level = level;
    this.newGame();
  }

  newGame(): void {
    this.stopTimer();
    const total = this.config.cols * this.config.rows;
    this.cells = Array.from({ length: total }, (_, index) => ({ index, mine: false, open: false, flag: false, count: 0 }));
    this.phase = 'ready';
    this.seconds = 0;
    this.newRecord = false;
  }

  dismissLoss(): void {
    this.phase = 'review';
  }

  ariaLabel(cell: Cell): string {
    const row = Math.floor(cell.index / this.config.cols) + 1;
    const col = (cell.index % this.config.cols) + 1;
    if (cell.flag) return `Row ${row}, column ${col}, flagged`;
    if (!cell.open) return `Row ${row}, column ${col}, hidden`;
    if (cell.mine) return `Row ${row}, column ${col}, mine`;
    return `Row ${row}, column ${col}, ${cell.count} neighbouring mines`;
  }

  onPressStart(event: PointerEvent, cell: Cell): void {
    if (event.pointerType === 'mouse') return;
    if (this.pressTimer) clearTimeout(this.pressTimer);
    this.pressTimer = setTimeout(() => {
      this.toggleFlag(cell);
      this.suppressClick = true;
      navigator.vibrate?.(20);
    }, LONG_PRESS_MS);
  }

  onPressEnd(): void {
    if (this.pressTimer) clearTimeout(this.pressTimer);
    this.pressTimer = undefined;
  }

  onFlag(event: MouseEvent, cell: Cell): void {
    event.preventDefault();
    if (this.suppressClick) return;
    this.toggleFlag(cell);
  }

  onClick(cell: Cell): void {
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    if (this.isFinished()) return;
    if (this.flagMode && !cell.open) {
      this.toggleFlag(cell);
      return;
    }
    if (cell.open) {
      this.chord(cell);
      return;
    }
    this.reveal(cell);
  }

  private isFinished(): boolean {
    return this.phase === 'won' || this.phase === 'lost' || this.phase === 'review';
  }

  private toggleFlag(cell: Cell): void {
    if (cell.open || this.isFinished()) return;
    cell.flag = !cell.flag;
  }

  private reveal(cell: Cell): void {
    if (cell.flag || cell.open) return;
    if (this.phase === 'ready') {
      this.layMines(cell.index);
      this.phase = 'playing';
      this.timer = setInterval(() => this.seconds++, 1000);
    }
    if (cell.mine) {
      cell.open = true;
      cell.boom = true;
      this.lose();
      return;
    }
    this.flood(cell);
    this.checkWin();
  }

  private flood(start: Cell): void {
    const stack = [start];
    while (stack.length) {
      const cell = stack.pop()!;
      if (cell.open || cell.flag) continue;
      cell.open = true;
      if (cell.count === 0) {
        for (const neighbour of this.neighbours(cell.index)) {
          if (!neighbour.open && !neighbour.mine) stack.push(neighbour);
        }
      }
    }
  }

  private chord(cell: Cell): void {
    if (cell.count === 0) return;
    const around = this.neighbours(cell.index);
    const flags = around.filter((n) => n.flag).length;
    if (flags !== cell.count) return;
    for (const neighbour of around) {
      if (neighbour.open || neighbour.flag) continue;
      if (neighbour.mine) {
        neighbour.open = true;
        neighbour.boom = true;
        this.lose();
        return;
      }
      this.flood(neighbour);
    }
    this.checkWin();
  }

  private layMines(safeIndex: number): void {
    const safe = new Set([safeIndex, ...this.neighbours(safeIndex).map((n) => n.index)]);
    const candidates = this.cells.filter((cell) => !safe.has(cell.index));
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    candidates.slice(0, this.config.mines).forEach((cell) => (cell.mine = true));
    for (const cell of this.cells) {
      cell.count = this.neighbours(cell.index).filter((n) => n.mine).length;
    }
  }

  private neighbours(index: number): Cell[] {
    const { cols, rows } = this.config;
    const r = Math.floor(index / cols);
    const c = index % cols;
    const result: Cell[] = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) result.push(this.cells[nr * cols + nc]);
      }
    }
    return result;
  }

  private checkWin(): void {
    const cleared = this.cells.every((cell) => cell.mine || cell.open);
    if (!cleared) return;
    this.stopTimer();
    this.phase = 'won';
    this.cells.forEach((cell) => {
      if (cell.mine) cell.flag = true;
    });
    const wins = (this.progress.getBest(TOY_ID) ?? 0) + 1;
    this.progress.reportScore(TOY_ID, wins, 'high');
    this.newRecord = this.progress.reportScore(`${TOY_ID}:${this.level}`, Math.max(1, this.seconds), 'low');
  }

  private lose(): void {
    this.stopTimer();
    this.phase = 'lost';
    this.cells.forEach((cell) => {
      if (cell.mine) cell.open = true;
    });
  }

  private stopTimer(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }
}
