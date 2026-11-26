import { Component, HostListener, OnDestroy, inject } from '@angular/core';
import { SoundService } from '../../core/sound.service';
import { isTypingTarget } from '../../shared/swipe.directive';

const PIP_MAP: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

@Component({
  selector: 'app-dice-tray-toy',
  standalone: true,
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="tray">
        @for (die of dice; track $index) {
          @if (sides === 6) {
            <div class="die die--pips" [class.rolling]="rolling" [attr.aria-label]="'Die showing ' + die">
              @for (cell of cells; track cell) {
                <span class="pip" [class.on]="hasPip(die, cell)"></span>
              }
            </div>
          } @else {
            <div class="die" [class.rolling]="rolling">
              <span>{{ die }}</span>
              <small>d{{ sides }}</small>
            </div>
          }
        }
      </div>

      <div class="toy-panel">
        <div class="toy-hud--grid">
          <div class="toy-stat"><span>Total</span><strong>{{ rolls ? total : '—' }}</strong></div>
          <div class="toy-stat"><span>Dice</span><strong>{{ count }} × d{{ sides }}</strong></div>
          <div class="toy-stat"><span>Rolls</span><strong>{{ rolls }}</strong></div>
        </div>

        <div class="controls-group">
          <div class="count" role="group" aria-label="Number of dice">
            @for (n of [1, 2, 3, 4, 5]; track n) {
              <button type="button" class="preset" [class.on]="count === n" [disabled]="rolling" (click)="setCount(n)">{{ n }}</button>
            }
          </div>
          <div class="count" role="group" aria-label="Die sides">
            @for (s of [4, 6, 8, 10, 12, 20]; track s) {
              <button type="button" class="bb-chip" [class.bb-chip--active]="sides === s" [disabled]="rolling" (click)="setSides(s)">
                d{{ s }}
              </button>
            }
          </div>
        </div>

        <div class="toy-actions">
          <button type="button" class="bb-btn" [disabled]="rolling" (click)="roll()">Roll (Space)</button>
          <button type="button" class="bb-btn bb-btn--ghost" [disabled]="!history.length" (click)="clear()">Clear history</button>
        </div>
      </div>

      <div class="history">
        @for (item of history; track $index) {
          <span>{{ item }}</span>
        } @empty {
          <p class="toy-hint">Pick die count or sides and roll.</p>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .tray {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        justify-content: center;
        min-height: 120px;
        padding: 1.25rem;
        border-radius: 24px;
        border: 1px solid var(--bb-line);
        background:
          radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.85), transparent 50%),
          linear-gradient(165deg, #1c3354, #0b1f3a);
      }
      .die {
        width: 66px;
        height: 66px;
        border-radius: 14px;
        background: linear-gradient(145deg, #ffffff, #f1f3f6);
        border: 1px solid rgba(11, 31, 58, 0.2);
        box-shadow: 0 10px 22px rgba(0, 0, 0, 0.25);
        display: grid;
        place-items: center;
        color: var(--bb-navy);
        font-family: var(--bb-font-display);
        font-size: 1.75rem;
        font-weight: 700;
        position: relative;
      }
      .die small {
        position: absolute;
        bottom: 4px;
        right: 6px;
        font-size: 0.58rem;
        font-family: var(--bb-font-body);
        color: var(--bb-muted);
      }
      .die--pips {
        padding: 10px;
        box-sizing: border-box;
        grid-template-columns: repeat(3, 1fr);
        grid-template-rows: repeat(3, 1fr);
        gap: 3px;
      }
      .pip {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: transparent;
      }
      .pip.on {
        background: var(--bb-navy);
      }
      .die.rolling {
        animation: shake 120ms linear infinite;
      }
      @keyframes shake {
        50% {
          transform: translateY(-3px) rotate(-4deg);
        }
      }
      .controls-group {
        display: grid;
        gap: 0.55rem;
        margin: 0.9rem 0;
      }
      .count {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
      }
      .preset {
        width: 40px;
        height: 40px;
        border-radius: 12px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        color: var(--bb-navy);
        font-weight: 700;
        cursor: pointer;
      }
      .preset.on {
        background: var(--bb-navy);
        color: var(--bb-white);
        border-color: var(--bb-navy);
      }
      .history {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
      }
      .history span {
        padding: 0.35rem 0.65rem;
        border-radius: 999px;
        border: 1px solid var(--bb-line);
        background: var(--bb-panel);
        font-size: 0.85rem;
        font-weight: 650;
        color: var(--bb-navy);
      }
    `,
  ],
})
export class DiceTrayToy implements OnDestroy {
  private readonly sound = inject(SoundService);

  readonly cells = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  count = 2;
  sides = 6;
  dice: number[] = [1, 6];
  total = 0;
  rolls = 0;
  rolling = false;
  history: string[] = [];
  private timer?: ReturnType<typeof setInterval>;

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === ' ' || event.code === 'Space') {
      event.preventDefault();
      this.roll();
    }
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  hasPip(face: number, cell: number): boolean {
    return PIP_MAP[face]?.includes(cell) ?? false;
  }

  setCount(n: number): void {
    this.count = n;
    this.dice = Array.from({ length: n }, () => 1);
    this.total = 0;
  }

  setSides(s: number): void {
    this.sides = s;
    this.dice = Array.from({ length: this.count }, () => 1);
    this.total = 0;
  }

  roll(): void {
    if (this.rolling) return;
    if (this.timer) clearInterval(this.timer);
    this.rolling = true;
    let ticks = 0;
    this.timer = setInterval(() => {
      this.dice = Array.from({ length: this.count }, () => 1 + Math.floor(Math.random() * this.sides));
      this.sound.click();
      ticks += 1;
      if (ticks >= 8) {
        if (this.timer) clearInterval(this.timer);
        this.timer = undefined;
        this.total = this.dice.reduce((a, b) => a + b, 0);
        this.rolls += 1;
        this.history = [`${this.dice.join('+')}=${this.total}`, ...this.history].slice(0, 8);
        this.rolling = false;
        this.sound.good();
      }
    }, 55);
  }

  clear(): void {
    this.history = [];
    this.rolls = 0;
    this.total = 0;
  }
}
