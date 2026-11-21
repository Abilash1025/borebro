import { Component } from '@angular/core';

type Phase = 'idle' | 'wait' | 'go' | 'result' | 'early';

@Component({
  selector: 'app-reaction-lab-toy',
  standalone: true,
  template: `
    <div class="toy-shell">
      <button type="button" class="pad" [class.wait]="phase === 'wait'" [class.go]="phase === 'go'" (click)="onPad()">
        <span>{{ label }}</span>
        @if (phase === 'result') {
          <strong>{{ lastMs }} ms</strong>
        }
      </button>
      <div class="toy-hud">
        <div class="toy-stat"><span>Last</span><strong>{{ lastMs ?? '—' }}</strong></div>
        <div class="toy-stat"><span>Best</span><strong>{{ bestMs ?? '—' }}</strong></div>
        <div class="toy-stat"><span>Avg</span><strong>{{ avgMs ?? '—' }}</strong></div>
      </div>
      <button type="button" class="bb-btn" (click)="arm()" [disabled]="phase === 'wait' || phase === 'go'">
        Start trial
      </button>
    </div>
  `,
  styles: [
    `
      .pad {
        width: 100%;
        min-height: min(42vh, 240px);
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-panel);
        color: var(--bb-navy);
        display: grid;
        place-content: center;
        gap: 0.35rem;
        cursor: pointer;
      }
      .pad.wait {
        background: var(--bb-bg-deep);
      }
      .pad.go {
        background: var(--bb-navy);
        color: var(--bb-white);
      }
      .pad span {
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        font-size: 0.84rem;
      }
      .pad strong {
        font-family: var(--bb-font-display);
        font-size: clamp(2rem, 8vw, 2.6rem);
      }
      .toy-hud {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.65rem;
      }
      @media (max-width: 520px) {
        .toy-hud {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class ReactionLabToy {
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
    if (this.phase === 'idle') return 'Press start';
    if (this.phase === 'wait') return 'Wait for navy…';
    if (this.phase === 'go') return 'Click!';
    if (this.phase === 'early') return 'Too early';
    return 'Result';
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
