import { Component, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';

const TOY_ID = 'higher-lower';

@Component({
  selector: 'app-higher-lower-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid">
        <div class="toy-stat"><span>Streak</span><strong>{{ streak }}</strong></div>
        <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
        <div class="toy-stat"><span>Rounds</span><strong>{{ rounds }}</strong></div>
      </div>

      <div class="card toy-panel toy-panel--flat">
        <p class="eyebrow">Current</p>
        <strong class="number">{{ current }}</strong>
        <p class="msg">{{ message }}</p>
      </div>

      <div class="toy-actions">
        <button type="button" class="bb-btn" [disabled]="ended" (click)="guess('lower')">Lower</button>
        <button type="button" class="bb-btn" [disabled]="ended" (click)="guess('higher')">Higher</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="restart()">New run</button>
      </div>
      <p class="toy-hint">Guess whether the next number (1–100) is higher or lower.</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 420px;
        margin-inline: auto;
      }
      .card {
        text-align: center;
        padding: 1.45rem 1.2rem;
      }
      .eyebrow {
        margin: 0;
        font-size: 0.7rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 700;
      }
      .number {
        display: block;
        margin: 0.35rem 0;
        font-family: var(--bb-font-display);
        font-size: clamp(3rem, 12vw, 4.4rem);
        line-height: 1;
        color: var(--bb-navy);
        font-weight: 600;
      }
      .msg {
        margin: 0;
        color: var(--bb-muted);
        font-weight: 550;
        min-height: 1.4em;
      }
      .toy-actions {
        justify-content: center;
      }
      @media (max-width: 420px) {
        .toy-actions .bb-btn {
          flex: 1 1 calc(50% - 0.5rem);
        }
        .toy-actions .bb-btn--ghost {
          flex: 1 1 100%;
        }
      }
    `,
  ],
})
export class HigherLowerToy {
  private readonly progress = inject(ProgressService);
  current = this.rand();
  streak = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  rounds = 0;
  ended = false;
  message = 'Will the next number be higher or lower?';

  guess(dir: 'higher' | 'lower'): void {
    if (this.ended) return;
    let next = this.rand();
    while (next === this.current) next = this.rand();
    const ok = dir === 'higher' ? next > this.current : next < this.current;
    this.rounds += 1;
    if (ok) {
      this.streak += 1;
      this.message = `${next} — correct.`;
      if (this.progress.reportScore(TOY_ID, this.streak, 'high')) this.best = this.streak;
    } else {
      this.message = `${next} — streak over.`;
      this.ended = true;
    }
    this.current = next;
  }

  restart(): void {
    this.current = this.rand();
    this.streak = 0;
    this.ended = false;
    this.message = 'Will the next number be higher or lower?';
  }

  private rand(): number {
    return 1 + Math.floor(Math.random() * 100);
  }
}
