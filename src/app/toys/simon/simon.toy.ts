import { Component, HostListener, OnDestroy, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';
import { isTypingTarget } from '../../shared/swipe.directive';

const TOY_ID = 'simon';
const TONES = [329.63, 261.63, 220.0, 164.81];

type Phase = 'idle' | 'showing' | 'input' | 'over';

@Component({
  selector: 'app-simon-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Round</span><strong>{{ round }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
        </div>
        <div class="toy-actions">
          <label class="sound">
            <input type="checkbox" [checked]="soundOn" (change)="soundOn = !soundOn" />
            Sound
          </label>
        </div>
      </div>

      <div class="ring">
        <div class="pads">
          @for (pad of pads; track pad) {
            <button
              type="button"
              class="pad"
              [attr.data-pad]="pad"
              [class.lit]="lit === pad"
              [disabled]="phase !== 'input'"
              [attr.aria-label]="'Pad ' + (pad + 1)"
              (pointerdown)="press(pad)"
            ></button>
          }
        </div>
        <div class="hub">
          <span class="hub__label">{{ statusLabel }}</span>
        </div>

        @if (phase === 'idle') {
          <app-game-overlay eyebrow="Simon Says" title="Watch, then repeat" detail="Keys 1–4 also work.">
            <button type="button" class="bb-btn" (click)="start()">Start</button>
          </app-game-overlay>
        }
        @if (phase === 'over') {
          <app-game-overlay eyebrow="Wrong pad" title="Game over" [detail]="'You reached round ' + round" [record]="newRecord">
            <button type="button" class="bb-btn" (click)="start()">Play again</button>
          </app-game-overlay>
        }
      </div>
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
        gap: 1.25rem;
      }
      .sound {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        font-weight: 650;
        color: var(--bb-muted);
      }
      .sound input {
        accent-color: var(--bb-navy);
        width: 18px;
        height: 18px;
      }
      .ring {
        position: relative;
        aspect-ratio: 1;
        width: min(400px, 100%);
        margin-inline: auto;
        border-radius: 50%;
        padding: 4%;
        border: 1px solid var(--bb-line);
        background: var(--bb-bg-deep);
        box-shadow: var(--bb-shadow-soft);
      }
      .pads {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4%;
        width: 100%;
        height: 100%;
      }
      .pad {
        border: 0;
        cursor: pointer;
        transition: filter 120ms var(--bb-ease), transform 120ms var(--bb-ease), box-shadow 120ms var(--bb-ease);
        filter: saturate(0.9) brightness(0.94);
        touch-action: manipulation;
      }
      .pad:disabled {
        cursor: default;
      }
      .pad[data-pad='0'] { border-radius: 100% 0 0 0; background: var(--bb-navy); }
      .pad[data-pad='1'] { border-radius: 0 100% 0 0; background: var(--bb-ink-soft); }
      .pad[data-pad='2'] { border-radius: 0 0 0 100%; background: #8ea3c0; }
      .pad[data-pad='3'] { border-radius: 0 0 100% 0; background: var(--bb-navy-soft); }
      .pad.lit {
        filter: brightness(1.28) saturate(1.05);
        transform: scale(0.98);
        box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.75);
      }
      .hub {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 34%;
        aspect-ratio: 1;
        transform: translate(-50%, -50%);
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: var(--bb-panel);
        border: 5px solid var(--bb-bg-deep);
        box-shadow: inset 0 0 0 1px var(--bb-line);
        text-align: center;
        pointer-events: none;
      }
      .hub__label {
        font-family: var(--bb-font-display);
        font-weight: 700;
        font-size: clamp(1rem, 4vw, 1.35rem);
        color: var(--bb-navy);
        padding: 0 0.4rem;
      }
    `,
  ],
})
export class SimonToy implements OnDestroy {
  private readonly progress = inject(ProgressService);

  readonly pads = [0, 1, 2, 3];
  phase: Phase = 'idle';
  sequence: number[] = [];
  step = 0;
  lit: number | null = null;
  soundOn = true;
  newRecord = false;
  best = this.progress.getBest(TOY_ID) ?? 0;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private audio: AudioContext | null = null;

  get round(): number {
    return Math.max(0, this.sequence.length - (this.phase === 'over' ? 1 : 0));
  }

  get statusLabel(): string {
    switch (this.phase) {
      case 'idle':
        return 'Ready';
      case 'showing':
        return 'Watch';
      case 'input':
        return 'Your turn';
      case 'over':
        return 'Oops';
      default: {
        const unhandled: never = this.phase;
        return unhandled;
      }
    }
  }

  ngOnDestroy(): void {
    this.clearTimers();
    this.audio?.close().catch((error) => console.warn('[BoreBro] Simon: could not close audio.', error));
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    const pad = Number(event.key) - 1;
    if (pad >= 0 && pad < 4) this.press(pad);
  }

  start(): void {
    this.clearTimers();
    this.sequence = [];
    this.newRecord = false;
    this.nextRound();
  }

  press(pad: number): void {
    if (this.phase !== 'input') return;
    this.flash(pad, 220);
    if (pad !== this.sequence[this.step]) {
      this.fail();
      return;
    }
    this.step++;
    if (this.step === this.sequence.length) {
      const completed = this.sequence.length;
      if (this.progress.reportScore(TOY_ID, completed, 'high')) {
        this.newRecord = true;
        this.best = completed;
      }
      this.phase = 'showing';
      this.later(() => this.nextRound(), 700);
    }
  }

  private nextRound(): void {
    this.sequence = [...this.sequence, Math.floor(Math.random() * 4)];
    this.step = 0;
    this.phase = 'showing';
    const length = this.sequence.length;
    const gap = length > 12 ? 300 : length > 7 ? 400 : 520;
    this.sequence.forEach((pad, i) => {
      this.later(() => this.flash(pad, gap * 0.7), 500 + i * gap);
    });
    this.later(() => (this.phase = 'input'), 500 + length * gap);
  }

  private fail(): void {
    this.phase = 'over';
    this.tone(110, 0.45, 'sawtooth');
  }

  private flash(pad: number, ms: number): void {
    this.lit = pad;
    this.tone(TONES[pad], ms / 1000);
    this.later(() => {
      if (this.lit === pad) this.lit = null;
    }, ms);
  }

  private tone(freq: number, seconds: number, type: OscillatorType = 'sine'): void {
    if (!this.soundOn) return;
    try {
      this.audio ??= new AudioContext();
      const ctx = this.audio;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + seconds + 0.02);
    } catch (error) {
      console.warn('[BoreBro] Simon: audio unavailable, continuing silently.', error);
      this.soundOn = false;
    }
  }

  private later(fn: () => void, ms: number): void {
    this.timers.push(setTimeout(fn, ms));
  }

  private clearTimers(): void {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers = [];
  }
}
