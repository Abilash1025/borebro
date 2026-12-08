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
          gap: 2px;
          height: calc(var(--bb-tabbar) + env(safe-area-inset-bottom, 0px));
          padding: 6px 4px calc(6px + env(safe-area-inset-bottom, 0px));
          border-top: 1px solid var(--bb-line);
          background: #fff;
        }
      }

      .tab {
        display: grid;
        place-items: center;
        align-content: center;
        gap: 2px;
        min-height: 56px;
        border: 0;
        border-radius: 14px;
        background: transparent;
        color: var(--bb-muted);
        font-size: 0.68rem;
        font-weight: 700;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;

        &.is-on {
          background: var(--bb-navy-soft);
          color: var(--bb-navy);

          app-icon {
            color: var(--bb-navy);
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
