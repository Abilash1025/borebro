import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="bb-container footer__inner">
        <p><strong>BoreBro</strong> — built for people who should be doing something else.</p>
        <a routerLink="/">Back to toys</a>
      </div>
    </footer>
  `,
  styles: [
    `
      .footer {
        margin-top: 3rem;
        border-top: 1px solid var(--bb-line);
        background: var(--bb-bg-deep);
      }

      .footer__inner {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        flex-wrap: wrap;
        padding-block: 1.6rem;
        font-weight: 500;
        color: var(--bb-muted);
      }

      strong {
        color: var(--bb-ink);
        font-family: var(--bb-font-display);
        font-size: 1.15rem;
        font-weight: 600;
      }

      a {
        color: var(--bb-ink);
        border-bottom: 1px solid var(--bb-ink);
        padding-bottom: 0.1rem;
        font-weight: 600;
        font-size: 0.9rem;
      }
    `,
  ],
})
export class FooterComponent {}
