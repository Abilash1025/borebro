import { Component } from '@angular/core';
import { FUN_FACTS } from '../../data/facts';

@Component({
  selector: 'app-fact-ticker',
  standalone: true,
  template: `
    <div class="ticker" aria-label="Fun facts scrolling">
      <div class="ticker__track">
        @for (fact of loop; track $index) {
          <span class="ticker__item">{{ fact }}</span>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .ticker {
        overflow: hidden;
        border-bottom: 1px solid var(--bb-line);
        background: linear-gradient(90deg, var(--bb-accent-soft), #fff8f1 40%, #eef3f0);
        padding-block: 0.55rem;
      }

      .ticker__track {
        display: flex;
        width: max-content;
        gap: 2.2rem;
        animation: bb-marquee 55s linear infinite;
        white-space: nowrap;
        font-weight: 600;
        font-size: 0.86rem;
        color: var(--bb-muted);
      }

      .ticker__item {
        display: inline-block;
      }

      .ticker__item::before {
        content: '•';
        margin-right: 2.2rem;
        color: var(--bb-accent);
      }
    `,
  ],
})
export class FactTickerComponent {
  readonly loop = [...FUN_FACTS, ...FUN_FACTS];
}
