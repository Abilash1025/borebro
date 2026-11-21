import { Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-typing-dash-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid stats">
        <div class="toy-stat"><span>Time</span><strong>{{ timeLeft }}s</strong></div>
        <div class="toy-stat"><span>WPM</span><strong>{{ wpm }}</strong></div>
        <div class="toy-stat"><span>Accuracy</span><strong>{{ accuracy }}%</strong></div>
        <div class="toy-stat"><span>Best WPM</span><strong>{{ bestWpm }}</strong></div>
      </div>

      <div class="prompt" aria-live="polite">
        @for (ch of promptChars; track $index) {
          <span
            [class.ok]="$index < typed.length && typed[$index] === ch"
            [class.bad]="$index < typed.length && typed[$index] !== ch"
            [class.cursor]="$index === typed.length"
          >{{ ch }}</span>
        }
      </div>

      <label class="toy-field">
        Type here
        <input
          type="text"
          class="bb-input"
          [(ngModel)]="typed"
          (ngModelChange)="onType()"
          [disabled]="!running"
          placeholder="Start the run, then type the line…"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
        />
      </label>

      <div class="toy-actions">
        <button type="button" class="bb-btn" (click)="start()">
          {{ running ? 'Restart 45s' : 'Start 45s dash' }}
        </button>
      </div>
      <p class="toy-hint" aria-live="polite">{{ status }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 560px;
        margin-inline: auto;
      }
      .stats {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
      .prompt {
        min-height: 5rem;
        padding: 1.1rem 1.15rem;
        background: var(--bb-white);
        border: 1px solid var(--bb-line);
        border-radius: 18px;
        font-family: var(--bb-font-display);
        font-size: clamp(1.35rem, 3.2vw, 1.85rem);
        line-height: 1.4;
        box-shadow: var(--bb-shadow-soft);
      }
      .prompt span {
        color: rgba(11, 31, 58, 0.28);
      }
      .prompt .ok {
        color: var(--bb-navy);
      }
      .prompt .bad {
        color: #8a1f1f;
        background: rgba(138, 31, 31, 0.08);
        border-radius: 3px;
      }
      .prompt .cursor {
        border-bottom: 2px solid var(--bb-navy);
      }
      @media (max-width: 640px) {
        .stats {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    `,
  ],
})
export class TypingDashToy implements OnDestroy {
  private readonly lines = [
    'borebro believes boredom is a feature not a bug',
    'tap something dumb and feel mysteriously better',
    'swiss manners boutique quiet tiny chaos machines',
    'the letter b remains chronically unimpressed',
    'open a toy close a tab reclaim five soft minutes',
  ];

  prompt = this.lines[0]!;
  typed = '';
  timeLeft = 45;
  running = false;
  status = 'Ready when you are.';
  private startedAt = 0;
  private correctChars = 0;
  private totalTyped = 0;
  private timer?: ReturnType<typeof setInterval>;
  bestWpm = Number(localStorage.getItem('bb-typing-best') ?? 0);

  get promptChars(): string[] {
    return this.prompt.split('');
  }

  get wpm(): number {
    if (!this.startedAt) return 0;
    const minutes = Math.max(0.01, (Date.now() - this.startedAt) / 60000);
    return Math.round(this.correctChars / 5 / minutes);
  }

  get accuracy(): number {
    if (!this.totalTyped) return 100;
    return Math.max(0, Math.round((this.correctChars / this.totalTyped) * 100));
  }

  start(): void {
    this.stop();
    this.prompt = this.lines[Math.floor(Math.random() * this.lines.length)]!;
    this.typed = '';
    this.timeLeft = 45;
    this.running = true;
    this.startedAt = Date.now();
    this.correctChars = 0;
    this.totalTyped = 0;
    this.status = 'Type the line. Ghost text keeps you honest.';
    this.timer = setInterval(() => {
      this.timeLeft -= 1;
      if (this.timeLeft <= 0) this.finish();
    }, 1000);
  }

  onType(): void {
    if (!this.running) return;
    this.totalTyped = this.typed.length;
    let correct = 0;
    for (let i = 0; i < this.typed.length; i++) {
      if (this.typed[i] === this.prompt[i]) correct += 1;
    }
    this.correctChars = correct;
    if (this.typed === this.prompt) {
      this.correctChars += 8;
      this.nextLine();
    }
  }

  ngOnDestroy(): void {
    this.stop();
  }

  private nextLine(): void {
    this.prompt = this.lines[Math.floor(Math.random() * this.lines.length)]!;
    this.typed = '';
    this.status = 'Clean line. Keep going.';
  }

  private finish(): void {
    this.running = false;
    this.stop();
    if (this.wpm > this.bestWpm) {
      this.bestWpm = this.wpm;
      localStorage.setItem('bb-typing-best', String(this.bestWpm));
    }
    this.status = `Dash complete · ${this.wpm} WPM · ${this.accuracy}% accuracy`;
  }

  private stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }
}
