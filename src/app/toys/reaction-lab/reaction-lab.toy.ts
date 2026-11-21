import { Component } from '@angular/core';

type Phase = 'idle' | 'wait' | 'go' | 'result' | 'early';

@Component({
  selector: 'app-reaction-lab-toy',
  standalone: true,
  template: `
    <div class="stage">
      <button type="button" class="pad" [class.wait]="phase === 'wait'" [class.go]="phase === 'go'" (click)="onPad()">
        <span>{{ label }}</span>
        @if (phase === 'result') {
          <strong>{{ lastMs }} ms</strong>
        }
      </button>
      <div class="stats">
        <div><span>Last</span><strong>{{ lastMs ?? '—' }}</strong></div>
        <div><span>Best</span><strong>{{ bestMs ?? '—' }}</strong></div>
        <div><span>Avg</span><strong>{{ avgMs ?? '—' }}</strong></div>
      </div>
      <button type="button" class="bb-btn" (click)="arm()" [disabled]="phase === 'wait' || phase === 'go'">Start trial</button>
    </div>
  `,
  styles: [
    `
      .stage {
        display: grid;
        gap: 0.9rem;
        justify-items: center;
      }
      .pad {
        width: min(420px, 100%);
        min-height: 220px;
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-panel);
        display: grid;
        place-content: center;
        gap: 0.4rem;
        cursor: pointer;
      }
      .pad.wait {
        background: #cfc6b4;
      }
      .pad.go {
        background: #141414;
        color: #f4f0e6;
      }
      .pad span {
        font-weight: 650;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        font-size: 0.85rem;
      }
      .pad strong {
        font-family: var(--bb-font-display);
        font-size: 2.4rem;
      }
      .stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.75rem;
        width: min(420px, 100%);
      }
      .stats span {
        display: block;
        font-size: 0.68rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 650;
      }
      .stats strong {
        font-family: var(--bb-font-display);
        font-size: 1.4rem;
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
    if (this.phase === 'wait') return 'Wait for black…';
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
