import { Component, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'color-sort';
const CAP = 4;
const PALETTE = ['#0b1f3a', '#1f4d3a', '#b45309', '#4f46e5', '#be123c', '#0e7490'];

@Component({
  selector: 'app-color-sort-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Moves</span><strong>{{ moves }}</strong></div>
          <div class="toy-stat"><span>Wins</span><strong>{{ wins }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-chip" [class.bb-chip--active]="colorCount === 4" (click)="setColors(4)">4</button>
          <button type="button" class="bb-chip" [class.bb-chip--active]="colorCount === 5" (click)="setColors(5)">5</button>
          <button type="button" class="bb-chip" [class.bb-chip--active]="colorCount === 6" (click)="setColors(6)">6</button>
        </div>
      </div>

      <div class="tubes-wrap">
        <div class="tubes" role="group" aria-label="Color tubes">
          @for (tube of tubes; track $index; let i = $index) {
            <button
              type="button"
              class="tube"
              [class.selected]="selected === i"
              [class.pure]="isPure(tube)"
              [disabled]="won"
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

        @if (won) {
          <app-game-overlay
            eyebrow="Tubes sorted"
            [title]="moves + ' moves'"
            [detail]="colorCount + ' pure colors separated cleanly.'"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="newPuzzle()">Next pour</button>
          </app-game-overlay>
        }
      </div>

      <div class="toy-actions" style="justify-content: center">
        <button type="button" class="bb-btn bb-btn--ghost" (click)="undo()" [disabled]="!canUndo || won">Undo</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="resetSame()" [disabled]="!canUndo || won">Reset</button>
        <button type="button" class="bb-btn" (click)="newPuzzle()">New pour</button>
      </div>
      <p class="toy-hint" aria-live="polite">{{ message }}</p>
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
        gap: 1rem;
      }
      .tubes-wrap {
        position: relative;
        border-radius: 22px;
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
        padding: 0.35rem;
        border: 2px solid transparent;
        border-radius: 999px;
        background: var(--bb-white);
        cursor: pointer;
        transition: border-color 140ms var(--bb-ease), box-shadow 140ms var(--bb-ease), transform 140ms var(--bb-ease);
        touch-action: manipulation;
      }
      .tube:hover:not(:disabled) {
        transform: translateY(-2px);
      }
      .tube:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
      .tube.selected {
        border-color: var(--bb-navy);
        transform: translateY(-4px);
        box-shadow: var(--bb-focus);
      }
      .tube.pure {
        border-color: rgba(31, 77, 58, 0.35);
      }
      .glass {
        width: 42px;
        height: 146px;
        border-radius: 0 0 20px 20px;
        border: 2px solid var(--bb-navy);
        border-top: 0;
        display: flex;
        flex-direction: column-reverse;
        overflow: hidden;
        background: rgba(255, 255, 255, 0.78);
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
  private readonly sound = inject(SoundService);

  colorCount: 4 | 5 | 6 = 4;
  tubes: string[][] = [];
  private initialTubes: string[][] = [];
  private history: string[][][] = [];
  selected: number | null = null;
  moves = 0;
  wins = 0;
  won = false;
  newRecord = false;
  best = this.progress.getBest(TOY_ID) ?? 0;
  message = 'Pour until each tube is one color.';

  constructor() {
    this.newPuzzle();
  }

  get canUndo(): boolean {
    return this.history.length > 0;
  }

  setColors(n: 4 | 5 | 6): void {
    if (this.colorCount === n) return;
    this.colorCount = n;
    this.newPuzzle();
  }

  isPure(tube: string[]): boolean {
    return tube.length === CAP && tube.every((c) => c === tube[0]);
  }

  pick(index: number): void {
    if (this.won) return;
    if (this.selected === null) {
      if (!this.tubes[index]?.length) return;
      this.selected = index;
      this.sound.click();
      this.message = 'Select a tube to pour into.';
      return;
    }
    if (this.selected === index) {
      this.selected = null;
      this.message = 'Pour until each tube is one color.';
      return;
    }
    const moved = this.pour(this.selected, index);
    this.selected = null;
    if (!moved) {
      this.sound.bad();
      this.message = 'Colors must match (or pour into an empty tube).';
      return;
    }
    this.moves += 1;
    this.sound.pop(540);
    if (this.isWon()) {
      this.won = true;
      this.wins += 1;
      this.message = `Sorted in ${this.moves} moves!`;
      this.newRecord = this.progress.reportScore(TOY_ID, this.wins, 'high');
      if (this.newRecord) this.best = this.wins;
      this.sound.chime();
    } else {
      this.message = 'Pour until each tube is one color.';
    }
  }

  undo(): void {
    if (!this.history.length || this.won) return;
    const prev = this.history[this.history.length - 1]!;
    this.history = this.history.slice(0, -1);
    this.tubes = prev.map((t) => [...t]);
    this.selected = null;
    this.moves = Math.max(0, this.moves - 1);
    this.sound.click();
  }

  resetSame(): void {
    this.tubes = this.initialTubes.map((t) => [...t]);
    this.history = [];
    this.selected = null;
    this.moves = 0;
    this.won = false;
    this.newRecord = false;
    this.message = 'Puzzle reset.';
  }

  newPuzzle(): void {
    const colors = PALETTE.slice(0, this.colorCount);
    const pool = colors.flatMap((c) => Array(CAP).fill(c));
    do {
      for (let i = pool.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j]!, pool[i]!];
      }
      this.tubes = [
        ...Array.from({ length: this.colorCount }, (_, i) => pool.slice(i * CAP, (i + 1) * CAP)),
        [],
        [],
      ];
    } while (this.isWon());
    this.initialTubes = this.tubes.map((t) => [...t]);
    this.history = [];
    this.selected = null;
    this.moves = 0;
    this.won = false;
    this.newRecord = false;
    this.message = 'Pour until each tube is one color.';
  }

  private pour(from: number, to: number): boolean {
    const src = this.tubes[from]!;
    const dst = this.tubes[to]!;
    if (!src.length || dst.length >= CAP) return false;
    const color = src[src.length - 1]!;
    if (dst.length && dst[dst.length - 1] !== color) return false;
    this.history = [...this.history.slice(-30), this.tubes.map((t) => [...t])];
    const nextSrc = [...src];
    const nextDst = [...dst];
    while (nextSrc.length && nextSrc[nextSrc.length - 1] === color && nextDst.length < CAP) {
      nextDst.push(nextSrc.pop()!);
    }
    this.tubes = this.tubes.map((t, idx) => (idx === from ? nextSrc : idx === to ? nextDst : [...t]));
    return true;
  }

  private isWon(): boolean {
    return this.tubes.every((tube) => !tube.length || this.isPure(tube));
  }
}
