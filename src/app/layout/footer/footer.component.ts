import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="bb-container footer__grid">
        <div>
          <strong>BoreBro</strong>
          <p>A private desk for real tools and short games. Scores and notes stay on this device.</p>
        </div>
        <div class="links">
          <a routerLink="/" fragment="new">New</a>
          <a routerLink="/" fragment="useful">Tools</a>
          <a routerLink="/" fragment="games">Games</a>
          <a routerLink="/" fragment="browse">Browse</a>
        </div>
      </div>
    </footer>
  `,
  styles: [
    `
      .footer {
        border-top: 1px solid var(--bb-line);
        background: rgba(228, 220, 203, 0.55);
        padding: 1.4rem 1.25rem;
      }

      .footer__grid {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        flex-wrap: wrap;
      }

      strong {
        display: block;
        font-family: var(--bb-font-display);
        font-size: 1.45rem;
        color: var(--bb-navy);
        margin-bottom: 0.25rem;
      }

      p {
        margin: 0;
        max-width: 40ch;
        color: var(--bb-muted);
      }

      .links {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
      }

      .links a {
        padding: 0.5rem 0.85rem;
        border-radius: 999px;
        background: var(--bb-white);
        border: 1px solid var(--bb-line);
        font-weight: 700;
        font-size: 0.86rem;
        color: var(--bb-navy);
      }
    `,
  ],
})
export class FooterComponent {}
