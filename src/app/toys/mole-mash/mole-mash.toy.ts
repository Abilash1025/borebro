import { Component, OnDestroy, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'mole-mash';

type MoleKind = 'empty' | 'normal' | 'golden';

@Component({
  selector: 'app-mole-mash-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Score</span><strong>{{ score }}</strong></div>
          <div class="toy-stat"><span>Streak</span><strong>x{{ streak }}</strong></div>
          <div class="toy-stat"><span>Time</span><strong>{{ timeLeft }}s</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn" (click)="start()">
            {{ running ? 'Restart' : 'Start 30s' }}
          </button>
        </div>
      </div>

      <div class="field-wrap">
        <div class="field" role="group" aria-label="Mole field">
          @for (kind of holes; track $index; let i = $index) {
            <button
              type="button"
              class="hole"
              [class.up]="kind !== 'empty'"
              [class.golden]="kind === 'golden'"
              [disabled]="!running"
              (pointerdown)="whack(i)"
              [attr.aria-label]="kind === 'golden' ? 'Golden mole — whack' : kind === 'normal' ? 'Mole up — whack' : 'Empty hole'"
            >
              <span class="mole" aria-hidden="true"></span>
            </button>
          }
        </div>

        @if (ended) {
          <app-game-overlay
            eyebrow="30s whack run"
            [title]="score + ' pts'"
            [detail]="hits + ' moles whacked · top multiplier x' + maxMult + '.'"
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
        max-width: 440px;
        margin-inline: auto;
      }
      .scores {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
      }
      .field-wrap {
        position: relative;
        border-radius: 22px;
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
        background: radial-gradient(circle at 50% 62%, var(--bb-ink-soft) 0%, var(--bb-navy) 72%, #132744 100%);
        overflow: hidden;
        cursor: pointer;
        position: relative;
        touch-action: manipulation;
        box-shadow: inset 0 8px 14px rgba(11, 31, 58, 0.28);
      }
      .hole:disabled {
        cursor: default;
        opacity: 0.88;
      }
      .hole:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
      .mole {
        position: absolute;
        left: 50%;
        bottom: -60%;
        width: 54%;
        height: 54%;
        transform: translateX(-50%);
        border-radius: 50% 50% 42% 42%;
        background: radial-gradient(circle at 35% 30%, #f5efe6, #d6c3a5 58%, #9a7d5c);
        box-shadow: 0 4px 0 rgba(11, 31, 58, 0.22);
        transition: bottom 120ms var(--bb-ease);
      }
      .hole.golden .mole {
        background: radial-gradient(circle at 35% 30%, #fef08a, #f59e0b 60%, #b45309);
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
      .mole::before { left: 26%; }
      .mole::after { right: 26%; }
      .hole.up .mole {
        bottom: 15%;
      }
    `,
  ],
})
export class MoleMashToy implements OnDestroy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  holes: MoleKind[] = Array(9).fill('empty');
  score = 0;
  streak = 1;
  maxMult = 1;
  hits = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  timeLeft = 30;
  running = false;
  ended = false;
  newRecord = false;
  message = 'Whack moles cleanly to build multipliers. Misses reset your streak.';
  private clock?: ReturnType<typeof setInterval>;
  private pops?: ReturnType<typeof setInterval>;
  private lastIndex = -1;

  ngOnDestroy(): void {
    this.stop();
  }

  start(): void {
    this.stop();
    this.score = 0;
    this.streak = 1;
    this.maxMult = 1;
    this.hits = 0;
    this.timeLeft = 30;
    this.running = true;
    this.ended = false;
    this.newRecord = false;
    this.holes = Array(9).fill('empty');
    this.message = 'Go — gold moles are worth 5×!';
    this.clock = setInterval(() => {
      this.timeLeft -= 1;
      if (this.timeLeft <= 0) this.end();
    }, 1000);
    this.spawn();
    this.pops = setInterval(() => this.spawn(), 650);
  }

  whack(index: number): void {
    if (!this.running) return;
    const kind = this.holes[index];
    if (kind === 'empty') {
      this.streak = 1;
      this.sound.bad();
      this.message = 'Missed — streak reset to x1.';
      return;
    }
    this.holes = this.holes.map((h, i) => (i === index ? 'empty' : h));
    this.hits += 1;
    const base = kind === 'golden' ? 5 : 1;
    const pts = base * this.streak;
    this.score += pts;
    this.streak = Math.min(5, this.streak + 1);
    if (this.streak > this.maxMult) this.maxMult = this.streak;
    if (kind === 'golden') {
      this.sound.good();
      this.message = `Golden mole! +${pts}`;
    } else {
      this.sound.pop(480 + this.streak * 40);
      this.message = `Whack! +${pts}`;
    }
  }

  private spawn(): void {
    if (!this.running) return;
    const next: MoleKind[] = Array(9).fill('empty');
    let idx = Math.floor(Math.random() * 9);
    if (idx === this.lastIndex) idx = (idx + 1 + Math.floor(Math.random() * 7)) % 9;
    this.lastIndex = idx;
    next[idx] = Math.random() > 0.85 ? 'golden' : 'normal';
    if (Math.random() > 0.6) {
      let second = Math.floor(Math.random() * 9);
      if (second === idx) second = (idx + 3) % 9;
      next[second] = 'normal';
    }
    this.holes = next;
  }

  private end(): void {
    this.running = false;
    this.ended = true;
    this.stop();
    this.holes = Array(9).fill('empty');
    this.message = `Time. Score ${this.score}.`;
    this.newRecord = this.progress.reportScore(TOY_ID, this.score, 'high');
    if (this.newRecord) this.best = this.score;
    this.sound.chime();
  }

  private stop(): void {
    if (this.clock) clearInterval(this.clock);
    if (this.pops) clearInterval(this.pops);
    this.clock = undefined;
    this.pops = undefined;
  }
}
