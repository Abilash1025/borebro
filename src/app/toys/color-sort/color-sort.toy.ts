import { Component, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';

const TOY_ID = 'color-sort';
const CAP = 4;
/** Muted desk palette: navy, forest, amber, slate */
const PALETTE = ['#0b1f3a', '#1f4d3a', '#9a6b3a', '#5d6b7c'];

@Component({
  selector: 'app-color-sort-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Wins</span><strong>{{ wins }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn" (click)="newPuzzle()">New pour</button>
        </div>
      </div>

      <div class="tubes" role="group" aria-label="Color tubes">
        @for (tube of tubes; track $index; let i = $index) {
          <button
            type="button"
            class="tube"
            [class.selected]="selected === i"
            (click)="pick(i)"
            [attr.aria-label]="'Tube ' + (i + 1) + (tube.length ? ', ' + tube.length + ' layers' : ', empty')"
            [attr.aria-pressed]="selected === i"
          >
            <div class="glass">
              @for (color of tube; track $index) {
                <i [style.background]="color"></i>
              }
            </div>
          </button>
        }
      </div>
      <p class="toy-hint" aria-live="polite">{{ message }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 420px;
        margin-inline: auto;
      }
      .tubes {
        display: flex;
        flex-wrap: wrap;
        gap: 0.7rem;
        justify-content: center;
        padding: 1.1rem 0.85rem;
        border-radius: 22px;
        background:
          radial-gradient(circle at 50% 0%, rgba(11, 31, 58, 0.05), transparent 48%),
          var(--bb-bg-deep);
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow-soft);
      }
      .tube {
        padding: 0.4rem;
        border: 2px solid transparent;
        border-radius: 999px;
        background: var(--bb-white);
        cursor: pointer;
        transition: border-color 140ms var(--bb-ease), box-shadow 140ms var(--bb-ease), transform 140ms var(--bb-ease);
        touch-action: manipulation;
      }
      .tube:hover {
        transform: translateY(-2px);
      }
      .tube:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
      .tube.selected {
        border-color: var(--bb-navy);
        box-shadow: var(--bb-focus);
      }
      .glass {
        width: 44px;
        height: 152px;
        border-radius: 0 0 20px 20px;
        border: 2px solid var(--bb-navy);
        border-top: 0;
        display: flex;
        flex-direction: column-reverse;
        overflow: hidden;
        background: rgba(255, 252, 246, 0.72);
      }
      .glass i {
        display: block;
        height: 25%;
        width: 100%;
      }
    `,
  ],
})
export class ColorSortToy {
  private readonly progress = inject(ProgressService);
  tubes: string[][] = [];
  selected: number | null = null;
  wins = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  message = 'Pour until each tube is one color.';

  constructor() {
    this.newPuzzle();
  }

  pick(index: number): void {
    if (this.selected === null) {
      if (!this.tubes[index]?.length) return;
      this.selected = index;
      this.message = 'Pour into another tube.';
      return;
    }
    if (this.selected === index) {
      this.selected = null;
      this.message = 'Pour until each tube is one color.';
      return;
    }
    this.pour(this.selected, index);
    this.selected = null;
    if (this.isWon()) {
      this.wins += 1;
      this.message = 'Sorted.';
      if (this.progress.reportScore(TOY_ID, this.wins, 'high')) {
        this.best = this.wins;
      }
    } else {
      this.message = 'Pour until each tube is one color.';
    }
  }

  newPuzzle(): void {
    const colors = PALETTE.slice(0, 4);
    const pool = colors.flatMap((c) => Array(CAP).fill(c));
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j]!, pool[i]!];
    }
    this.tubes = [
      pool.slice(0, 4),
      pool.slice(4, 8),
      pool.slice(8, 12),
      pool.slice(12, 16),
      [],
      [],
    ];
    this.selected = null;
    this.message = 'Pour until each tube is one color.';
  }

  private pour(from: number, to: number): void {
    const src = this.tubes[from]!;
    const dst = this.tubes[to]!;
    if (!src.length || dst.length >= CAP) return;
    const color = src[src.length - 1]!;
    if (dst.length && dst[dst.length - 1] !== color) return;
    let moved = 0;
    while (src.length && src[src.length - 1] === color && dst.length + moved < CAP) {
      dst.push(src.pop()!);
      moved += 1;
    }
    this.tubes = this.tubes.map((t) => [...t]);
  }

  private isWon(): boolean {
    return this.tubes.every((tube) => {
      if (!tube.length) return true;
      if (tube.length !== CAP) return false;
      return tube.every((c) => c === tube[0]);
    });
  }
}
