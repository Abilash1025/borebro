import { Component, OnDestroy, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';

const TOY_ID = 'mole-mash';

@Component({
  selector: 'app-mole-mash-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Score</span><strong>{{ score }}</strong></div>
          <div class="toy-stat"><span>Time</span><strong>{{ timeLeft }}s</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn" (click)="start()">
            {{ running ? 'Restart' : 'Start 30s' }}
          </button>
        </div>
      </div>

      <div class="field" role="group" aria-label="Mole field">
        @for (up of holes; track $index; let i = $index) {
          <button
            type="button"
            class="hole"
            [class.up]="up"
            [disabled]="!running"
            (click)="whack(i)"
            [attr.aria-label]="up ? 'Mole up — whack' : 'Empty hole'"
          >
            <span class="mole" aria-hidden="true"></span>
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
      .field {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.7rem;
        padding: 0.9rem;
        border-radius: 22px;
        background:
          radial-gradient(circle at 50% 0%, rgba(11, 31, 58, 0.06), transparent 50%),
          var(--bb-bg-deep);
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow-soft);
      }
      .hole {
        aspect-ratio: 1;
        border-radius: 50%;
        border: 2px solid rgba(11, 31, 58, 0.16);
        background:
          radial-gradient(circle at 50% 62%, var(--bb-ink-soft) 0%, var(--bb-navy) 72%, #132744 100%);
        overflow: hidden;
        cursor: pointer;
        position: relative;
        touch-action: manipulation;
        box-shadow: inset 0 8px 14px rgba(11, 31, 58, 0.28);
      }
      .hole:disabled {
        cursor: default;
        opacity: 0.85;
      }
      .hole:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
      .mole {
        position: absolute;
        left: 50%;
        bottom: -55%;
        width: 52%;
        height: 52%;
        transform: translateX(-50%);
        border-radius: 50% 50% 42% 42%;
        background:
          radial-gradient(circle at 35% 30%, var(--bb-panel), var(--bb-butter) 55%, #c9bda8);
        box-shadow: 0 4px 0 rgba(11, 31, 58, 0.22);
        transition: bottom 140ms var(--bb-ease);
      }
      .mole::before,
      .mole::after {
        content: '';
        position: absolute;
        top: 38%;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--bb-navy);
      }
      .mole::before { left: 28%; }
      .mole::after { right: 28%; }
      .hole.up .mole {
        bottom: 16%;
      }
    `,
  ],
})
export class MoleMashToy implements OnDestroy {
  private readonly progress = inject(ProgressService);
  holes = Array(9).fill(false) as boolean[];
  score = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  timeLeft = 30;
  running = false;
  message = 'Whack moles when they pop up.';
  private clock?: ReturnType<typeof setInterval>;
  private pops?: ReturnType<typeof setInterval>;

  ngOnDestroy(): void {
    this.stop();
  }

  start(): void {
    this.stop();
    this.score = 0;
    this.timeLeft = 30;
    this.running = true;
    this.holes = Array(9).fill(false);
    this.message = 'Go.';
    this.clock = setInterval(() => {
      this.timeLeft -= 1;
      if (this.timeLeft <= 0) this.end();
    }, 1000);
    this.pops = setInterval(() => this.spawn(), 700);
  }

  whack(index: number): void {
    if (!this.running || !this.holes[index]) return;
    this.holes = this.holes.map((up, i) => (i === index ? false : up));
    this.score += 1;
  }

  private spawn(): void {
    if (!this.running) return;
    const next = Array(9).fill(false) as boolean[];
    next[Math.floor(Math.random() * 9)] = true;
    if (Math.random() > 0.65) next[Math.floor(Math.random() * 9)] = true;
    this.holes = next;
  }

  private end(): void {
    this.running = false;
    this.stop();
    this.holes = Array(9).fill(false);
    this.message = `Time. Score ${this.score}.`;
    if (this.progress.reportScore(TOY_ID, this.score, 'high')) {
      this.best = this.score;
    }
  }

  private stop(): void {
    if (this.clock) clearInterval(this.clock);
    if (this.pops) clearInterval(this.pops);
    this.clock = undefined;
    this.pops = undefined;
  }
}
