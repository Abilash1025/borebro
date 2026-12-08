import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommandPaletteService } from '../../core/command-palette.service';
import { modifierKeyLabel } from '../../core/platform';
import { ProgressService } from '../../core/progress.service';
import { SurpriseService } from '../../core/surprise.service';
import { BbLogoComponent } from '../../shared/logo/bb-logo.component';
import { UiIconComponent } from '../../shared/ui-icon/ui-icon.component';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [RouterLink, BbLogoComponent, UiIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="top">
      <a class="top__brand" routerLink="/" aria-label="BoreBro home">
        <app-bb-logo [size]="28" />
        <strong>BoreBro</strong>
      </a>

      <button type="button" class="search" (click)="palette.open()" aria-haspopup="dialog">
        <app-icon name="search" [size]="17" />
        <span class="search__text">Search tools, games, chill…</span>
        <span class="search__keys">
          <span class="bb-kbd">{{ modKey }}</span><span class="bb-kbd">K</span>
        </span>
      </button>

      <div class="top__right">
        @if (progress.streak() >= 2) {
          <span class="streak" [attr.title]="progress.streak() + ' days in a row on this device'">
            <app-icon name="flame" [size]="15" />
            <span class="bb-mono">{{ progress.streak() }}</span>
            <span class="streak__label">day streak</span>
          </span>
        }
        <button type="button" class="bb-btn bb-btn--ghost bb-btn--sm top__surprise" (click)="surprise.go()">
          <app-icon name="shuffle" [size]="15" />
          <span>Surprise me</span>
        </button>
      </div>
    </header>
  `,
  styles: [
    `
      .top {
        position: sticky;
        top: 0;
        z-index: 30;
        display: flex;
        align-items: center;
        gap: 1rem;
        height: var(--bb-topbar);
        padding: 0 clamp(1rem, 2.5vw, 2rem);
        border-bottom: 1px solid var(--bb-line);
        background: rgba(255, 255, 255, 0.86);
        backdrop-filter: saturate(1.4) blur(10px);
      }

      .top__brand {
        display: none;
        align-items: center;
        gap: 0.5rem;

        strong {
          font-size: 1rem;
          letter-spacing: -0.02em;
        }
      }

      .search {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        width: min(440px, 100%);
        padding: 0.5rem 0.55rem 0.5rem 0.8rem;
        border: 1px solid var(--bb-line);
        border-radius: 10px;
        background: var(--bb-soft);
        color: var(--bb-faint);
        font-size: 0.88rem;
        text-align: left;
        cursor: text;
        transition: border-color 160ms var(--bb-ease), background 160ms var(--bb-ease);

        &:hover {
          border-color: var(--bb-line-strong);
          background: var(--bb-white);
        }
      }

      .search__text {
        flex: 1;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .search__keys {
        display: inline-flex;
        gap: 3px;
      }

      .top__right {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        margin-left: auto;
      }

      .streak {
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
        padding: 0.32rem 0.65rem;
        border-radius: 999px;
        background: var(--bb-warn-soft);
        color: var(--bb-warn);
        font-size: 0.8rem;
        font-weight: 600;
      }

      @media (max-width: 899px) {
        .top {
          gap: 8px;
          width: 100%;
          max-width: 100%;
          height: var(--bb-topbar);
          padding: 8px 12px;
          box-sizing: border-box;
        }

        .top__brand {
          display: inline-flex;
          gap: 0.45rem;

          strong {
            font-size: 1.05rem;
          }
        }

        .search {
          width: auto;
          flex: 1;
          margin-left: 0;
          max-width: none;
          min-height: 40px;
          padding: 0 0.7rem;
          border-radius: 12px;
        }

        .search__keys,
        .top__surprise span,
        .streak__label,
        .streak {
          display: none;
        }

        .top__right {
          margin-left: 0;
        }

        .top__surprise {
          width: 44px;
          height: 44px;
          padding: 0;
          border-radius: 12px;
        }
      }

      @media (max-width: 420px) {
        .search__text {
          font-size: 0.82rem;
        }
      }
    `,
  ],
})
export class TopbarComponent {
  readonly palette = inject(CommandPaletteService);
  readonly progress = inject(ProgressService);
  readonly surprise = inject(SurpriseService);
  readonly modKey = modifierKeyLabel();
}
