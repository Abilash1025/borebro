import { Component, ElementRef, OnDestroy, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'word-scramble';

const WORDS = [
  'desk', 'bored', 'crumb', 'navy', 'timer', 'snake', 'pixel', 'orbit', 'calm', 'spark',
  'quiet', 'click', 'panel', 'focus', 'draft', 'bloom', 'craft', 'amber', 'glide', 'pulse',
  'badge', 'flame', 'stone', 'cloud', 'prism', 'shift', 'frame', 'trace', 'latch', 'blend',
  'grain', 'frost', 'slate', 'crisp', 'spark', 'tempo', 'chord', 'quill', 'atlas', 'ember',
  'maple', 'river', 'shore', 'swift', 'trail', 'lemon', 'olive', 'melon', 'mocha', 'toast',
  'clock', 'chair', 'paper', 'stamp', 'notes', 'glass', 'plant', 'light', 'music', 'piano',
  'chess', 'logic', 'brain', 'guess', 'round', 'score', 'bonus', 'level', 'reset', 'speed',
  'flash', 'pilot', 'comet', 'lunar', 'solar', 'coral', 'pearl', 'cedar', 'birch', 'cliff',
  'ridge', 'brook', 'oasis', 'vapor', 'metal', 'laser', 'cyber', 'modal', 'input', 'route',
  'stack', 'queue', 'array', 'graph', 'cache', 'index', 'token',
];

@Component({
  selector: 'app-word-scramble-toy',
  standalone: true,
  imports: [FormsModule, GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid">
        <div class="toy-stat"><span>Score</span><strong>{{ score }}</strong></div>
        <div class="toy-stat"><span>Streak</span><strong>x{{ streak }}</strong></div>
        <div class="toy-stat"><span>Time</span><strong>{{ timeLeft }}s</strong></div>
        <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
      </div>

      <div class="stage-wrap">
        @if (running) {
          <div class="stage toy-panel">
            <div class="tiles" aria-label="Scrambled letters">
              @for (ch of scrambledChars; track $index) {
                <button type="button" class="tile" (click)="appendChar(ch)">{{ ch.toUpperCase() }}</button>
              }
            </div>
            @if (hintShown) {
              <p class="hint-pill">Starts with <strong>{{ secret[0].toUpperCase() }}</strong> · {{ secret.length }} letters</p>
            }
          </div>
          <form class="row" (submit)="$event.preventDefault(); submit()">
            <label class="toy-field grow">
              Your guess
              <input
                #guessInput
                class="bb-input"
                name="guess"
                [(ngModel)]="guess"
                autocomplete="off"
                autocapitalize="none"
                placeholder="Type or tap tiles…"
              />
            </label>
            <div class="toy-actions submit-row">
              <button type="submit" class="bb-btn">Submit</button>
              <button type="button" class="bb-btn bb-btn--ghost" (click)="revealHint()" [disabled]="hintShown">Hint</button>
              <button type="button" class="bb-btn bb-btn--ghost" (click)="skip()">Skip</button>
            </div>
          </form>
        } @else {
          <div class="stage toy-panel intro">
            <p class="scrambled muted">A · Z</p>
            <p class="toy-hint">Unscramble as many words as you can in 60 seconds.</p>
          </div>
          <div class="toy-actions" style="justify-content: center">
            <button type="button" class="bb-btn" (click)="start()">Start 60s run</button>
          </div>
        }

        @if (ended) {
          <app-game-overlay
            eyebrow="60s sprint over"
            [title]="score + ' pts'"
            [detail]="solved + ' words solved.'"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="start()">Play again</button>
          </app-game-overlay>
        }
      </div>
      <p class="toy-hint" aria-live="polite">{{ message }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 480px;
        margin-inline: auto;
      }
      .toy-hud--grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
      .stage-wrap {
        position: relative;
        display: grid;
        gap: 0.75rem;
      }
      .stage {
        display: grid;
        place-items: center;
        min-height: 148px;
        gap: 0.6rem;
        background:
          radial-gradient(circle at 50% 0%, rgba(11, 31, 58, 0.05), transparent 48%),
          var(--bb-bg-deep);
      }
      .tiles {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
        justify-content: center;
      }
      .tile {
        width: 2.8rem;
        height: 2.8rem;
        border-radius: 12px;
        border: 1px solid var(--bb-line-strong);
        background: var(--bb-white);
        color: var(--bb-navy);
        font-family: var(--bb-font-display);
        font-size: 1.45rem;
        font-weight: 700;
        cursor: pointer;
        box-shadow: var(--bb-shadow-soft);
        transition: transform 120ms var(--bb-ease), background 120ms var(--bb-ease);
      }
      .tile:hover {
        background: var(--bb-navy-soft);
        transform: translateY(-2px);
      }
      .tile:active {
        transform: scale(0.95);
      }
      .hint-pill {
        margin: 0;
        font-size: 0.8rem;
        color: var(--bb-muted);
      }
      .scrambled.muted {
        margin: 0;
        font-family: var(--bb-font-display);
        font-size: 2.2rem;
        color: var(--bb-navy);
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
      @media (max-width: 520px) {
        .toy-hud--grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .submit-row .bb-btn {
          flex: 1;
        }
      }
    `,
  ],
})
export class WordScrambleToy implements OnDestroy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);
  @ViewChild('guessInput') guessInput?: ElementRef<HTMLInputElement>;

  score = 0;
  streak = 0;
  solved = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  timeLeft = 60;
  running = false;
  ended = false;
  newRecord = false;
  hintShown = false;
  secret = '';
  scrambledChars: string[] = [];
  guess = '';
  message = '';
  private timer?: ReturnType<typeof setInterval>;
  private focusTimer?: ReturnType<typeof setTimeout>;
  private used = new Set<string>();

  ngOnDestroy(): void {
    this.clearTimers();
  }

  start(): void {
    this.score = 0;
    this.streak = 0;
    this.solved = 0;
    this.timeLeft = 60;
    this.running = true;
    this.ended = false;
    this.newRecord = false;
    this.used.clear();
    this.message = '';
    this.nextWord();
    this.clearTimers();
    this.timer = setInterval(() => {
      this.timeLeft -= 1;
      if (this.timeLeft <= 0) this.end();
    }, 1000);
    this.focusTimer = setTimeout(() => this.guessInput?.nativeElement.focus(), 40);
  }

  appendChar(ch: string): void {
    this.guess = `${this.guess}${ch}`;
    this.sound.click();
    this.guessInput?.nativeElement.focus();
  }

  revealHint(): void {
    if (!this.running || this.hintShown) return;
    this.hintShown = true;
    this.guess = this.secret[0];
    this.guessInput?.nativeElement.focus();
  }

  submit(): void {
    if (!this.running) return;
    if (this.guess.trim().toLowerCase() === this.secret) {
      this.streak += 1;
      this.solved += 1;
      const bonus = this.hintShown ? 0 : Math.min(10, this.streak * 2);
      const pts = this.secret.length * 2 + bonus;
      this.score += pts;
      this.sound.good();
      this.message = `+${pts} pts!`;
      this.nextWord();
    } else {
      this.streak = 0;
      this.sound.bad();
      this.message = 'Not quite — try again.';
    }
  }

  skip(): void {
    if (!this.running) return;
    this.streak = 0;
    this.message = `It was “${this.secret}”.`;
    this.nextWord();
  }

  private nextWord(): void {
    let pool = WORDS.filter((w) => !this.used.has(w));
    if (!pool.length) {
      this.used.clear();
      pool = WORDS;
    }
    this.secret = pool[Math.floor(Math.random() * pool.length)]!;
    this.used.add(this.secret);
    this.scrambledChars = this.shuffle(this.secret).split('');
    this.guess = '';
    this.hintShown = false;
  }

  private shuffle(word: string): string {
    if (new Set(word).size <= 1) return word;
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const chars = word.split('');
      for (let i = chars.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [chars[i], chars[j]] = [chars[j]!, chars[i]!];
      }
      const out = chars.join('');
      if (out !== word) return out;
    }
    return word.slice(1) + word[0];
  }

  private end(): void {
    this.running = false;
    this.ended = true;
    this.clearTimers();
    this.message = `Time. Score ${this.score}.`;
    this.newRecord = this.progress.reportScore(TOY_ID, this.score, 'high');
    if (this.newRecord) this.best = this.score;
    this.sound.chime();
  }

  private clearTimers(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
    if (this.focusTimer) clearTimeout(this.focusTimer);
    this.focusTimer = undefined;
  }
}
