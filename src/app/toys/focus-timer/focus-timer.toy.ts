import { Component, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-focus-timer-toy',
  standalone: true,
  template: `
    <div class="toy-shell">
      <div class="toy-hud">
        <div class="toy-stat">
          <span>{{ mode === 'focus' ? 'Focus sprint' : 'Break' }}</span>
          <strong>{{ display }}</strong>
        </div>
        <p class="toy-hint">Rounds done: {{ rounds }}</p>
      </div>

      <div class="toy-actions">
        <button type="button" class="bb-btn bb-btn--ghost" (click)="setMode('focus', 25)" [disabled]="running">25m focus</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="setMode('focus', 50)" [disabled]="running">50m focus</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="setMode('break', 5)" [disabled]="running">5m break</button>
      </div>

      <div class="clock-card">
        <p>{{ mode === 'focus' ? 'Stay with one task.' : 'Step away briefly.' }}</p>
        <div class="toy-actions">
          <button type="button" class="bb-btn" (click)="toggle()">{{ running ? 'Pause' : 'Start' }}</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="reset()">Reset</button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .clock-card {
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-panel);
        padding: 1.2rem;
        display: grid;
        gap: 0.9rem;
      }
      .clock-card p {
        margin: 0;
        color: var(--bb-muted);
      }
      .toy-stat strong {
        font-size: clamp(2.8rem, 10vw, 4.4rem);
        line-height: 1;
      }
      @media (max-width: 640px) {
        .toy-actions .bb-btn {
          flex: 1 1 calc(50% - 0.5rem);
        }
      }
    `,
  ],
})
export class FocusTimerToy implements OnDestroy {
  mode: 'focus' | 'break' = 'focus';
  seconds = 25 * 60;
  running = false;
  rounds = Number(localStorage.getItem('bb-focus-rounds') ?? 0);
  private timer?: ReturnType<typeof setInterval>;
  private total = 25 * 60;

  get display(): string {
    const m = Math.floor(this.seconds / 60);
    const s = this.seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  setMode(mode: 'focus' | 'break', minutes: number): void {
    this.mode = mode;
    this.total = minutes * 60;
    this.seconds = this.total;
    this.pause();
  }

  toggle(): void {
    if (this.running) this.pause();
    else this.start();
  }

  reset(): void {
    this.pause();
    this.seconds = this.total;
  }

  ngOnDestroy(): void {
    this.pause();
  }

  private start(): void {
    this.running = true;
    this.timer = setInterval(() => {
      if (this.seconds <= 0) {
        this.complete();
        return;
      }
      this.seconds -= 1;
    }, 1000);
  }

  private pause(): void {
    this.running = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  private complete(): void {
    this.pause();
    if (this.mode === 'focus') {
      this.rounds += 1;
      localStorage.setItem('bb-focus-rounds', String(this.rounds));
      this.setMode('break', 5);
    } else {
      this.setMode('focus', 25);
    }
  }
}
