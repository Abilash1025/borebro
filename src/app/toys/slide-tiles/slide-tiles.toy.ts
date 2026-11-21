import { Component, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';

const TOY_ID = 'slide-tiles';
const SIZE = 3;

@Component({
  selector: 'app-slide-tiles-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Moves</span><strong>{{ moves }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ bestLabel }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn" (click)="shuffle()">Shuffle</button>
        </div>
      </div>

      <div class="board" role="grid" aria-label="Sliding puzzle">
        @for (cell of board; track $index) {
          <button
            type="button"
            class="cell"
            role="gridcell"
            [class.empty]="cell === 0"
            [class.won]="won && cell !== 0"
            [disabled]="cell === 0 || won"
            [attr.aria-label]="cell === 0 ? 'Empty' : 'Tile ' + cell"
            (click)="tap($index)"
          >
            {{ cell || '' }}
          </button>
        }
      </div>
      <p class="toy-hint" aria-live="polite">{{ message }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 320px;
        margin-inline: auto;
      }
      .board {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 0.45rem;
        padding: 0.55rem;
        border-radius: 20px;
        background: var(--bb-bg-deep);
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow-soft);
      }
      .cell {
        aspect-ratio: 1;
        border-radius: 14px;
        border: 0;
        background: var(--bb-white);
        color: var(--bb-navy);
        font-family: var(--bb-font-display);
        font-size: clamp(1.5rem, 8vw, 1.9rem);
        font-weight: 700;
        cursor: pointer;
        transition: background 140ms var(--bb-ease), transform 140ms var(--bb-ease), color 140ms var(--bb-ease);
        touch-action: manipulation;
        box-shadow: inset 0 0 0 1px var(--bb-line);
      }
      .cell:hover:not(:disabled) {
        background: var(--bb-navy-soft);
        transform: translateY(-1px);
      }
      .cell:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
      .cell.empty {
        background: transparent;
        box-shadow: inset 0 0 0 1px dashed var(--bb-line-strong);
        cursor: default;
      }
      .cell.won {
        background: var(--bb-navy);
        color: var(--bb-white);
        box-shadow: none;
      }
    `,
  ],
})
export class SlideTilesToy {
  private readonly progress = inject(ProgressService);
  board: number[] = [];
  moves = 0;
  won = false;
  message = 'Slide tiles into order 1–8.';
  best = this.progress.getBest(TOY_ID);

  get bestLabel(): string {
    return this.best == null ? '—' : String(this.best);
  }

  constructor() {
    this.shuffle();
  }

  tap(index: number): void {
    if (this.won) return;
    const empty = this.board.indexOf(0);
    const er = Math.floor(empty / SIZE);
    const ec = empty % SIZE;
    const r = Math.floor(index / SIZE);
    const c = index % SIZE;
    if (Math.abs(er - r) + Math.abs(ec - c) !== 1) return;
    const next = [...this.board];
    [next[empty], next[index]] = [next[index]!, next[empty]!];
    this.board = next;
    this.moves += 1;
    if (this.isSolved()) {
      this.won = true;
      this.message = `Solved in ${this.moves} moves.`;
      if (this.progress.reportScore(TOY_ID, this.moves, 'low')) {
        this.best = this.moves;
      }
    }
  }

  shuffle(): void {
    const tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    do {
      for (let i = tiles.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [tiles[i], tiles[j]] = [tiles[j]!, tiles[i]!];
      }
    } while (!this.isSolvable(tiles) || this.isSolvedBoard(tiles));
    this.board = tiles;
    this.moves = 0;
    this.won = false;
    this.message = 'Slide tiles into order 1–8.';
  }

  private isSolved(): boolean {
    return this.isSolvedBoard(this.board);
  }

  private isSolvedBoard(board: number[]): boolean {
    for (let i = 0; i < 8; i += 1) if (board[i] !== i + 1) return false;
    return board[8] === 0;
  }

  private isSolvable(board: number[]): boolean {
    let inv = 0;
    const flat = board.filter((n) => n !== 0);
    for (let i = 0; i < flat.length; i += 1) {
      for (let j = i + 1; j < flat.length; j += 1) {
        if (flat[i]! > flat[j]!) inv += 1;
      }
    }
    return inv % 2 === 0;
  }
}
