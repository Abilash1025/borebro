import { Component, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';

const TOY_ID = 'lights-out';
const N = 5;

@Component({
  selector: 'app-lights-out-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Moves</span><strong>{{ moves }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ bestLabel }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn" (click)="scramble()">New puzzle</button>
        </div>
      </div>

      <div class="board" role="grid" aria-label="Lights out board">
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
        grid-template-columns: repeat(5, 1fr);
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
        background: rgba(255, 252, 246, 0.62);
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
          inset 0 0 0 2px rgba(255, 252, 246, 0.16),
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
  cells: boolean[] = Array(N * N).fill(false);
  moves = 0;
  won = false;
  message = 'Turn every light off. Neighbors flip too.';
  best = this.progress.getBest(TOY_ID);

  get bestLabel(): string {
    return this.best == null ? '—' : String(this.best);
  }

  constructor() {
    this.scramble();
  }

  press(index: number): void {
    if (this.won) return;
    this.flip(index);
    this.moves += 1;
    if (this.cells.every((c) => !c)) {
      this.won = true;
      this.message = `Dark in ${this.moves} moves.`;
      if (this.progress.reportScore(TOY_ID, this.moves, 'low')) {
        this.best = this.moves;
      }
    }
  }

  scramble(): void {
    this.cells = Array(N * N).fill(false);
    this.moves = 0;
    this.won = false;
    this.message = 'Turn every light off. Neighbors flip too.';
    for (let i = 0; i < 12; i += 1) {
      this.flip(Math.floor(Math.random() * N * N));
    }
    if (this.cells.every((c) => !c)) this.flip(0);
  }

  private flip(index: number): void {
    const r = Math.floor(index / N);
    const c = index % N;
    const targets = [
      index,
      r > 0 ? index - N : -1,
      r < N - 1 ? index + N : -1,
      c > 0 ? index - 1 : -1,
      c < N - 1 ? index + 1 : -1,
    ];
    const next = [...this.cells];
    for (const t of targets) {
      if (t >= 0) next[t] = !next[t];
    }
    this.cells = next;
  }
}
