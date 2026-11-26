import { Component, HostListener, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';
import { SwipeDirection, SwipeDirective, isTypingTarget } from '../../shared/swipe.directive';

const TOY_ID = 'slide-tiles';

@Component({
  selector: 'app-slide-tiles-toy',
  standalone: true,
  imports: [GameOverlayComponent, SwipeDirective],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Moves</span><strong>{{ moves }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ bestLabel }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-chip" [class.bb-chip--active]="size === 3" (click)="setSize(3)">3×3</button>
          <button type="button" class="bb-chip" [class.bb-chip--active]="size === 4" (click)="setSize(4)">4×4</button>
          <button type="button" class="bb-btn" (click)="shuffle()">Shuffle</button>
        </div>
      </div>

      <div class="board-wrap">
        <div
          class="board"
          appSwipe
          (appSwipe)="onSwipe($event)"
          [style.grid-template-columns]="'repeat(' + size + ', 1fr)'"
          role="grid"
          aria-label="Sliding puzzle"
        >
          @for (cell of board; track $index) {
            <button
              type="button"
              class="cell"
              [class.cell--sm]="size === 4"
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

        @if (won) {
          <app-game-overlay
            eyebrow="Ordered"
            [title]="moves + ' moves'"
            [detail]="size + '×' + size + ' sliding board cleared.'"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="shuffle()">Play again</button>
          </app-game-overlay>
        }
      </div>
      <p class="toy-hint" aria-live="polite">{{ message }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 360px;
        margin-inline: auto;
      }
      .scores {
        display: flex;
        gap: 1.1rem;
      }
      .board-wrap {
        position: relative;
        border-radius: 20px;
      }
      .board {
        width: 100%;
        display: grid;
        gap: 0.45rem;
        padding: 0.55rem;
        border-radius: 20px;
        background: var(--bb-bg-deep);
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow-soft);
        touch-action: none;
      }
      .cell {
        aspect-ratio: 1;
        border-radius: 14px;
        border: 0;
        background: var(--bb-white);
        color: var(--bb-navy);
        font-family: var(--bb-font-display);
        font-size: clamp(1.45rem, 7vw, 1.85rem);
        font-weight: 700;
        cursor: pointer;
        transition: background 140ms var(--bb-ease), transform 140ms var(--bb-ease), color 140ms var(--bb-ease);
        touch-action: manipulation;
        box-shadow: inset 0 0 0 1px var(--bb-line);
      }
      .cell--sm {
        font-size: clamp(1.1rem, 5vw, 1.4rem);
        border-radius: 10px;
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
  private readonly sound = inject(SoundService);

  size: 3 | 4 = 3;
  board: number[] = [];
  moves = 0;
  won = false;
  newRecord = false;
  message = 'Tap, swipe, or use arrow keys to slide tiles into order.';
  best = this.progress.getBest(TOY_ID);

  get bestLabel(): string {
    return this.best == null ? '—' : String(this.best);
  }

  constructor() {
    this.shuffle();
  }

  setSize(next: 3 | 4): void {
    if (this.size === next) return;
    this.size = next;
    this.best = this.progress.getBest(next === 3 ? TOY_ID : `${TOY_ID}:4`);
    this.shuffle();
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (this.won || isTypingTarget(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    const map: Record<string, SwipeDirection> = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
      w: 'up',
      s: 'down',
      a: 'left',
      d: 'right',
    };
    const dir = map[event.key];
    if (!dir) return;
    event.preventDefault();
    this.onSwipe(dir);
  }

  onSwipe(dir: SwipeDirection): void {
    if (this.won) return;
    const empty = this.board.indexOf(0);
    const er = Math.floor(empty / this.size);
    const ec = empty % this.size;
    // Swiping UP moves the tile BELOW the empty slot up into empty.
    let tr = er;
    let tc = ec;
    if (dir === 'up') tr = er + 1;
    else if (dir === 'down') tr = er - 1;
    else if (dir === 'left') tc = ec + 1;
    else tc = ec - 1;
    if (tr < 0 || tr >= this.size || tc < 0 || tc >= this.size) return;
    this.tap(tr * this.size + tc);
  }

  tap(index: number): void {
    if (this.won) return;
    const empty = this.board.indexOf(0);
    const er = Math.floor(empty / this.size);
    const ec = empty % this.size;
    const r = Math.floor(index / this.size);
    const c = index % this.size;
    if (Math.abs(er - r) + Math.abs(ec - c) !== 1) return;
    const next = [...this.board];
    [next[empty], next[index]] = [next[index]!, next[empty]!];
    this.board = next;
    this.moves += 1;
    this.sound.click();
    if (this.isSolvedBoard(this.board)) {
      this.won = true;
      this.message = `Solved in ${this.moves} moves.`;
      const key = this.size === 3 ? TOY_ID : `${TOY_ID}:4`;
      this.newRecord = this.progress.reportScore(key, this.moves, 'low');
      if (this.newRecord) this.best = this.moves;
      this.sound.chime();
    }
  }

  shuffle(): void {
    const total = this.size * this.size;
    const tiles = Array.from({ length: total }, (_, i) => (i + 1) % total);
    do {
      for (let i = tiles.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [tiles[i], tiles[j]] = [tiles[j]!, tiles[i]!];
      }
    } while (!this.isSolvable(tiles) || this.isSolvedBoard(tiles));
    this.board = tiles;
    this.moves = 0;
    this.won = false;
    this.newRecord = false;
    this.message = `Slide tiles into order 1–${total - 1}.`;
  }

  private isSolvedBoard(board: number[]): boolean {
    for (let i = 0; i < board.length - 1; i += 1) if (board[i] !== i + 1) return false;
    return board[board.length - 1] === 0;
  }

  private isSolvable(board: number[]): boolean {
    let inv = 0;
    const flat = board.filter((n) => n !== 0);
    for (let i = 0; i < flat.length; i += 1) {
      for (let j = i + 1; j < flat.length; j += 1) {
        if (flat[i]! > flat[j]!) inv += 1;
      }
    }
    if (this.size % 2 === 1) return inv % 2 === 0;
    const emptyRowFromBottom = this.size - Math.floor(board.indexOf(0) / this.size);
    return (inv + emptyRowFromBottom) % 2 === 1;
  }
}
