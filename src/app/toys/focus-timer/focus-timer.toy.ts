import { Component, HostListener, OnDestroy, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { isTypingTarget } from '../../shared/swipe.directive';

@Component({
  selector: 'app-focus-timer-toy',
  standalone: true,
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="ring-wrap">
        <div
          class="ring"
          [style.background]="'conic-gradient(var(--bb-navy) ' + progressPct + '%, rgba(11,31,58,0.12) 0)'"
          role="img"
          [attr.aria-label]="display + ' remaining'"
        >
          <div class="ring__core">
            <p class="mode">{{ mode === 'focus' ? 'Focus' : 'Break' }}</p>
            <strong>{{ display }}</strong>
            <span>{{ running ? 'Running' : done ? 'Complete!' : 'Ready' }}</span>
          </div>
        </div>
      </div>

      <div class="presets">
        <button type="button" class="preset" [class.on]="mode === 'focus' && total === 15 * 60" [disabled]="running" (click)="setMode('focus', 15)">
          15m quick
        </button>
        <button type="button" class="preset" [class.on]="mode === 'focus' && total === 25 * 60" [disabled]="running" (click)="setMode('focus', 25)">
          25m focus
        </button>
        <button type="button" class="preset" [class.on]="mode === 'focus' && total === 50 * 60" [disabled]="running" (click)="setMode('focus', 50)">
          50m deep
        </button>
        <button type="button" class="preset" [class.on]="mode === 'break' && total === 5 * 60" [disabled]="running" (click)="setMode('break', 5)">
          5m break
        </button>
      </div>

      <div class="toy-panel">
        <p class="copy">{{ mode === 'focus' ? 'One task. Phone down. Desk quiet.' : 'Stand up, stretch, sip water — then back.' }}</p>
        <div class="toy-actions">
          <button type="button" class="bb-btn" (click)="toggle()">{{ running ? 'Pause' : 'Start' }}</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="reset()">Reset</button>
          @if (done && mode === 'focus') {
            <button type="button" class="bb-btn bb-btn--ghost" (click)="setMode('break', 5)">Take 5m break</button>
          }
        </div>
        <p class="toy-hint">Rounds finished on this device: {{ rounds() }} · Spacebar toggles timer</p>
      </div>
    </div>
  `,
  styles: [
    `
      .ring-wrap {
        display: grid;
        place-items: center;
        padding: 0.5rem 0 0.25rem;
      }
      .ring {
        width: min(260px, 72vw);
        aspect-ratio: 1;
        border-radius: 50%;
        display: grid;
        place-items: center;
        box-shadow: var(--bb-shadow-soft);
      }
      .ring__core {
        width: 78%;
        aspect-ratio: 1;
        border-radius: 50%;
        background: var(--bb-white);
        border: 1px solid var(--bb-line);
        display: grid;
        place-content: center;
        gap: 0.2rem;
        text-align: center;
      }
      .mode {
        margin: 0;
        font-size: 0.72rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        font-weight: 750;
        color: var(--bb-muted);
      }
      .ring__core strong {
        font-family: var(--bb-font-display);
        font-size: clamp(2.6rem, 10vw, 3.6rem);
        line-height: 1;
        color: var(--bb-navy);
      }
      .ring__core span {
        font-size: 0.85rem;
        color: var(--bb-muted);
        font-weight: 600;
      }
      .presets {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
        justify-content: center;
      }
      .preset {
        border: 1px solid var(--bb-line);
        border-radius: 999px;
        background: var(--bb-white);
        color: var(--bb-navy);
        font-weight: 650;
        padding: 0.55rem 0.95rem;
        cursor: pointer;
      }
      .preset.on {
        background: var(--bb-navy);
        border-color: var(--bb-navy);
        color: var(--bb-white);
      }
      .preset:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .copy {
        margin: 0 0 0.85rem;
        color: var(--bb-muted);
      }
    `,
  ],
})
export class FocusTimerToy implements OnDestroy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  mode: 'focus' | 'break' = 'focus';
  total = 25 * 60;
  seconds = 25 * 60;
  running = false;
  done = false;
  readonly rounds = this.progress.focusRounds;
  private timer?: ReturnType<typeof setInterval>;
  private endAt = 0;

  get display(): string {
    const m = Math.floor(this.seconds / 60);
    const s = this.seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  get progressPct(): number {
    if (!this.total) return 0;
    return ((this.total - this.seconds) / this.total) * 100;
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === ' ' || event.code === 'Space') {
      event.preventDefault();
      this.toggle();
    }
  }

  setMode(mode: 'focus' | 'break', minutes: number): void {
    this.mode = mode;
    this.total = minutes * 60;
    this.seconds = this.total;
    this.done = false;
    this.pause();
  }

  toggle(): void {
    if (this.running) {
      this.pause();
    } else {
      if (this.seconds <= 0) this.seconds = this.total;
      this.done = false;
      this.start();
    }
  }

  reset(): void {
    this.pause();
    this.done = false;
    this.seconds = this.total;
  }

  ngOnDestroy(): void {
    this.pause();
  }

  private start(): void {
    this.running = true;
    this.endAt = Date.now() + this.seconds * 1000;
    this.syncTick();
    this.timer = setInterval(() => this.syncTick(), 250);
  }

  private syncTick(): void {
    const left = Math.max(0, Math.ceil((this.endAt - Date.now()) / 1000));
    this.seconds = left;
    if (left <= 0) {
      this.complete();
      return;
    }
    document.title = `${this.display} · Focus · BoreBro`;
  }

  private pause(): void {
    this.running = false;
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
    document.title = 'Focus Timer · BoreBro';
  }

  private complete(): void {
    this.pause();
    this.seconds = 0;
    this.done = true;
    this.sound.chime();
    if (this.mode === 'focus') {
      this.progress.recordFocusRound();
    }
  }
}
