import { Component, HostListener, OnDestroy, inject } from '@angular/core';
import { SoundService } from '../../core/sound.service';
import { isTypingTarget } from '../../shared/swipe.directive';

type Face = 'heads' | 'tails';

@Component({
  selector: 'app-coin-flip-toy',
  standalone: true,
  template: `
    <div class="toy-shell toy-shell--tool center">
      <div class="stage">
        <button
          type="button"
          class="coin"
          [class.spinning]="spinning"
          [class.show-tails]="face === 'tails' && !spinning"
          (click)="flip()"
          [attr.aria-label]="spinning ? 'Coin flipping' : 'Flip coin, currently ' + face"
        >
          <span class="coin__inner" [style.transform]="innerTransform">
            <span class="coin__face coin__face--heads">
              <img src="toys/coin-heads.png" alt="" draggable="false" />
            </span>
            <span class="coin__face coin__face--tails">
              <img src="toys/coin-tails.png" alt="" draggable="false" />
            </span>
          </span>
        </button>
        <p class="verdict" [class.pulse]="justLanded">{{ verdict }}</p>
      </div>

      <div class="toy-panel">
        <div class="toy-hud--grid">
          <div class="toy-stat">
            <span>Heads</span>
            <strong>{{ heads }}</strong>
          </div>
          <div class="toy-stat">
            <span>Tails</span>
            <strong>{{ tails }}</strong>
          </div>
          <div class="toy-stat">
            <span>Streak</span>
            <strong>{{ streak ? streak + '× ' + (face === 'heads' ? 'H' : 'T') : '—' }}</strong>
          </div>
        </div>
        <div class="bars">
          <div>
            <span>Heads {{ headsPct }}%</span>
            <div class="toy-meter"><i [style.width.%]="headsPct"></i></div>
          </div>
          <div>
            <span>Tails {{ tailsPct }}%</span>
            <div class="toy-meter tails"><i [style.width.%]="tailsPct"></i></div>
          </div>
        </div>
      </div>

      <div class="history" aria-label="Recent flips">
        @for (item of history; track $index) {
          <span [class.tails]="item === 'T'">{{ item }}</span>
        } @empty {
          <p class="toy-hint">Tap the coin or press Space to flip.</p>
        }
      </div>

      <div class="toy-actions">
        <button type="button" class="bb-btn" [disabled]="spinning" (click)="flip()">Flip again</button>
        <button type="button" class="bb-btn bb-btn--ghost" [disabled]="!(heads + tails)" (click)="reset()">
          Reset history
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .center {
        justify-items: center;
        text-align: center;
      }
      .stage {
        display: grid;
        gap: 0.85rem;
        justify-items: center;
        width: 100%;
        padding: 1.25rem 1rem 1rem;
        border-radius: 28px;
        background:
          radial-gradient(circle at 50% 20%, rgba(255, 255, 255, 0.9), transparent 42%),
          linear-gradient(165deg, #ffffff, #f1f3f6 55%, #d9e2ef);
        border: 1px solid var(--bb-line);
      }
      .coin {
        width: min(200px, 54vw);
        height: min(200px, 54vw);
        border: 0;
        padding: 0;
        background: transparent;
        border-radius: 50%;
        perspective: 900px;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .coin:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
      .coin__inner {
        position: relative;
        display: block;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        transform-style: preserve-3d;
        transition: transform 80ms linear;
      }
      .coin.spinning .coin__inner {
        transition: none;
      }
      .coin__face {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        overflow: hidden;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
        background: transparent;
        clip-path: circle(50% at 50% 50%);
        box-shadow: 0 18px 36px rgba(11, 31, 58, 0.22);
      }
      .coin__face img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        border-radius: 50%;
        background: transparent;
        pointer-events: none;
        user-select: none;
      }
      .coin__face--tails {
        transform: rotateY(180deg);
      }
      .verdict {
        margin: 0;
        min-height: 1.4em;
        font-family: var(--bb-font-display);
        font-size: 1.55rem;
        color: var(--bb-navy);
      }
      .verdict.pulse {
        animation: land 420ms var(--bb-ease);
      }
      @keyframes land {
        from {
          transform: translateY(6px);
          opacity: 0.4;
        }
        to {
          transform: none;
          opacity: 1;
        }
      }
      .toy-panel {
        width: min(420px, 100%);
        text-align: left;
      }
      .bars {
        display: grid;
        gap: 0.65rem;
        margin-top: 0.95rem;
      }
      .bars span {
        display: block;
        margin-bottom: 0.25rem;
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--bb-muted);
      }
      .toy-meter.tails > i {
        background: linear-gradient(90deg, #6b5340, #b56a2c);
      }
      .history {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        justify-content: center;
        min-height: 2rem;
      }
      .history span {
        width: 2rem;
        height: 2rem;
        display: grid;
        place-items: center;
        border-radius: 50%;
        border: 1px solid var(--bb-line);
        background: var(--bb-navy);
        color: var(--bb-white);
        font-size: 0.78rem;
        font-weight: 750;
      }
      .history span.tails {
        background: #6b5340;
        border-color: #6b5340;
      }
    `,
  ],
})
export class CoinFlipToy implements OnDestroy {
  private readonly sound = inject(SoundService);

  face: Face = 'heads';
  spinning = false;
  justLanded = false;
  heads = 0;
  tails = 0;
  streak = 0;
  history: string[] = [];
  private angle = 0;
  private raf = 0;
  private landTimer?: ReturnType<typeof setTimeout>;

  get innerTransform(): string {
    return `rotateY(${this.angle}deg)`;
  }

  get verdict(): string {
    if (this.spinning) return 'In the air…';
    if (!(this.heads + this.tails)) return 'Tap to flip';
    return this.face === 'heads' ? 'Heads' : 'Tails';
  }

  get headsPct(): number {
    const total = this.heads + this.tails;
    return total ? Math.round((this.heads / total) * 100) : 0;
  }

  get tailsPct(): number {
    const total = this.heads + this.tails;
    return total ? 100 - this.headsPct : 0;
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === ' ' || event.code === 'Space') {
      event.preventDefault();
      this.flip();
    }
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
    if (this.landTimer) clearTimeout(this.landTimer);
  }

  flip(): void {
    if (this.spinning) return;
    this.spinning = true;
    this.justLanded = false;
    this.sound.pop(600);
    const next: Face = Math.random() < 0.5 ? 'heads' : 'tails';
    const baseTurns = 6 + Math.floor(Math.random() * 3);
    const targetMod = next === 'heads' ? 0 : 180;
    const currentMod = ((this.angle % 360) + 360) % 360;
    let delta = baseTurns * 360 + targetMod - currentMod;
    if (delta < 360 * 4) delta += 360;
    const start = this.angle;
    const end = this.angle + delta;
    const duration = 900;
    const started = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      this.angle = start + (end - start) * eased;
      if (t < 1) {
        this.raf = requestAnimationFrame(tick);
        return;
      }
      this.angle = end;
      const sameAsPrev = this.heads + this.tails > 0 && this.face === next;
      this.face = next;
      if (next === 'heads') this.heads += 1;
      else this.tails += 1;
      this.streak = sameAsPrev ? this.streak + 1 : 1;
      this.history = [next === 'heads' ? 'H' : 'T', ...this.history].slice(0, 16);
      this.spinning = false;
      this.justLanded = true;
      this.sound.good();
      this.landTimer = window.setTimeout(() => (this.justLanded = false), 450);
    };
    this.raf = requestAnimationFrame(tick);
  }

  reset(): void {
    cancelAnimationFrame(this.raf);
    if (this.landTimer) clearTimeout(this.landTimer);
    this.heads = 0;
    this.tails = 0;
    this.streak = 0;
    this.history = [];
    this.face = 'heads';
    this.angle = Math.round(this.angle / 360) * 360;
    this.spinning = false;
    this.justLanded = false;
  }
}
