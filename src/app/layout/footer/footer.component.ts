import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiIconComponent } from '../../shared/ui-icon/ui-icon.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, UiIconComponent],
  template: `
    <footer class="footer">
      <div class="footer__inner">
        <p class="note">
          <app-icon name="lock" [size]="14" />
          <span><strong>BoreBro</strong> keeps scores, notes and favorites on this device only.</span>
        </p>
        <nav class="links" aria-label="Footer">
          <a routerLink="/tools">Tools</a>
          <a routerLink="/games">Games</a>
          <a routerLink="/chill">Chill</a>
          <a routerLink="/browse">Browse all</a>
        </nav>
      </div>
    </footer>
  `,
  styles: [
    `
      .footer {
        border-top: 1px solid var(--bb-line);
        padding: 1.1rem clamp(1rem, 2.5vw, 2rem);
      }

      .footer__inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.8rem 1.5rem;
        flex-wrap: wrap;
        width: min(1200px, 100%);
        margin-inline: auto;
      }

      .note {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin: 0;
        font-size: 0.84rem;
        color: var(--bb-muted);

        strong {
          color: var(--bb-ink);
          font-weight: 600;
        }

        app-icon {
          color: var(--bb-faint);
        }
      }

      .links {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem 1.1rem;

        a {
          font-size: 0.84rem;
          font-weight: 550;
          color: var(--bb-muted);

          &:hover {
            color: var(--bb-ink);
          }
        }
      }

      @media (max-width: 899px) {
        .footer {
          padding: 0.85rem 16px 1rem;
        }

        .footer__inner {
          flex-direction: column;
          align-items: flex-start;
          gap: 0.55rem;
        }

        .links {
          display: none;
        }

        .note {
          font-size: 0.78rem;
        }
      }
    `,
  ],
})
export class FooterComponent {}
