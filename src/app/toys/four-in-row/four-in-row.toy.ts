import { Component, HostListener, OnDestroy, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';
import { isTypingTarget } from '../../shared/swipe.directive';

const TOY_ID = 'four-in-row';
const ROWS = 6;
const COLS = 7;

type Cell = 0 | 1 | 2; // 1 = player (navy), 2 = bot (amber)
type Level = 'easy' | 'normal' | 'hard';

@Component({
  selector: 'app-four-in-row-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Wins</span><strong>{{ wins }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
          <div class="toy-stat"><span>Turn</span><strong>{{ thinking ? 'Bot…' : result ? 'Done' : 'Yours' }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-chip" [class.bb-chip--active]="level === 'easy'" (click)="setLevel('easy')">Easy</button>
          <button type="button" class="bb-chip" [class.bb-chip--active]="level === 'normal'" (click)="setLevel('normal')">Normal</button>
          <button type="button" class="bb-chip" [class.bb-chip--active]="level === 'hard'" (click)="setLevel('hard')">Hard</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="reset()">New game</button>
        </div>
      </div>

      <div class="board-wrap">
        <div class="board" role="grid" aria-label="Four in a Row board">
          @for (row of board; track $index; let r = $index) {
            @for (cell of row; track $index; let c = $index) {
              <button
                type="button"
                class="slot"
                role="gridcell"
                [class.p1]="cell === 1"
                [class.p2]="cell === 2"
                [class.win]="isWinCell(r, c)"
                [disabled]="!!result || thinking || board[0]![c] !== 0"
                (click)="drop(c)"
                [attr.aria-label]="'Drop disc in column ' + (c + 1)"
              ></button>
            }
          }
        </div>

        @if (result) {
          <app-game-overlay
            [eyebrow]="result === 'draw' ? 'Stalemate' : result === 'win' ? 'Victory' : 'Outsmarted'"
            [title]="result === 'win' ? 'Four in a row!' : result === 'lose' ? 'Bot wins' : 'Draw'"
            [detail]="result === 'win' ? 'Nice vertical or diagonal setup.' : 'Try another angle.'"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="reset()">Play again</button>
          </app-game-overlay>
        }
      </div>
      <p class="toy-hint">Tap any column (or keys 1–7) to drop a navy disc.</p>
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
        flex-wrap: wrap;
        gap: 1rem;
      }
      .board-wrap {
        position: relative;
        border-radius: 22px;
      }
      .board {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 0.45rem;
        padding: 0.75rem;
        border-radius: 22px;
        background: var(--bb-navy);
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow-soft);
      }
      .slot {
        aspect-ratio: 1;
        border-radius: 50%;
        border: 0;
        background: var(--bb-soft);
        cursor: pointer;
        transition: background 140ms var(--bb-ease), transform 120ms var(--bb-ease), box-shadow 140ms var(--bb-ease);
        touch-action: manipulation;
        box-shadow: inset 0 2px 4px rgba(11, 31, 58, 0.22);
      }
      .slot:hover:not(:disabled) {
        background: #dce6f5;
      }
      .slot.p1 {
        background: #ffffff;
        box-shadow: inset 0 0 0 4px #2563eb;
      }
      .slot.p2 {
        background: #f59e0b;
        box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.16);
      }
      .slot.win {
        box-shadow: 0 0 0 3px #ffffff, 0 0 0 6px #22c55e;
      }
      .slot:disabled {
        cursor: default;
      }
    `,
  ],
})
export class FourInRowToy implements OnDestroy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  board: Cell[][] = [];
  level: Level = 'normal';
  wins = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  result: 'win' | 'lose' | 'draw' | null = null;
  newRecord = false;
  thinking = false;
  private winLine: Array<[number, number]> = [];
  private botTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.reset();
  }

  ngOnDestroy(): void {
    if (this.botTimer) clearTimeout(this.botTimer);
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    const col = Number(event.key) - 1;
    if (col >= 0 && col < COLS) {
      event.preventDefault();
      this.drop(col);
    }
  }

  setLevel(level: Level): void {
    this.level = level;
    this.reset();
  }

  isWinCell(r: number, c: number): boolean {
    return this.winLine.some(([wr, wc]) => wr === r && wc === c);
  }

  drop(col: number): void {
    if (this.result || this.thinking) return;
    const row = this.place(this.board, col, 1);
    if (row < 0) return;
    this.sound.pop(480);
    const line = this.findWin(this.board, 1);
    if (line) {
      this.winLine = line;
      this.result = 'win';
      this.wins += 1;
      this.newRecord = this.progress.reportScore(TOY_ID, this.wins, 'high');
      if (this.newRecord) this.best = this.wins;
      this.sound.chime();
      return;
    }
    if (this.isDraw(this.board)) {
      this.result = 'draw';
      return;
    }
    this.thinking = true;
    this.botTimer = setTimeout(() => this.botMove(), 240);
  }

  reset(): void {
    if (this.botTimer) clearTimeout(this.botTimer);
    this.board = Array.from({ length: ROWS }, () => Array<Cell>(COLS).fill(0));
    this.result = null;
    this.newRecord = false;
    this.thinking = false;
    this.winLine = [];
  }

  private botMove(): void {
    this.thinking = false;
    const col = this.pickBotCol();
    if (col < 0) return;
    this.place(this.board, col, 2);
    this.sound.pop(340);
    const line = this.findWin(this.board, 2);
    if (line) {
      this.winLine = line;
      this.result = 'lose';
      this.sound.bad();
      return;
    }
    if (this.isDraw(this.board)) {
      this.result = 'draw';
    }
  }

  private place(b: Cell[][], col: number, who: Cell): number {
    for (let r = ROWS - 1; r >= 0; r -= 1) {
      if (b[r]![col] === 0) {
        b[r]![col] = who;
        return r;
      }
    }
    return -1;
  }

  private pickBotCol(): number {
    const valid = Array.from({ length: COLS }, (_, c) => c).filter((c) => this.board[0]![c] === 0);
    if (!valid.length) return -1;
    if (this.level === 'easy' && Math.random() < 0.55) {
      return valid[Math.floor(Math.random() * valid.length)]!;
    }
    for (const c of valid) {
      const copy = this.board.map((r) => [...r]);
      this.place(copy, c, 2);
      if (this.findWin(copy, 2)) return c;
    }
    for (const c of valid) {
      const copy = this.board.map((r) => [...r]);
      this.place(copy, c, 1);
      if (this.findWin(copy, 1)) return c;
    }
    if (this.level === 'hard') {
      let bestCol = valid[0]!;
      let bestScore = -Infinity;
      for (const c of valid) {
        const copy = this.board.map((r) => [...r]);
        this.place(copy, c, 2);
        const s = this.minimax(copy, 3, -Infinity, Infinity, false);
        if (s > bestScore) {
          bestScore = s;
          bestCol = c;
        }
      }
      return bestCol;
    }
    const centerOrder = [3, 2, 4, 1, 5, 0, 6].filter((c) => valid.includes(c));
    return centerOrder[0]!;
  }

  private minimax(b: Cell[][], depth: number, alpha: number, beta: number, max: boolean): number {
    if (this.findWin(b, 2)) return 10000 + depth;
    if (this.findWin(b, 1)) return -10000 - depth;
    const valid = [3, 2, 4, 1, 5, 0, 6].filter((c) => b[0]![c] === 0);
    if (!valid.length || depth === 0) return this.scoreBoard(b);
    if (max) {
      let best = -Infinity;
      for (const c of valid) {
        const copy = b.map((r) => [...r]);
        this.place(copy, c, 2);
        best = Math.max(best, this.minimax(copy, depth - 1, alpha, beta, false));
        alpha = Math.max(alpha, best);
        if (alpha >= beta) break;
      }
      return best;
    }
    let best = Infinity;
    for (const c of valid) {
      const copy = b.map((r) => [...r]);
      this.place(copy, c, 1);
      best = Math.min(best, this.minimax(copy, depth - 1, alpha, beta, true));
      beta = Math.min(beta, best);
      if (alpha >= beta) break;
    }
    return best;
  }

  private scoreBoard(b: Cell[][]): number {
    let score = 0;
    for (let r = 0; r < ROWS; r++) {
      if (b[r]![3] === 2) score += 3;
      if (b[r]![3] === 1) score -= 3;
    }
    const evalWin = (arr: Cell[]) => {
      const p2 = arr.filter((x) => x === 2).length;
      const p1 = arr.filter((x) => x === 1).length;
      if (p2 === 3 && p1 === 0) score += 18;
      if (p2 === 2 && p1 === 0) score += 4;
      if (p1 === 3 && p2 === 0) score -= 24;
    };
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c <= COLS - 4; c++) evalWin([b[r]![c]!, b[r]![c + 1]!, b[r]![c + 2]!, b[r]![c + 3]!]);
    }
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r <= ROWS - 4; r++) evalWin([b[r]![c]!, b[r + 1]![c]!, b[r + 2]![c]!, b[r + 3]![c]!]);
    }
    return score;
  }

  private findWin(b: Cell[][], who: Cell): Array<[number, number]> | null {
    const dirs = [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, -1],
    ];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (b[r]![c] !== who) continue;
        for (const [dr, dc] of dirs) {
          const line: Array<[number, number]> = [[r, c]];
          for (let k = 1; k < 4; k++) {
            const nr = r + dr! * k;
            const nc = c + dc! * k;
            if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || b[nr]![nc] !== who) break;
            line.push([nr, nc]);
          }
          if (line.length === 4) return line;
        }
      }
    }
    return null;
  }

  private isDraw(b: Cell[][]): boolean {
    return b[0]!.every((c) => c !== 0);
  }
}
