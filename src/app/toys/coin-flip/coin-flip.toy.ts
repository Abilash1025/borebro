import { Component } from '@angular/core';

@Component({
  selector: 'app-coin-flip-toy',
  standalone: true,
  template: `
    <div class="stage">
      <button type="button" class="coin" [class.spin]="spinning" (click)="flip()" aria-label="Flip coin">
        {{ face }}
      </button>
      <div class="stats">
        <div><span>Heads</span><strong>{{ heads }}</strong></div>
        <div><span>Tails</span><strong>{{ tails }}</strong></div>
        <div><span>Total</span><strong>{{ heads + tails }}</strong></div>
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
      .stage {
        display: grid;
        gap: 1rem;
        justify-items: center;
        text-align: center;
      }
      .coin {
        width: 160px;
        height: 160px;
        border-radius: 50%;
        border: 1px solid var(--bb-ink);
        background: radial-gradient(circle at 30% 30%, #fff, #d8d0c0 55%, #141414 100%);
        color: var(--bb-bg);
        font-family: var(--bb-font-display);
        font-size: 1.8rem;
        font-weight: 700;
        cursor: pointer;
      }
      .coin.spin {
        animation: flip 500ms ease;
      }
      @keyframes flip {
        from {
          transform: rotateY(0);
        }
        to {
          transform: rotateY(720deg);
        }
      }
      .stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.75rem;
        width: min(360px, 100%);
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
        font-size: 1.5rem;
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
        font-size: 0.8rem;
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
