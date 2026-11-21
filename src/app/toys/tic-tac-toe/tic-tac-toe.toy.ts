import { Component, OnDestroy, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'tic-tac-toe';
const TALLY_KEY = 'bb-ttt-tally';
const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

type Mark = 'X' | 'O' | null;
type Level = 'easy' | 'normal' | 'hard';
type Outcome = 'win' | 'loss' | 'draw' | null;

interface Tally {
  wins: number;
  losses: number;
  draws: number;
}

const SMART_CHANCE: Record<Level, number> = { easy: 0.3, normal: 0.75, hard: 1 };

function winnerOf(board: Mark[]): { mark: Mark; line: number[] } | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return { mark: board[a], line };
  }
  return null;
}

function minimax(board: Mark[], turn: 'X' | 'O', depth: number): number {
  const result = winnerOf(board);
  if (result?.mark === 'O') return 10 - depth;
  if (result?.mark === 'X') return depth - 10;
  if (board.every(Boolean)) return 0;
  const scores: number[] = [];
  board.forEach((cell, i) => {
    if (cell) return;
    board[i] = turn;
    scores.push(minimax(board, turn === 'O' ? 'X' : 'O', depth + 1));
    board[i] = null;
  });
  return turn === 'O' ? Math.max(...scores) : Math.min(...scores);
}

function readTally(): Tally {
  try {
    const raw = localStorage.getItem(TALLY_KEY);
    return raw ? (JSON.parse(raw) as Tally) : { wins: 0, losses: 0, draws: 0 };
  } catch (error) {
    console.warn('[BoreBro] Tic-tac-toe: could not read tally.', error);
    return { wins: 0, losses: 0, draws: 0 };
  }
}

@Component({
  selector: 'app-tic-tac-toe-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>You</span><strong>{{ tally.wins }}</strong></div>
          <div class="toy-stat"><span>Bot</span><strong>{{ tally.losses }}</strong></div>
          <div class="toy-stat"><span>Draws</span><strong>{{ tally.draws }}</strong></div>
        </div>
        <div class="toy-actions">
          @for (option of levels; track option) {
            <button type="button" class="bb-chip" [class.bb-chip--active]="level === option" (click)="setLevel(option)">
              {{ option[0].toUpperCase() + option.slice(1) }}
            </button>
          }
        </div>
      </div>

      <div class="board" role="grid" aria-label="Tic-tac-toe board">
        @for (cell of board; track $index) {
          <button
            type="button"
            role="gridcell"
            class="cell"
            [class.win]="winLine.includes($index)"
            [disabled]="!!cell || thinking || !!outcome"
            [attr.aria-label]="'Square ' + ($index + 1) + (cell ? ', ' + cell : ', empty')"
            (click)="play($index)"
          >
            @if (cell === 'X') {
              <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 10l20 20M30 10L10 30" /></svg>
            } @else if (cell === 'O') {
              <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="11" /></svg>
            }
          </button>
        }

        @if (outcome) {
          <app-game-overlay [eyebrow]="level + ' bot'" [title]="outcomeTitle" [detail]="outcomeDetail">
            <button type="button" class="bb-btn" (click)="reset()">Play again</button>
          </app-game-overlay>
        }
      </div>
      <p class="toy-hint" aria-live="polite">{{ thinking ? 'Bot is thinking…' : outcome ? '' : 'Your move. You are X.' }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 420px;
        margin-inline: auto;
      }
      .scores {
        display: flex;
        gap: 1.25rem;
      }
      .board {
        position: relative;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
        padding: 8px;
        border-radius: 20px;
        border: 1px solid var(--bb-line);
        background: var(--bb-bg-deep);
        box-shadow: var(--bb-shadow-soft);
      }
      .cell {
        aspect-ratio: 1;
        display: grid;
        place-items: center;
        border: 0;
        border-radius: 14px;
        background: var(--bb-white);
        cursor: pointer;
        transition: background 140ms var(--bb-ease);
        touch-action: manipulation;
        box-shadow: inset 0 0 0 1px var(--bb-line);
      }
      .cell:hover:not(:disabled) {
        background: var(--bb-navy-soft);
      }
      .cell:disabled {
        cursor: default;
      }
      .cell.win {
        background: var(--bb-success);
        box-shadow: none;
      }
      svg {
        width: 62%;
        height: 62%;
        fill: none;
        stroke: var(--bb-navy);
        stroke-width: 4.5;
        stroke-linecap: round;
        animation: draw 260ms var(--bb-ease) both;
      }
      .cell.win svg {
        stroke: var(--bb-white);
      }
      circle {
        stroke: var(--bb-ink-soft);
      }
      .cell.win circle {
        stroke: var(--bb-white);
      }
      @keyframes draw {
        from { transform: scale(0.6); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }
    `,
  ],
})
export class TicTacToeToy implements OnDestroy {
  private readonly progress = inject(ProgressService);

  readonly levels: Level[] = ['easy', 'normal', 'hard'];
  level: Level = 'normal';
  board: Mark[] = Array(9).fill(null);
  winLine: number[] = [];
  outcome: Outcome = null;
  thinking = false;
  tally: Tally = readTally();
  private botTimer?: ReturnType<typeof setTimeout>;

  get outcomeTitle(): string {
    switch (this.outcome) {
      case 'win':
        return 'You win!';
      case 'loss':
        return 'Bot wins';
      case 'draw':
        return 'Draw';
      case null:
        return '';
      default: {
        const unhandled: never = this.outcome;
        return unhandled;
      }
    }
  }

  get outcomeDetail(): string {
    if (this.outcome === 'draw' && this.level === 'hard') return 'That’s the best anyone can do on hard.';
    if (this.outcome === 'loss') return 'Watch the corners next time.';
    return `${this.tally.wins} wins so far.`;
  }

  ngOnDestroy(): void {
    if (this.botTimer) clearTimeout(this.botTimer);
  }

  setLevel(level: Level): void {
    this.level = level;
    this.reset();
  }

  reset(): void {
    if (this.botTimer) clearTimeout(this.botTimer);
    this.board = Array(9).fill(null);
    this.winLine = [];
    this.outcome = null;
    this.thinking = false;
  }

  play(index: number): void {
    if (this.board[index] || this.thinking || this.outcome) return;
    this.board = this.board.map((cell, i) => (i === index ? 'X' : cell));
    if (this.checkEnd()) return;
    this.thinking = true;
    this.botTimer = setTimeout(() => {
      this.botMove();
      this.thinking = false;
      this.checkEnd();
    }, 380);
  }

  private botMove(): void {
    const free = this.board.map((cell, i) => (cell ? -1 : i)).filter((i) => i >= 0);
    if (!free.length) return;
    let choice = free[Math.floor(Math.random() * free.length)];
    if (Math.random() < SMART_CHANCE[this.level]) {
      let bestScore = -Infinity;
      for (const i of free) {
        const trial = [...this.board];
        trial[i] = 'O';
        const score = minimax(trial, 'X', 1);
        if (score > bestScore) {
          bestScore = score;
          choice = i;
        }
      }
    }
    this.board = this.board.map((cell, i) => (i === choice ? 'O' : cell));
  }

  private checkEnd(): boolean {
    const result = winnerOf(this.board);
    if (result) {
      this.winLine = result.line;
      this.finish(result.mark === 'X' ? 'win' : 'loss');
      return true;
    }
    if (this.board.every(Boolean)) {
      this.finish('draw');
      return true;
    }
    return false;
  }

  private finish(outcome: Exclude<Outcome, null>): void {
    this.outcome = outcome;
    this.tally = {
      wins: this.tally.wins + (outcome === 'win' ? 1 : 0),
      losses: this.tally.losses + (outcome === 'loss' ? 1 : 0),
      draws: this.tally.draws + (outcome === 'draw' ? 1 : 0),
    };
    try {
      localStorage.setItem(TALLY_KEY, JSON.stringify(this.tally));
    } catch (error) {
      console.warn('[BoreBro] Tic-tac-toe: could not save tally.', error);
    }
    if (outcome === 'win') this.progress.reportScore(TOY_ID, this.tally.wins, 'high');
  }
}
