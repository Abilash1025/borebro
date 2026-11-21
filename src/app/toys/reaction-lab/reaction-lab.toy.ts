import { Component, OnDestroy } from '@angular/core';

type Phase = 'idle' | 'wait' | 'go' | 'result' | 'early';

@Component({
  selector: 'app-reaction-lab-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid">
        <div class="toy-stat"><span>Last</span><strong>{{ lastMs != null ? lastMs + ' ms' : '—' }}</strong></div>
        <div class="toy-stat"><span>Best</span><strong>{{ bestMs != null ? bestMs + ' ms' : '—' }}</strong></div>
        <div class="toy-stat"><span>Avg</span><strong>{{ avgMs != null ? avgMs + ' ms' : '—' }}</strong></div>
      </div>

      <button
        type="button"
        class="pad"
        [class.wait]="phase === 'wait'"
        [class.go]="phase === 'go'"
        [class.early]="phase === 'early'"
        [class.result]="phase === 'result'"
        (click)="onPad()"
        [attr.aria-label]="label"
      >
        <span class="pad__eyebrow">{{ label }}</span>
        @if (phase === 'result' && lastMs != null) {
          <strong>{{ lastMs }} ms</strong>
          <em>Tap Start for another trial</em>
        } @else if (phase === 'early') {
          <strong>Too soon</strong>
          <em>Wait for the navy flash</em>
        } @else if (phase === 'go') {
          <strong>Now!</strong>
        } @else if (phase === 'wait') {
          <strong>…</strong>
        } @else {
          <strong>Ready</strong>
        }
      </button>

      <div class="toy-actions">
        <button type="button" class="bb-btn" (click)="arm()" [disabled]="phase === 'wait' || phase === 'go'">
          {{ phase === 'result' || phase === 'early' ? 'Try again' : 'Start trial' }}
        </button>
      </div>
      <p class="toy-hint">Wait for navy, then tap as fast as you can. Jumping early voids the trial.</p>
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
        transition: background 180ms var(--bb-ease), color 180ms var(--bb-ease), transform 140ms var(--bb-ease);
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
        animation: flash-in 160ms var(--bb-ease) both;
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
        opacity: 0.7;
      }
      @keyframes flash-in {
        from { transform: scale(0.98); filter: brightness(1.2); }
        to { transform: scale(1); filter: none; }
      }
    `,
  ],
})
export class ReactionLabToy implements OnDestroy {
  phase: Phase = 'idle';
  lastMs: number | null = null;
  bestMs: number | null = Number(localStorage.getItem('bb-reaction-best') || '') || null;
  samples: number[] = [];
  private startAt = 0;
  private armTimer?: ReturnType<typeof setTimeout>;

  get avgMs(): number | null {
    if (!this.samples.length) return null;
    return Math.round(this.samples.reduce((a, b) => a + b, 0) / this.samples.length);
  }

  get label(): string {
    switch (this.phase) {
      case 'idle':
        return 'Press start';
      case 'wait':
        return 'Wait for navy…';
      case 'go':
        return 'Click!';
      case 'early':
        return 'Too early';
      case 'result':
        return 'Result';
      default: {
        const _exhaustive: never = this.phase;
        return _exhaustive;
      }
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
    }, 1200 + Math.random() * 2200);
  }

  onPad(): void {
    if (this.phase === 'wait') {
      if (this.armTimer) clearTimeout(this.armTimer);
      this.phase = 'early';
      return;
    }
    if (this.phase !== 'go') return;
    const ms = Math.round(performance.now() - this.startAt);
    this.lastMs = ms;
    this.samples = [...this.samples, ms].slice(-12);
    if (this.bestMs === null || ms < this.bestMs) {
      this.bestMs = ms;
      localStorage.setItem('bb-reaction-best', String(ms));
    }
    this.phase = 'result';
  }
}
