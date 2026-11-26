import { Component, HostListener, OnDestroy, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { isTypingTarget } from '../../shared/swipe.directive';

const TOY_ID = 'reaction-lab';

type Phase = 'idle' | 'wait' | 'go' | 'result' | 'early';

@Component({
  selector: 'app-reaction-lab-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid">
        <div class="toy-stat"><span>Last</span><strong>{{ lastMs != null ? lastMs + ' ms' : '—' }}</strong></div>
        <div class="toy-stat"><span>Best</span><strong>{{ bestMs != null ? bestMs + ' ms' : '—' }}</strong></div>
        <div class="toy-stat"><span>Avg ({{ samples.length }})</span><strong>{{ avgMs != null ? avgMs + ' ms' : '—' }}</strong></div>
      </div>

      <button
        type="button"
        class="pad"
        [class.wait]="phase === 'wait'"
        [class.go]="phase === 'go'"
        [class.early]="phase === 'early'"
        [class.result]="phase === 'result'"
        (pointerdown)="onPad($event)"
        [attr.aria-label]="label"
      >
        <span class="pad__eyebrow">{{ label }}</span>
        @if (phase === 'result' && lastMs != null) {
          <strong>{{ lastMs }} ms</strong>
          <em>{{ rating }} · Tap or Space for next</em>
        } @else if (phase === 'early') {
          <strong>Too soon</strong>
          <em>Tap or Space to retry</em>
        } @else if (phase === 'go') {
          <strong>NOW!</strong>
        } @else if (phase === 'wait') {
          <strong>…</strong>
          <em>Hold steady…</em>
        } @else {
          <strong>Ready</strong>
          <em>Tap anywhere or press Space</em>
        }
      </button>

      @if (samples.length) {
        <div class="history" aria-label="Recent times">
          @for (ms of recentTrail; track $index) {
            <span class="chip bb-mono">{{ ms }}ms</span>
          }
        </div>
      }

      <div class="toy-actions">
        <button type="button" class="bb-btn" (click)="arm()" [disabled]="phase === 'wait' || phase === 'go'">
          {{ phase === 'result' || phase === 'early' ? 'Next trial' : 'Start trial' }}
        </button>
        @if (samples.length) {
          <button type="button" class="bb-btn bb-btn--ghost" (click)="clearSamples()">Clear avg</button>
        }
      </div>
      <p class="toy-hint">Wait for navy, then tap or press Space as fast as you can.</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 480px;
        margin-inline: auto;
      }
      .pad {
        width: 100%;
        min-height: min(42vh, 260px);
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background:
          radial-gradient(circle at 20% 10%, rgba(11, 31, 58, 0.06), transparent 45%),
          var(--bb-white);
        color: var(--bb-navy);
        display: grid;
        place-content: center;
        gap: 0.35rem;
        cursor: pointer;
        transition: background 140ms var(--bb-ease), color 140ms var(--bb-ease), transform 120ms var(--bb-ease);
        touch-action: manipulation;
        box-shadow: var(--bb-shadow-soft);
      }
      .pad:active {
        transform: scale(0.985);
      }
      .pad.wait {
        background: var(--bb-bg-deep);
        color: var(--bb-muted);
      }
      .pad.go {
        background: var(--bb-navy);
        color: var(--bb-white);
        animation: flash-in 140ms var(--bb-ease) both;
      }
      .pad.early {
        background: #f3e4de;
        border-color: #c9a090;
      }
      .pad.result {
        background:
          radial-gradient(circle at 80% 20%, rgba(31, 77, 58, 0.1), transparent 40%),
          var(--bb-panel);
      }
      .pad__eyebrow {
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        font-size: 0.72rem;
        opacity: 0.75;
      }
      .pad strong {
        font-family: var(--bb-font-display);
        font-size: clamp(2.1rem, 9vw, 3rem);
        font-weight: 600;
        line-height: 1;
      }
      .pad em {
        font-style: normal;
        font-size: 0.9rem;
        font-weight: 550;
        opacity: 0.72;
      }
      .history {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
      }
      .chip {
        padding: 0.25rem 0.55rem;
        border-radius: 999px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        color: var(--bb-ink);
        font-size: 0.78rem;
        font-weight: 600;
      }
      @keyframes flash-in {
        from { transform: scale(0.98); filter: brightness(1.15); }
        to { transform: scale(1); filter: none; }
      }
    `,
  ],
})
export class ReactionLabToy implements OnDestroy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  phase: Phase = 'idle';
  lastMs: number | null = null;
  bestMs: number | null = this.progress.getBest(TOY_ID, {
    label: 'Fastest',
    better: 'low',
    unit: 'ms',
    legacyKey: 'bb-reaction-best',
  });
  samples: number[] = [];
  private startAt = 0;
  private armTimer?: ReturnType<typeof setTimeout>;

  get avgMs(): number | null {
    if (!this.samples.length) return null;
    return Math.round(this.samples.reduce((a, b) => a + b, 0) / this.samples.length);
  }

  get recentTrail(): number[] {
    return this.samples.slice(-6).reverse();
  }

  get rating(): string {
    const ms = this.lastMs ?? 999;
    if (ms < 190) return 'Lightning reflex';
    if (ms < 240) return 'Razor sharp';
    if (ms < 300) return 'Quick hands';
    if (ms < 380) return 'Solid pace';
    return 'Warm-up';
  }

  get label(): string {
    switch (this.phase) {
      case 'idle':
        return 'Tap to begin';
      case 'wait':
        return 'Wait for navy…';
      case 'go':
        return 'Click!';
      case 'early':
        return 'Too early';
      case 'result':
        return 'Result';
      default: {
        const exhaustive: never = this.phase;
        return exhaustive;
      }
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === ' ' || event.code === 'Space' || event.key === 'Enter') {
      event.preventDefault();
      this.handleTrigger();
    }
  }

  ngOnDestroy(): void {
    if (this.armTimer) clearTimeout(this.armTimer);
  }

  arm(): void {
    if (this.armTimer) clearTimeout(this.armTimer);
    this.phase = 'wait';
    this.armTimer = setTimeout(() => {
      this.phase = 'go';
      this.startAt = performance.now();
    }, 1100 + Math.random() * 2300);
  }

  onPad(event: Event): void {
    event.preventDefault();
    this.handleTrigger();
  }

  clearSamples(): void {
    this.samples = [];
    this.lastMs = null;
  }

  private handleTrigger(): void {
    if (this.phase === 'idle' || this.phase === 'result' || this.phase === 'early') {
      this.arm();
      return;
    }
    if (this.phase === 'wait') {
      if (this.armTimer) clearTimeout(this.armTimer);
      this.phase = 'early';
      this.sound.bad();
      return;
    }
    if (this.phase !== 'go') return;
    const ms = Math.max(1, Math.round(performance.now() - this.startAt));
    this.lastMs = ms;
    this.samples = [...this.samples, ms].slice(-12);
    if (this.progress.reportScore(TOY_ID, ms, 'low')) {
      this.bestMs = ms;
      this.sound.chime();
    } else {
      this.sound.good();
    }
    this.phase = 'result';
  }
}
