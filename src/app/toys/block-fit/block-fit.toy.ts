import { Component, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'block-fit';
const N = 8;

type Coord = [number, number]; // [dr, dc]

interface Piece {
  id: number;
  cells: Coord[];
  rows: number;
  cols: number;
  color: string;
}

const SHAPES: Array<{ cells: Coord[]; color: string }> = [
  { cells: [[0, 0]], color: '#0b1f3a' },
  { cells: [[0, 0], [0, 1]], color: '#1d4ed8' },
  { cells: [[0, 0], [1, 0]], color: '#1d4ed8' },
  { cells: [[0, 0], [0, 1], [0, 2]], color: '#0f766e' },
  { cells: [[0, 0], [1, 0], [2, 0]], color: '#0f766e' },
  { cells: [[0, 0], [0, 1], [1, 0], [1, 1]], color: '#b45309' },
  { cells: [[0, 0], [1, 0], [1, 1]], color: '#4f46e5' },
  { cells: [[0, 1], [1, 0], [1, 1]], color: '#4f46e5' },
  { cells: [[0, 0], [0, 1], [1, 0]], color: '#7c3aed' },
  { cells: [[0, 0], [0, 1], [0, 2], [0, 3]], color: '#be123c' },
  { cells: [[0, 0], [1, 0], [2, 0], [3, 0]], color: '#be123c' },
  { cells: [[0, 0], [0, 1], [0, 2], [1, 1]], color: '#0e7490' },
  { cells: [[0, 0], [1, 0], [2, 0], [2, 1]], color: '#15803d' },
];

export function canPlacePiece(board: (string | null)[][], cells: Coord[], r: number, c: number): boolean {
  for (const [dr, dc] of cells) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= N || nc < 0 || nc >= N || board[nr]![nc] !== null) return false;
  }
  return true;
}

export function clearCompleteLines(board: (string | null)[][]): { board: (string | null)[][]; cleared: number } {
  const fullRows = new Set<number>();
  const fullCols = new Set<number>();
  for (let r = 0; r < N; r++) if (board[r]!.every((c) => c !== null)) fullRows.add(r);
  for (let c = 0; c < N; c++) if (board.every((row) => row[c] !== null)) fullCols.add(c);
  const cleared = fullRows.size + fullCols.size;
  if (!cleared) return { board, cleared: 0 };
  const next = board.map((row, r) => row.map((val, c) => (fullRows.has(r) || fullCols.has(c) ? null : val)));
  return { board: next, cleared };
}

@Component({
  selector: 'app-block-fit-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Score</span><strong>{{ score }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="newGame()">New board</button>
        </div>
      </div>

      <div class="board-wrap">
        <div class="board" role="grid" aria-label="8 by 8 Block Fit board" (mouseleave)="hover = null">
          @for (row of board; track $index; let r = $index) {
            @for (cell of row; track $index; let c = $index) {
              <button
                type="button"
                class="cell"
                role="gridcell"
                [style.background]="cellBackground(r, c, cell)"
                [class.filled]="!!cell"
                [class.preview-ok]="isPreview(r, c) && previewValid"
                [class.preview-bad]="isPreview(r, c) && !previewValid"
                (mouseenter)="hover = [r, c]"
                (click)="placeAt(r, c)"
                [attr.aria-label]="'Row ' + (r + 1) + ' column ' + (c + 1)"
              ></button>
            }
          }
        </div>

        @if (over) {
          <app-game-overlay
            eyebrow="No room left"
            [title]="score + ' pts'"
            detail="No remaining shape fits on the 8×8 grid."
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="newGame()">Play again</button>
          </app-game-overlay>
        }
      </div>

      <div class="tray" role="group" aria-label="Shape tray">
        @for (piece of tray; track $index; let idx = $index) {
          @if (piece) {
            <button
              type="button"
              class="tray-card"
              [class.selected]="selectedIdx === idx"
              (click)="selectedIdx = idx"
              [attr.aria-pressed]="selectedIdx === idx"
              [attr.aria-label]="'Select shape ' + (idx + 1)"
            >
              <span
                class="mini-grid"
                [style.grid-template-columns]="'repeat(' + piece.cols + ', 14px)'"
                [style.grid-template-rows]="'repeat(' + piece.rows + ', 14px)'"
              >
                @for (cell of miniCells(piece); track $index) {
                  <i [style.background]="cell ? piece.color : 'transparent'"></i>
                }
              </span>
            </button>
          } @else {
            <div class="tray-card empty">Used</div>
          }
        }
      </div>
      <p class="toy-hint" aria-live="polite">{{ message }}</p>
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
        gap: 1.1rem;
      }
      .board-wrap {
        position: relative;
        border-radius: 20px;
      }
      .board {
        display: grid;
        grid-template-columns: repeat(8, minmax(0, 1fr));
        gap: 4px;
        padding: 0.55rem;
        border-radius: 20px;
        background: var(--bb-bg-deep);
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow-soft);
      }
      .cell {
        aspect-ratio: 1;
        border: 0;
        border-radius: 7px;
        background: var(--bb-white);
        cursor: pointer;
        box-shadow: inset 0 0 0 1px var(--bb-line);
        transition: transform 90ms ease;
      }
      .cell.filled {
        box-shadow: none;
      }
      .cell.preview-ok {
        box-shadow: inset 0 0 0 2px #15803d;
      }
      .cell.preview-bad {
        box-shadow: inset 0 0 0 2px #b91c1c;
      }
      .tray {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.55rem;
      }
      .tray-card {
        min-height: 82px;
        border-radius: 16px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        display: grid;
        place-items: center;
        cursor: pointer;
        box-shadow: var(--bb-shadow-soft);
        transition: border-color 140ms var(--bb-ease), transform 120ms var(--bb-ease);
      }
      .tray-card.selected {
        border: 2px solid var(--bb-navy);
        background: var(--bb-soft);
        transform: translateY(-2px);
      }
      .tray-card.empty {
        background: transparent;
        border-style: dashed;
        color: var(--bb-muted);
        font-size: 0.78rem;
        cursor: default;
        box-shadow: none;
      }
      .mini-grid {
        display: grid;
        gap: 2px;
      }
      .mini-grid i {
        border-radius: 3px;
      }
    `,
  ],
})
export class BlockFitToy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  board: (string | null)[][] = [];
  tray: (Piece | null)[] = [];
  selectedIdx: number | null = 0;
  hover: [number, number] | null = null;
  score = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  over = false;
  newRecord = false;
  message = 'Pick a shape below, then tap the board to place it.';
  private nextId = 1;

  constructor() {
    this.newGame();
  }

  get activePiece(): Piece | null {
    return this.selectedIdx === null ? null : this.tray[this.selectedIdx] ?? null;
  }

  get previewValid(): boolean {
    if (!this.hover || !this.activePiece) return false;
    return canPlacePiece(this.board, this.activePiece.cells, this.hover[0], this.hover[1]);
  }

  newGame(): void {
    this.board = Array.from({ length: N }, () => Array<string | null>(N).fill(null));
    this.score = 0;
    this.over = false;
    this.newRecord = false;
    this.dealTray();
    this.message = 'Fill full rows or columns to clear lines.';
  }

  miniCells(piece: Piece): boolean[] {
    const out = Array(piece.rows * piece.cols).fill(false) as boolean[];
    for (const [r, c] of piece.cells) out[r * piece.cols + c] = true;
    return out;
  }

  isPreview(r: number, c: number): boolean {
    if (!this.hover || !this.activePiece) return false;
    const [hr, hc] = this.hover;
    return this.activePiece.cells.some(([dr, dc]) => hr + dr === r && hc + dc === c);
  }

  cellBackground(r: number, c: number, cell: string | null): string {
    if (cell) return cell;
    if (this.isPreview(r, c)) {
      return this.previewValid ? 'rgba(37, 99, 235, 0.25)' : 'rgba(185, 28, 28, 0.18)';
    }
    return '';
  }

  placeAt(r: number, c: number): void {
    if (this.over || this.selectedIdx === null) return;
    const piece = this.tray[this.selectedIdx];
    if (!piece) return;
    if (!canPlacePiece(this.board, piece.cells, r, c)) {
      this.sound.bad();
      this.message = 'That spot overlaps or runs off the board.';
      return;
    }

    const next = this.board.map((row) => [...row]);
    for (const [dr, dc] of piece.cells) next[r + dr]![c + dc] = piece.color;

    const { board: clearedBoard, cleared } = clearCompleteLines(next);
    this.board = clearedBoard;
    const linePts = cleared ? cleared * 16 + (cleared > 1 ? cleared * 6 : 0) : 0;
    this.score += piece.cells.length + linePts;
    if (cleared) {
      this.sound.good();
      this.message = `Cleared ${cleared} line${cleared > 1 ? 's' : ''}! +${piece.cells.length + linePts}`;
    } else {
      this.sound.click();
      this.message = 'Keep fitting pieces.';
    }

    if (this.progress.reportScore(TOY_ID, this.score, 'high')) {
      this.best = this.score;
      this.newRecord = true;
    }

    this.tray[this.selectedIdx] = null;
    if (this.tray.every((p) => p === null)) {
      this.dealTray();
    } else {
      this.selectedIdx = this.tray.findIndex((p) => p !== null);
    }

    if (!this.anyMoveLeft()) {
      this.over = true;
      this.sound.bad();
      this.message = `Game over — final score ${this.score}.`;
    }
  }

  private dealTray(): void {
    this.tray = Array.from({ length: 3 }, () => {
      const def = SHAPES[Math.floor(Math.random() * SHAPES.length)]!;
      const rows = Math.max(...def.cells.map(([r]) => r)) + 1;
      const cols = Math.max(...def.cells.map(([, c]) => c)) + 1;
      return { id: this.nextId++, cells: def.cells, rows, cols, color: def.color };
    });
    this.selectedIdx = 0;
  }

  private anyMoveLeft(): boolean {
    for (const piece of this.tray) {
      if (!piece) continue;
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (canPlacePiece(this.board, piece.cells, r, c)) return true;
        }
      }
    }
    return false;
  }
}
