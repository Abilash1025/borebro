import { Component, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'nonogram';

interface PicrossPuzzle {
  name: string;
  grid: number[]; // 25 items: 1 = filled, 0 = empty
}

const PUZZLES: PicrossPuzzle[] = [
  { name: 'Heart', grid: [0,1,0,1,0, 1,1,1,1,1, 1,1,1,1,1, 0,1,1,1,0, 0,0,1,0,0] },
  { name: 'Coffee Mug', grid: [0,1,0,1,0, 1,1,1,1,0, 1,1,1,1,1, 1,1,1,1,0, 0,1,1,0,0] },
  { name: 'Rocket', grid: [0,0,1,0,0, 0,1,1,1,0, 0,1,0,1,0, 1,1,1,1,1, 1,0,1,0,1] },
  { name: 'Crown', grid: [1,0,1,0,1, 1,1,1,1,1, 1,1,1,1,1, 1,1,1,1,1, 0,0,0,0,0] },
  { name: 'House', grid: [0,0,1,0,0, 0,1,1,1,0, 1,1,1,1,1, 1,0,1,0,1, 1,1,1,1,1] },
  { name: 'Anchor', grid: [0,0,1,0,0, 0,1,1,1,0, 0,0,1,0,0, 1,0,1,0,1, 0,1,1,1,0] },
  { name: 'Pine Tree', grid: [0,0,1,0,0, 0,1,1,1,0, 1,1,1,1,1, 0,0,1,0,0, 0,1,1,1,0] },
  { name: 'Smiley', grid: [0,1,0,1,0, 0,1,0,1,0, 0,0,0,0,0, 1,0,0,0,1, 0,1,1,1,0] },
  { name: 'Gem', grid: [0,1,1,1,0, 1,1,1,1,1, 0,1,1,1,0, 0,0,1,0,0, 0,0,0,0,0] },
  { name: 'Cat Face', grid: [1,0,0,0,1, 1,1,1,1,1, 1,0,1,0,1, 1,1,1,1,1, 0,1,1,1,0] },
  { name: 'Arrow', grid: [0,0,1,0,0, 0,0,1,1,0, 1,1,1,1,1, 0,0,1,1,0, 0,0,1,0,0] },
  { name: 'Boat', grid: [0,0,1,0,0, 0,1,1,0,0, 0,0,1,0,0, 1,1,1,1,1, 0,1,1,1,0] },
  { name: 'Key', grid: [0,1,1,0,0, 1,0,0,1,0, 0,1,1,1,1, 0,0,0,1,0, 0,0,0,1,0] },
  { name: 'Bell', grid: [0,0,1,0,0, 0,1,1,1,0, 0,1,1,1,0, 1,1,1,1,1, 0,0,1,0,0] },
];

type CellMark = 0 | 1 | 2; // 0 empty, 1 filled, 2 crossed-out

function runsFor(line: number[]): number[] {
  const out: number[] = [];
  let run = 0;
  for (const v of line) {
    if (v === 1) run += 1;
    else if (run > 0) {
      out.push(run);
      run = 0;
    }
  }
  if (run > 0) out.push(run);
  return out.length ? out : [0];
}

@Component({
  selector: 'app-nonogram-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Solved</span><strong>{{ wins }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
          <div class="toy-stat"><span>Puzzle</span><strong>#{{ puzzleIdx + 1 }}/{{ puzzles.length }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-chip" [class.bb-chip--active]="tool === 1" (click)="tool = 1">Fill ■</button>
          <button type="button" class="bb-chip" [class.bb-chip--active]="tool === 2" (click)="tool = 2">Mark ×</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="nextPuzzle()">Skip</button>
        </div>
      </div>

      <div class="board-wrap">
        <div class="picross" role="grid" aria-label="5 by 5 Nonogram grid">
          <div class="corner"></div>
          @for (clue of colClues; track $index; let c = $index) {
            <div class="col-clue" [class.done]="isColDone(c)">
              @for (n of clue; track $index) {
                <span>{{ n }}</span>
              }
            </div>
          }

          @for (rowClue of rowClues; track $index; let r = $index) {
            <div class="row-clue" [class.done]="isRowDone(r)">
              @for (n of rowClue; track $index) {
                <span>{{ n }}</span>
              }
            </div>
            @for (c of [0, 1, 2, 3, 4]; track c) {
              @let idx = r * 5 + c;
              <button
                type="button"
                class="cell"
                role="gridcell"
                [class.filled]="board[idx] === 1"
                [class.marked]="board[idx] === 2"
                [disabled]="won"
                (click)="tap(idx)"
                (contextmenu)="rightTap($event, idx)"
                [attr.aria-label]="'Row ' + (r + 1) + ' column ' + (c + 1)"
              >
                @if (board[idx] === 2) { × }
              </button>
            }
          }
        </div>

        @if (won) {
          <app-game-overlay
            eyebrow="Picture revealed"
            [title]="current.name"
            [detail]="'Solved puzzle #' + (puzzleIdx + 1) + '!'"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="nextPuzzle()">Next picture</button>
          </app-game-overlay>
        }
      </div>

      <div class="toy-actions" style="justify-content: space-between; align-items: center;">
        <p class="toy-hint">Numbers show consecutive filled squares. Right-click marks ×.</p>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="clearBoard()" [disabled]="won">Clear</button>
      </div>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 440px;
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
      .picross {
        display: grid;
        grid-template-columns: 58px repeat(5, minmax(0, 1fr));
        gap: 5px;
        padding: 0.75rem;
        border-radius: 22px;
        background: var(--bb-bg-deep);
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow-soft);
      }
      .col-clue {
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        align-items: center;
        gap: 2px;
        padding-bottom: 4px;
        font-size: 0.8rem;
        font-weight: 700;
        color: var(--bb-navy);
      }
      .row-clue {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        gap: 5px;
        padding-right: 6px;
        font-size: 0.8rem;
        font-weight: 700;
        color: var(--bb-navy);
      }
      .col-clue.done,
      .row-clue.done {
        opacity: 0.35;
      }
      .cell {
        aspect-ratio: 1;
        border: 0;
        border-radius: 10px;
        background: var(--bb-white);
        color: var(--bb-muted);
        font-size: 1.15rem;
        font-weight: 700;
        cursor: pointer;
        box-shadow: inset 0 0 0 1px var(--bb-line);
        transition: background 120ms var(--bb-ease), transform 100ms var(--bb-ease);
        touch-action: manipulation;
      }
      .cell:hover:not(:disabled) {
        background: var(--bb-navy-soft);
      }
      .cell.filled {
        background: var(--bb-navy);
        box-shadow: none;
      }
      .cell.marked {
        background: var(--bb-soft);
      }
      .cell:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
    `,
  ],
})
export class NonogramToy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  readonly puzzles = PUZZLES;
  puzzleIdx = Math.floor(Math.random() * PUZZLES.length);
  board: CellMark[] = Array(25).fill(0);
  tool: 1 | 2 = 1;
  wins = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  won = false;
  newRecord = false;
  rowClues: number[][] = [];
  colClues: number[][] = [];

  constructor() {
    this.loadClues();
  }

  get current(): PicrossPuzzle {
    return this.puzzles[this.puzzleIdx]!;
  }

  tap(idx: number): void {
    if (this.won) return;
    const next = [...this.board];
    next[idx] = next[idx] === this.tool ? 0 : this.tool;
    this.board = next;
    this.sound.click();
    this.checkWin();
  }

  rightTap(event: MouseEvent, idx: number): void {
    event.preventDefault();
    if (this.won) return;
    const next = [...this.board];
    next[idx] = next[idx] === 2 ? 0 : 2;
    this.board = next;
    this.sound.click();
    this.checkWin();
  }

  isRowDone(r: number): boolean {
    const line = Array.from({ length: 5 }, (_, c) => (this.board[r * 5 + c] === 1 ? 1 : 0));
    return JSON.stringify(runsFor(line)) === JSON.stringify(this.rowClues[r]);
  }

  isColDone(c: number): boolean {
    const line = Array.from({ length: 5 }, (_, r) => (this.board[r * 5 + c] === 1 ? 1 : 0));
    return JSON.stringify(runsFor(line)) === JSON.stringify(this.colClues[c]);
  }

  clearBoard(): void {
    this.board = Array(25).fill(0);
  }

  nextPuzzle(): void {
    this.puzzleIdx = (this.puzzleIdx + 1) % this.puzzles.length;
    this.board = Array(25).fill(0);
    this.won = false;
    this.newRecord = false;
    this.loadClues();
  }

  private loadClues(): void {
    const g = this.current.grid;
    this.rowClues = Array.from({ length: 5 }, (_, r) => runsFor(g.slice(r * 5, r * 5 + 5)));
    this.colClues = Array.from({ length: 5 }, (_, c) => runsFor([0, 1, 2, 3, 4].map((r) => g[r * 5 + c]!)));
  }

  private checkWin(): void {
    const solved =
      this.rowClues.every((_, r) => this.isRowDone(r)) && this.colClues.every((_, c) => this.isColDone(c));
    if (!solved) return;
    this.won = true;
    this.wins += 1;
    this.newRecord = this.progress.reportScore(TOY_ID, this.wins, 'high');
    if (this.newRecord) this.best = this.wins;
    this.sound.chime();
  }
}
