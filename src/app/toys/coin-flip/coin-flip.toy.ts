import { Component } from '@angular/core';

@Component({
  selector: 'app-coin-flip-toy',
  standalone: true,
  template: `
    <div class="toy-shell center">
      <button type="button" class="coin" [class.spin]="spinning" (click)="flip()" aria-label="Flip coin">
        {{ face }}
      </button>
      <div class="toy-hud stats">
        <div class="toy-stat"><span>Heads</span><strong>{{ heads }}</strong></div>
        <div class="toy-stat"><span>Tails</span><strong>{{ tails }}</strong></div>
        <div class="toy-stat"><span>Total</span><strong>{{ heads + tails }}</strong></div>
      </div>
      <div class="history">
        @for (item of history; track $index) {
          <span>{{ item }}</span>
        }
      </div>
      <button type="button" class="bb-btn bb-btn--ghost" (click)="reset()">Reset history</button>
    </div>
  `,
  styles: [
    `
      .center {
        justify-items: center;
        text-align: center;
      }
      .coin {
        width: min(160px, 42vw);
        height: min(160px, 42vw);
        border-radius: 50%;
        border: 1px solid var(--bb-navy);
        background: radial-gradient(circle at 30% 30%, #fff, #d7deea 55%, #0b1f3a 100%);
        color: var(--bb-white);
        font-family: var(--bb-font-display);
        font-size: 1.8rem;
        font-weight: 700;
        cursor: pointer;
      }
      .coin.spin {
        animation: flip 500ms ease;
      }
      @keyframes flip {
        to {
          transform: rotateY(720deg);
        }
      }
      .stats {
        width: min(360px, 100%);
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
      .history {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        justify-content: center;
      }
      .history span {
        padding: 0.3rem 0.55rem;
        border: 1px solid var(--bb-line);
        border-radius: 999px;
        font-size: 0.8rem;
        color: var(--bb-navy);
      }
    `,
  ],
})
export class CoinFlipToy {
  face = 'H';
  spinning = false;
  heads = 0;
  tails = 0;
  history: string[] = [];

  flip(): void {
    this.spinning = true;
    window.setTimeout(() => {
      const heads = Math.random() < 0.5;
      this.face = heads ? 'H' : 'T';
      if (heads) this.heads += 1;
      else this.tails += 1;
      this.history = [this.face, ...this.history].slice(0, 12);
      this.spinning = false;
    }, 480);
  }

  reset(): void {
    this.heads = 0;
    this.tails = 0;
    this.history = [];
    this.face = 'H';
  }
}
