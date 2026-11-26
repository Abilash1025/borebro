import { Component, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'lights-out';

@Component({
  selector: 'app-lights-out-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Moves</span><strong>{{ moves }}</strong></div>
          <div class="toy-stat"><span>Lit</span><strong>{{ litCount }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ bestLabel }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-chip" [class.bb-chip--active]="size === 3" (click)="setSize(3)">3×3</button>
          <button type="button" class="bb-chip" [class.bb-chip--active]="size === 4" (click)="setSize(4)">4×4</button>
          <button type="button" class="bb-chip" [class.bb-chip--active]="size === 5" (click)="setSize(5)">5×5</button>
        </div>
      </div>

      <div class="board-wrap">
        <div class="board" [style.grid-template-columns]="'repeat(' + size + ', 1fr)'" role="grid" aria-label="Lights out board">
          @for (on of cells; track $index) {
            <button
              type="button"
              class="pad"
              role="gridcell"
              [class.on]="on"
              [disabled]="won"
              (click)="press($index)"
              [attr.aria-label]="on ? 'Light on' : 'Light off'"
              [attr.aria-pressed]="on"
            ></button>
          }
        </div>

        @if (won) {
          <app-game-overlay
            eyebrow="Lights cleared"
            [title]="moves + ' moves'"
            [detail]="size + '×' + size + ' board switched completely dark.'"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="scramble()">New puzzle</button>
          </app-game-overlay>
        }
      </div>

      <div class="toy-actions" style="justify-content: center">
        <button type="button" class="bb-btn bb-btn--ghost" (click)="undo()" [disabled]="!history.length || won">Undo</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="restartSame()" [disabled]="!history.length || won">Reset</button>
        <button type="button" class="bb-btn" (click)="scramble()">New puzzle</button>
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
        gap: 1rem;
      }
      .board-wrap {
        position: relative;
        border-radius: 20px;
      }
      .board {
        width: 100%;
        display: grid;
        gap: 0.4rem;
        padding: 0.55rem;
        border-radius: 20px;
        background: var(--bb-bg-deep);
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow-soft);
      }
      .pad {
        aspect-ratio: 1;
        border-radius: 12px;
        border: 0;
        background: rgba(255, 255, 255, 0.72);
        cursor: pointer;
        transition: background 140ms var(--bb-ease), box-shadow 140ms var(--bb-ease), transform 120ms var(--bb-ease);
        touch-action: manipulation;
        box-shadow: inset 0 0 0 1px var(--bb-line);
      }
      .pad:hover:not(:disabled) {
        transform: scale(0.96);
        background: var(--bb-navy-soft);
      }
      .pad:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
      .pad.on {
        background: var(--bb-navy);
        box-shadow:
          inset 0 0 0 2px rgba(255, 255, 255, 0.16),
          0 0 0 1px var(--bb-navy);
      }
      .pad:disabled {
        cursor: default;
      }
    `,
  ],
})
export class LightsOutToy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  size: 3 | 4 | 5 = 5;
  cells: boolean[] = Array(25).fill(false);
  private initialCells: boolean[] = [];
  history: number[] = [];
  moves = 0;
  won = false;
  newRecord = false;
  message = 'Turn every light off. Tapping a pad flips its neighbors too.';
  best = this.progress.getBest(TOY_ID);

  get litCount(): number {
    return this.cells.filter(Boolean).length;
  }

  get bestLabel(): string {
    return this.best == null ? '—' : String(this.best);
  }

  constructor() {
    this.scramble();
  }

  setSize(next: 3 | 4 | 5): void {
    if (this.size === next) return;
    this.size = next;
    this.best = this.progress.getBest(next === 5 ? TOY_ID : `${TOY_ID}:${next}`);
    this.scramble();
  }

  press(index: number): void {
    if (this.won) return;
    this.history = [...this.history, index];
    this.flip(index);
    this.moves += 1;
    this.sound.click();
    if (this.cells.every((c) => !c)) {
      this.won = true;
      this.message = `Dark in ${this.moves} moves.`;
      const key = this.size === 5 ? TOY_ID : `${TOY_ID}:${this.size}`;
      this.newRecord = this.progress.reportScore(key, this.moves, 'low');
      if (this.newRecord) this.best = this.moves;
      this.sound.chime();
    }
  }

  undo(): void {
    if (!this.history.length || this.won) return;
    const prev = this.history[this.history.length - 1]!;
    this.history = this.history.slice(0, -1);
    this.flip(prev);
    this.moves = Math.max(0, this.moves - 1);
  }

  restartSame(): void {
    this.cells = [...this.initialCells];
    this.history = [];
    this.moves = 0;
    this.won = false;
    this.newRecord = false;
    this.message = 'Board reset to start.';
  }

  scramble(): void {
    const n = this.size;
    const total = n * n;
    this.cells = Array(total).fill(false);
    const indices = Array.from({ length: total }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j]!, indices[i]!];
    }
    const count = Math.min(total, n === 3 ? 5 : n === 4 ? 7 : 10);
    for (const idx of indices.slice(0, count)) {
      this.flip(idx);
    }
    if (this.cells.every((c) => !c)) this.flip(0);
    this.initialCells = [...this.cells];
    this.history = [];
    this.moves = 0;
    this.won = false;
    this.newRecord = false;
    this.message = 'Turn every light off. Neighbors flip too.';
  }

  private flip(index: number): void {
    const n = this.size;
    const r = Math.floor(index / n);
    const c = index % n;
    const targets = [
      index,
      r > 0 ? index - n : -1,
      r < n - 1 ? index + n : -1,
      c > 0 ? index - 1 : -1,
      c < n - 1 ? index + 1 : -1,
    ];
    const next = [...this.cells];
    for (const t of targets) {
      if (t >= 0) next[t] = !next[t];
    }
    this.cells = next;
  }
}
