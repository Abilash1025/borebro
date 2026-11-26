import { Component, HostListener, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';
import { isTypingTarget } from '../../shared/swipe.directive';

const TOY_ID = 'higher-lower';

@Component({
  selector: 'app-higher-lower-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid">
        <div class="toy-stat"><span>Streak</span><strong>{{ streak }}</strong></div>
        <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
        <div class="toy-stat"><span>Rounds</span><strong>{{ rounds }}</strong></div>
      </div>

      <div class="card-wrap">
        <div class="card toy-panel toy-panel--flat">
          <p class="eyebrow">Current number (1–100)</p>
          <strong class="number">{{ current }}</strong>
          <p class="msg" aria-live="polite">{{ message }}</p>
        </div>

        @if (ended) {
          <app-game-overlay
            eyebrow="Streak ended"
            [title]="streak + ' in a row'"
            [detail]="'Rolled ' + current + '.'"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="restart()">New run</button>
          </app-game-overlay>
        }
      </div>

      @if (trail.length) {
        <div class="trail" aria-label="Number history">
          @for (item of trail; track $index) {
            <span>{{ item }}</span>
          }
        </div>
      }

      <div class="toy-actions">
        <button type="button" class="bb-btn" [disabled]="ended" (click)="guess('lower')">↓ Lower</button>
        <button type="button" class="bb-btn" [disabled]="ended" (click)="guess('higher')">↑ Higher</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="restart()">New run</button>
      </div>
      <p class="toy-hint">Tap buttons or press ↑ / ↓ keys.</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 420px;
        margin-inline: auto;
      }
      .card-wrap {
        position: relative;
        border-radius: 20px;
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
      .trail {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.35rem;
      }
      .trail span {
        padding: 0.25rem 0.5rem;
        border-radius: 999px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        color: var(--bb-ink);
        font-size: 0.78rem;
        font-weight: 600;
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
  private readonly sound = inject(SoundService);

  current = this.rand();
  streak = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  rounds = 0;
  ended = false;
  newRecord = false;
  trail: string[] = [];
  message = 'Will the next number be higher or lower?';

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (this.ended && event.key === 'Enter') {
      event.preventDefault();
      this.restart();
      return;
    }
    if (event.key === 'ArrowUp' || event.key === 'h' || event.key === 'H') {
      event.preventDefault();
      this.guess('higher');
    } else if (event.key === 'ArrowDown' || event.key === 'l' || event.key === 'L') {
      event.preventDefault();
      this.guess('lower');
    }
  }

  guess(dir: 'higher' | 'lower'): void {
    if (this.ended) return;
    let next = this.rand();
    while (next === this.current) next = this.rand();
    const ok = dir === 'higher' ? next > this.current : next < this.current;
    this.rounds += 1;
    this.trail = [...this.trail, `${this.current} → ${next}`].slice(-6);
    if (ok) {
      this.streak += 1;
      this.message = `${next} — correct!`;
      this.sound.good();
      if (this.progress.reportScore(TOY_ID, this.streak, 'high')) {
        this.best = this.streak;
        this.newRecord = true;
      }
    } else {
      this.message = `${next} — streak over.`;
      this.ended = true;
      this.sound.bad();
    }
    this.current = next;
  }

  restart(): void {
    this.current = this.rand();
    this.streak = 0;
    this.ended = false;
    this.newRecord = false;
    this.trail = [];
    this.message = 'Will the next number be higher or lower?';
  }

  private rand(): number {
    return 1 + Math.floor(Math.random() * 100);
  }
}
