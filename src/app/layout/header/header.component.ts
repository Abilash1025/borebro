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
          <app-bb-logo [size]="42" />
          <span class="brand__text">
            <span class="brand__name">BoreBro</span>
            <span class="brand__gag">the letter B, but bored</span>
          </span>
        </a>
        <nav class="header__nav">
          <a routerLink="/">Browse</a>
          <button type="button" class="bb-btn" (click)="surprise.go()">Surprise me</button>
        </nav>
      </div>
    </header>
  `,
  styles: [
    `
      .header {
        position: sticky;
        top: 0;
        z-index: 20;
        background: rgba(244, 240, 230, 0.9);
        backdrop-filter: blur(12px);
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
      }

      .brand__text {
        display: grid;
        gap: 0.05rem;
      }

      .brand__name {
        font-family: var(--bb-font-display);
        font-size: 1.55rem;
        font-weight: 600;
        letter-spacing: -0.02em;
        line-height: 1;
      }

      .brand__gag {
        font-size: 0.68rem;
        font-weight: 550;
        letter-spacing: 0.04em;
        color: var(--bb-muted);
      }

      .header__nav {
        display: flex;
        align-items: center;
        gap: 0.85rem;
      }

      .header__nav > a {
        font-weight: 550;
        font-size: 0.92rem;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }

      @media (max-width: 640px) {
        .brand__gag,
        .header__nav > a {
          display: none;
        }

        .bb-btn {
          padding: 0.65rem 1rem;
          font-size: 0.86rem;
        }
      }
    `,
  ],
})
export class HeaderComponent {
  readonly surprise = inject(SurpriseService);
}
