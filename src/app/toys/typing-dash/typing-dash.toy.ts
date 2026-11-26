import { Component, ElementRef, OnDestroy, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'typing-dash';

const LINES = [
  'borebro believes boredom is a feature not a bug',
  'tap something small and feel mysteriously better',
  'swiss manners boutique quiet tiny chaos machines',
  'open a toy close a tab reclaim five soft minutes',
  'clean desks make room for better accidents',
  'every sprint starts with one honest keystroke',
  'coffee cools faster when you watch the inbox',
  'a tidy puzzle beats doomscrolling every afternoon',
  'sharp tools stay calm under mild deadline pressure',
  'measure twice type fast fix nothing later',
  'rain on the window makes every keyboard sound wiser',
  'small steady progress beats grand unfinished plans',
  'half of clarity is knowing what to ignore today',
  'pocket games save meetings from feeling endless',
  'good rhythms turn messy tasks into smooth laps',
  'breathe out drop your shoulders keep your pace',
  'pixel by pixel the empty canvas earns its frame',
  'steady hands win sprints faster than frantic bursts',
  'clear the stack sip some water check the clock',
  'short breaks reset focus better than extra tabs',
];

@Component({
  selector: 'app-typing-dash-toy',
  standalone: true,
  imports: [FormsModule, GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid stats">
        <div class="toy-stat"><span>Time</span><strong>{{ timeLeft }}s</strong></div>
        <div class="toy-stat"><span>WPM</span><strong>{{ wpm }}</strong></div>
        <div class="toy-stat"><span>Accuracy</span><strong>{{ accuracy }}%</strong></div>
        <div class="toy-stat"><span>Best WPM</span><strong>{{ bestWpm }}</strong></div>
      </div>

      <div class="stage-wrap">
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
            #typeInput
            type="text"
            class="bb-input"
            [(ngModel)]="typed"
            (ngModelChange)="onType()"
            [disabled]="!running"
            placeholder="Start the dash, then type the line…"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
          />
        </label>

        @if (ended) {
          <app-game-overlay
            eyebrow="45s dash complete"
            [title]="wpm + ' WPM'"
            [detail]="accuracy + '% accuracy · ' + linesCompleted + ' lines cleared.'"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="start()">Dash again</button>
          </app-game-overlay>
        }
      </div>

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
      .stage-wrap {
        position: relative;
        display: grid;
        gap: 0.75rem;
        border-radius: 18px;
      }
      .prompt {
        min-height: 5rem;
        padding: 1.1rem 1.15rem;
        background: var(--bb-white);
        border: 1px solid var(--bb-line);
        border-radius: 18px;
        font-family: var(--bb-font-display);
        font-size: clamp(1.3rem, 3.2vw, 1.8rem);
        line-height: 1.45;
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
        background: rgba(138, 31, 31, 0.1);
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
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);
  @ViewChild('typeInput') typeInput?: ElementRef<HTMLInputElement>;

  prompt = LINES[0]!;
  typed = '';
  timeLeft = 45;
  running = false;
  ended = false;
  newRecord = false;
  linesCompleted = 0;
  status = 'Ready when you are.';

  private startedAt = 0;
  private finishedAt = 0;
  private completedCorrect = 0;
  private lineCorrect = 0;
  private keystrokes = 0;
  private mistakes = 0;
  private prevLength = 0;
  private timer?: ReturnType<typeof setInterval>;
  private focusTimer?: ReturnType<typeof setTimeout>;
  bestWpm =
    this.progress.getBest(TOY_ID, {
      label: 'Best speed',
      better: 'high',
      unit: 'wpm',
      legacyKey: 'bb-typing-best',
    }) ?? 0;

  get promptChars(): string[] {
    return this.prompt.split('');
  }

  get wpm(): number {
    if (!this.startedAt) return 0;
    const end = this.ended && this.finishedAt ? this.finishedAt : Date.now();
    const minutes = Math.max(0.05, (end - this.startedAt) / 60_000);
    const totalCorrect = this.completedCorrect + this.lineCorrect;
    return Math.round(totalCorrect / 5 / minutes);
  }

  get accuracy(): number {
    if (!this.keystrokes) return 100;
    return Math.max(0, Math.round(((this.keystrokes - this.mistakes) / this.keystrokes) * 100));
  }

  start(): void {
    this.stop();
    this.prompt = this.pickNextLine('');
    this.typed = '';
    this.timeLeft = 45;
    this.running = true;
    this.ended = false;
    this.newRecord = false;
    this.linesCompleted = 0;
    this.startedAt = Date.now();
    this.finishedAt = 0;
    this.completedCorrect = 0;
    this.lineCorrect = 0;
    this.keystrokes = 0;
    this.mistakes = 0;
    this.prevLength = 0;
    this.status = 'Type the line accurately — new lines chain automatically.';
    this.timer = setInterval(() => {
      this.timeLeft -= 1;
      if (this.timeLeft <= 0) this.finish();
    }, 1000);
    this.focusTimer = setTimeout(() => this.typeInput?.nativeElement.focus(), 40);
  }

  onType(): void {
    if (!this.running) return;
    if (this.typed.length > this.prevLength) {
      for (let idx = this.prevLength; idx < this.typed.length; idx++) {
        this.keystrokes += 1;
        if (this.typed[idx] !== this.prompt[idx]) this.mistakes += 1;
      }
    }
    this.prevLength = this.typed.length;

    let correct = 0;
    for (let i = 0; i < this.typed.length; i++) {
      if (this.typed[i] === this.prompt[i]) correct += 1;
    }
    this.lineCorrect = correct;

    if (this.typed === this.prompt) {
      this.completedCorrect += this.prompt.length + 1;
      this.lineCorrect = 0;
      this.prevLength = 0;
      this.linesCompleted += 1;
      this.sound.good();
      this.prompt = this.pickNextLine(this.prompt);
      this.typed = '';
      this.status = `Line ${this.linesCompleted} cleared — keep going!`;
    }
  }

  ngOnDestroy(): void {
    this.stop();
  }

  private pickNextLine(current: string): string {
    const pool = LINES.filter((line) => line !== current);
    return pool[Math.floor(Math.random() * pool.length)] ?? LINES[0]!;
  }

  private finish(): void {
    this.running = false;
    this.ended = true;
    this.finishedAt = Date.now();
    this.stop();
    const score = this.wpm;
    this.newRecord = this.progress.reportScore(TOY_ID, score, 'high');
    if (this.newRecord) this.bestWpm = score;
    this.sound.chime();
    this.status = `Dash complete · ${score} WPM · ${this.accuracy}% accuracy`;
  }

  private stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
    if (this.focusTimer) {
      clearTimeout(this.focusTimer);
      this.focusTimer = undefined;
    }
  }
}
