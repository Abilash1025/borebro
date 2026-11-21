import { Component, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProgressService } from '../../core/progress.service';

const TOY_ID = 'word-scramble';
const WORDS = [
  'desk', 'bored', 'crumb', 'navy', 'timer', 'snake', 'pixel', 'orbit', 'calm', 'spark',
  'quiet', 'click', 'panel', 'focus', 'draft', 'bloom', 'craft', 'amber', 'glide', 'pulse',
];

@Component({
  selector: 'app-word-scramble-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid">
        <div class="toy-stat"><span>Score</span><strong>{{ score }}</strong></div>
        <div class="toy-stat"><span>Time</span><strong>{{ timeLeft }}s</strong></div>
        <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
      </div>

      @if (running) {
        <div class="stage toy-panel">
          <p class="scrambled">{{ scrambled }}</p>
        </div>
        <form class="row" (submit)="$event.preventDefault(); submit()">
          <label class="toy-field grow">
            Your guess
            <input class="bb-input" name="guess" [(ngModel)]="guess" autocomplete="off" autofocus />
          </label>
          <div class="toy-actions submit-row">
            <button type="submit" class="bb-btn">Go</button>
            <button type="button" class="bb-btn bb-btn--ghost" (click)="skip()">Skip</button>
          </div>
        </form>
      } @else {
        <div class="stage toy-panel intro">
          <p class="scrambled muted">?</p>
          <p class="toy-hint">Unscramble as many words as you can in 60 seconds.</p>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn" (click)="start()">Start run</button>
        </div>
      }
      <p class="toy-hint" aria-live="polite">{{ message }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 480px;
        margin-inline: auto;
      }
      .stage {
        display: grid;
        place-items: center;
        min-height: 148px;
        gap: 0.45rem;
        background:
          radial-gradient(circle at 50% 0%, rgba(11, 31, 58, 0.05), transparent 48%),
          var(--bb-bg-deep);
      }
      .scrambled {
        margin: 0;
        text-align: center;
        font-family: var(--bb-font-display);
        font-size: clamp(2.1rem, 7vw, 3.1rem);
        letter-spacing: 0.14em;
        color: var(--bb-navy);
        font-weight: 600;
      }
      .scrambled.muted {
        opacity: 0.35;
      }
      .row {
        display: grid;
        gap: 0.65rem;
      }
      .grow {
        width: 100%;
      }
      .submit-row {
        align-items: center;
      }
      @media (max-width: 420px) {
        .submit-row .bb-btn {
          flex: 1;
        }
      }
    `,
  ],
})
export class WordScrambleToy implements OnDestroy {
  private readonly progress = inject(ProgressService);
  score = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  timeLeft = 60;
  running = false;
  secret = '';
  scrambled = '';
  guess = '';
  message = '';
  private timer?: ReturnType<typeof setInterval>;

  ngOnDestroy(): void {
    this.clearTimer();
  }

  start(): void {
    this.score = 0;
    this.timeLeft = 60;
    this.running = true;
    this.message = '';
    this.nextWord();
    this.clearTimer();
    this.timer = setInterval(() => {
      this.timeLeft -= 1;
      if (this.timeLeft <= 0) this.end();
    }, 1000);
  }

  submit(): void {
    if (!this.running) return;
    if (this.guess.trim().toLowerCase() === this.secret) {
      this.score += this.secret.length;
      this.message = 'Yes.';
      this.nextWord();
    } else {
      this.message = 'Not quite.';
    }
  }

  skip(): void {
    if (!this.running) return;
    this.message = `It was “${this.secret}”.`;
    this.nextWord();
  }

  private nextWord(): void {
    this.secret = WORDS[Math.floor(Math.random() * WORDS.length)]!;
    this.scrambled = this.shuffle(this.secret);
    this.guess = '';
  }

  private shuffle(word: string): string {
    const chars = word.split('');
    for (let i = chars.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [chars[i], chars[j]] = [chars[j]!, chars[i]!];
    }
    const out = chars.join('');
    return out === word ? this.shuffle(word) : out;
  }

  private end(): void {
    this.running = false;
    this.clearTimer();
    this.message = `Time. Score ${this.score}.`;
    if (this.progress.reportScore(TOY_ID, this.score, 'high')) {
      this.best = this.score;
    }
  }

  private clearTimer(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }
}
