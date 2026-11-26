import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommandPaletteService } from '../../core/command-palette.service';
import { UiIconComponent } from '../../shared/ui-icon/ui-icon.component';
import { SHELL_NAV } from '../nav-items';

/** Bottom navigation for phones and small tablets (sidebar is hidden there). */
@Component({
  selector: 'app-tabbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, UiIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="tabs" aria-label="Sections">
      @for (item of items; track item.path) {
        <a
          class="tab"
          [routerLink]="item.path"
          routerLinkActive="is-on"
          [routerLinkActiveOptions]="{ exact: item.exact }"
          ariaCurrentWhenActive="page"
        >
          <app-icon [name]="item.icon" [size]="20" />
          <span>{{ item.label }}</span>
        </a>
      }
      <button type="button" class="tab" (click)="palette.open()" aria-haspopup="dialog">
        <app-icon name="search" [size]="20" />
        <span>Search</span>
      </button>
    </nav>
  `,
  styles: [
    `
      :host {
        display: contents;
      }

      .tabs {
        display: none;
      }

      @media (max-width: 899px) {
        .tabs {
          position: fixed;
          inset: auto 0 0 0;
          z-index: 40;
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          height: calc(var(--bb-tabbar) + env(safe-area-inset-bottom, 0px));
          padding-bottom: env(safe-area-inset-bottom, 0px);
          border-top: 1px solid var(--bb-line);
          background: rgba(255, 255, 255, 0.94);
          backdrop-filter: saturate(1.4) blur(10px);
        }
      }

      .tab {
        display: grid;
        place-items: center;
        align-content: center;
        gap: 3px;
        border: 0;
        background: transparent;
        color: var(--bb-faint);
        font-size: 0.7rem;
        font-weight: 600;
        cursor: pointer;

        &.is-on {
          color: var(--bb-ink);

          app-icon {
            color: var(--bb-accent);
          }
        }
      }
    `,
  ],
})
export class TabbarComponent {
  readonly palette = inject(CommandPaletteService);
  readonly items = SHELL_NAV.filter((item) => item.path !== '/browse');
}
