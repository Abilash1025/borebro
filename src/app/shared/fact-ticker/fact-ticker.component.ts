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
        background: var(--bb-bg-deep);
        padding-block: 0.55rem;
      }

      .ticker__track {
        display: flex;
        width: max-content;
        gap: 2.5rem;
        animation: bb-marquee 55s linear infinite;
        white-space: nowrap;
        font-weight: 500;
        font-size: 0.86rem;
        color: var(--bb-muted);
      }

      .ticker__item {
        display: inline-block;
      }

      .ticker__item::before {
        content: '·';
        margin-right: 2.5rem;
        color: var(--bb-ink);
        opacity: 0.35;
      }
    `,
  ],
})
export class FactTickerComponent {
  readonly loop = [...FUN_FACTS, ...FUN_FACTS];
}
