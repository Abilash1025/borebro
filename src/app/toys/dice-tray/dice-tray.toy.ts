import { Component } from '@angular/core';

@Component({
  selector: 'app-dice-tray-toy',
  standalone: true,
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="tray">
        @for (die of dice; track $index) {
          <div class="die" [class.rolling]="rolling">
            <span>{{ die }}</span>
          </div>
        }
      </div>

      <div class="toy-panel">
        <div class="toy-hud--grid">
          <div class="toy-stat"><span>Total</span><strong>{{ rolls ? total : '—' }}</strong></div>
          <div class="toy-stat"><span>Dice</span><strong>{{ count }}</strong></div>
          <div class="toy-stat"><span>Rolls</span><strong>{{ rolls }}</strong></div>
        </div>
        <div class="count">
          @for (n of [1, 2, 3, 4, 5]; track n) {
            <button type="button" class="preset" [class.on]="count === n" [disabled]="rolling" (click)="setCount(n)">{{ n }}</button>
          }
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn" [disabled]="rolling" (click)="roll()">Roll</button>
          <button type="button" class="bb-btn bb-btn--ghost" [disabled]="!history.length" (click)="clear()">Clear history</button>
        </div>
      </div>

      <div class="history">
        @for (item of history; track $index) {
          <span>{{ item }}</span>
        } @empty {
          <p class="toy-hint">Pick a count and roll.</p>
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
        padding: 1.2rem;
        border-radius: 24px;
        border: 1px solid var(--bb-line);
        background:
          radial-gradient(circle at 50% 0%, rgba(255, 252, 246, 0.85), transparent 50%),
          linear-gradient(165deg, #1c3354, #0b1f3a);
      }
      .die {
        width: 64px;
        height: 64px;
        border-radius: 14px;
        background: linear-gradient(145deg, #fffcf6, #e4dccb);
        border: 1px solid rgba(11, 31, 58, 0.2);
        box-shadow: 0 10px 22px rgba(0, 0, 0, 0.25);
        display: grid;
        place-items: center;
        color: var(--bb-navy);
        font-family: var(--bb-font-display);
        font-size: 1.8rem;
        font-weight: 700;
      }
      .die.rolling {
        animation: shake 120ms linear infinite;
      }
      @keyframes shake {
        50% {
          transform: translateY(-3px) rotate(-4deg);
        }
      }
      .count {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        margin: 0.9rem 0;
      }
      .preset {
        width: 42px;
        height: 42px;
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
export class DiceTrayToy {
  count = 2;
  dice: number[] = [1, 1];
  total = 0;
  rolls = 0;
  rolling = false;
  history: string[] = [];

  setCount(n: number): void {
    this.count = n;
    this.dice = Array.from({ length: n }, () => 1);
    this.total = 0;
  }

  roll(): void {
    if (this.rolling) return;
    this.rolling = true;
    let ticks = 0;
    const timer = setInterval(() => {
      this.dice = Array.from({ length: this.count }, () => 1 + Math.floor(Math.random() * 6));
      ticks += 1;
      if (ticks >= 8) {
        clearInterval(timer);
        this.total = this.dice.reduce((a, b) => a + b, 0);
        this.rolls += 1;
        this.history = [`${this.dice.join('+')}=${this.total}`, ...this.history].slice(0, 8);
        this.rolling = false;
      }
    }, 60);
  }

  clear(): void {
    this.history = [];
    this.rolls = 0;
    this.total = 0;
  }
}
