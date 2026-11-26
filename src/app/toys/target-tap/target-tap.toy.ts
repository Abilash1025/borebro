import { Component, OnDestroy, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'target-tap';

interface Target {
  id: number;
  x: number; // %
  y: number; // %
  size: number; // px
  spawnedAt: number;
}

@Component({
  selector: 'app-target-tap-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid stats">
        <div class="toy-stat"><span>Score</span><strong>{{ score }}</strong></div>
        <div class="toy-stat"><span>Accuracy</span><strong>{{ accuracy }}%</strong></div>
        <div class="toy-stat"><span>Time</span><strong>{{ timeLeft }}s</strong></div>
        <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
      </div>

      <div class="arena" (pointerdown)="miss($event)">
        @if (running && target) {
          <button
            type="button"
            class="target"
            [style.left.%]="target.x"
            [style.top.%]="target.y"
            [style.width.px]="target.size"
            [style.height.px]="target.size"
            (pointerdown)="hit($event)"
            aria-label="Hit target"
          >
            <span class="ring"></span>
            <span class="bullseye"></span>
          </button>
        }

        @if (!running && !ended) {
          <app-game-overlay eyebrow="Target Lab" title="30s Aim Sprint" detail="Hit targets cleanly. Center bullseye scores double.">
            <button type="button" class="bb-btn" (click)="start(); $event.stopPropagation()">Start sprint</button>
          </app-game-overlay>
        }

        @if (ended) {
          <app-game-overlay
            eyebrow="Sprint complete"
            [title]="score + ' pts'"
            [detail]="hits + ' hits · ' + accuracy + '% accuracy' + (avgMs ? ' · ' + avgMs + 'ms avg' : '')"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="start(); $event.stopPropagation()">Run again</button>
          </app-game-overlay>
        }
      </div>

      <p class="toy-hint" aria-live="polite">{{ status }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 520px;
        margin-inline: auto;
      }
      .stats {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
      .arena {
        position: relative;
        min-height: min(50vh, 380px);
        height: min(54vh, 420px);
        border-radius: 22px;
        border: 1px solid var(--bb-line);
        background:
          radial-gradient(circle at 50% 50%, rgba(11, 31, 58, 0.04), transparent 65%),
          var(--bb-white);
        box-shadow: var(--bb-shadow-soft);
        overflow: hidden;
        cursor: crosshair;
        touch-action: manipulation;
        user-select: none;
      }
      .target {
        position: absolute;
        transform: translate(-50%, -50%);
        border: 0;
        padding: 0;
        border-radius: 50%;
        background: var(--bb-navy);
        display: grid;
        place-items: center;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(11, 31, 58, 0.22);
        animation: pop-target 130ms var(--bb-ease);
      }
      .ring {
        width: 64%;
        height: 64%;
        border-radius: 50%;
        border: 3px solid var(--bb-white);
        pointer-events: none;
      }
      .bullseye {
        position: absolute;
        width: 28%;
        height: 28%;
        border-radius: 50%;
        background: #60a5fa;
        pointer-events: none;
      }
      @keyframes pop-target {
        from { transform: translate(-50%, -50%) scale(0.6); }
        to { transform: translate(-50%, -50%) scale(1); }
      }
      @media (max-width: 640px) {
        .stats {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .arena {
          min-height: 300px;
          height: 340px;
        }
      }
    `,
  ],
})
export class TargetTapToy implements OnDestroy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  score = 0;
  hits = 0;
  misses = 0;
  streak = 0;
  timeLeft = 30;
  running = false;
  ended = false;
  newRecord = false;
  best = this.progress.getBest(TOY_ID) ?? 0;
  target: Target | null = null;
  status = 'Click targets quickly without missing.';
  private times: number[] = [];
  private nextId = 1;
  private clock?: ReturnType<typeof setInterval>;

  get accuracy(): number {
    const total = this.hits + this.misses;
    return total ? Math.round((this.hits / total) * 100) : 100;
  }

  get avgMs(): number | null {
    if (!this.times.length) return null;
    return Math.round(this.times.reduce((a, b) => a + b, 0) / this.times.length);
  }

  ngOnDestroy(): void {
    this.clearClock();
  }

  start(): void {
    this.clearClock();
    this.score = 0;
    this.hits = 0;
    this.misses = 0;
    this.streak = 0;
    this.times = [];
    this.timeLeft = 30;
    this.running = true;
    this.ended = false;
    this.newRecord = false;
    this.status = 'Go — stay accurate!';
    this.spawn();
    this.clock = setInterval(() => {
      this.timeLeft -= 1;
      if (this.timeLeft <= 0) this.finish();
    }, 1000);
  }

  hit(event: PointerEvent): void {
    event.stopPropagation();
    if (!this.running || !this.target) return;
    const btn = event.currentTarget as HTMLElement;
    const rect = btn.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);
    const bullseye = dist <= rect.width * 0.22;

    const ms = Math.round(performance.now() - this.target.spawnedAt);
    this.times.push(ms);
    this.hits += 1;
    this.streak += 1;
    const mult = 1 + Math.floor(this.streak / 5);
    const pts = (bullseye ? 20 : 10) * mult;
    this.score += pts;
    this.sound.pop(bullseye ? 660 : 480);
    this.status = bullseye ? `Bullseye! +${pts} (${ms}ms)` : `Hit +${pts} (${ms}ms)`;
    this.spawn();
  }

  miss(event: PointerEvent): void {
    if (!this.running) return;
    if ((event.target as HTMLElement).closest('.target')) return;
    this.misses += 1;
    this.streak = 0;
    this.score = Math.max(0, this.score - 5);
    this.sound.bad();
    this.status = 'Missed! Streak reset (-5)';
  }

  private spawn(): void {
    const size = Math.max(36, 60 - Math.min(20, this.hits * 0.7));
    this.target = {
      id: this.nextId++,
      x: 12 + Math.random() * 76,
      y: 14 + Math.random() * 72,
      size,
      spawnedAt: performance.now(),
    };
  }

  private finish(): void {
    this.running = false;
    this.ended = true;
    this.target = null;
    this.clearClock();
    this.newRecord = this.progress.reportScore(TOY_ID, this.score, 'high');
    if (this.newRecord) this.best = this.score;
    this.sound.chime();
    this.status = `Done · ${this.score} pts · ${this.accuracy}% accuracy.`;
  }

  private clearClock(): void {
    if (this.clock) {
      clearInterval(this.clock);
      this.clock = undefined;
    }
  }
}
