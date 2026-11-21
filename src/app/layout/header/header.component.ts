import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SurpriseService } from '../../core/surprise.service';
import { BbLogoComponent } from '../../shared/logo/bb-logo.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, BbLogoComponent],
  template: `
    <header class="header">
      <div class="bb-container header__inner">
        <a routerLink="/" class="brand" aria-label="BoreBro home">
          <app-bb-logo [size]="44" />
          <span class="brand__text">
            <span class="brand__name">BoreBro</span>
            <span class="brand__gag">tools, games, instant resets</span>
          </span>
        </a>

        <nav class="header__nav" aria-label="Primary">
          <a routerLink="/" fragment="useful">Tools</a>
          <a routerLink="/" fragment="words">Words</a>
          <a routerLink="/" fragment="games">Arcade</a>
          <a routerLink="/" fragment="chill">Chill</a>
          <a routerLink="/" fragment="browse">Browse</a>
          <button type="button" class="bb-btn bb-btn--accent" (click)="surprise.go()">Surprise me</button>
        </nav>
      </div>
    </header>
  `,
  styles: [
    `
      .header {
        position: sticky;
        top: 0;
        z-index: 30;
        background: rgba(247, 243, 234, 0.92);
        backdrop-filter: blur(14px);
        border-bottom: 1px solid var(--bb-line);
      }

      .header__inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding-block: 0.85rem;
      }

      .brand {
        display: inline-flex;
        align-items: center;
        gap: 0.7rem;
        min-width: 0;
      }

      .brand__text {
        display: grid;
        gap: 0.08rem;
        min-width: 0;
      }

      .brand__name {
        font-family: var(--bb-font-display);
        font-size: 1.55rem;
        font-weight: 600;
        line-height: 1;
      }

      .brand__gag {
        font-size: 0.72rem;
        font-weight: 600;
        color: var(--bb-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .header__nav {
        display: flex;
        align-items: center;
        gap: 0.35rem;
      }

      .header__nav > a {
        font-weight: 650;
        font-size: 0.9rem;
        padding: 0.55rem 0.85rem;
        border-radius: 999px;
      }

      .header__nav > a:hover {
        background: rgba(26, 23, 20, 0.05);
      }

      @media (max-width: 820px) {
        .brand__gag {
          display: none;
        }

        .header__nav > a {
          display: none;
        }
      }
    `,
  ],
})
export class HeaderComponent {
  readonly surprise = inject(SurpriseService);
}
