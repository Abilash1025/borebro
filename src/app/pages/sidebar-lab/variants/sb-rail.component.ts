import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToyCatalogService } from '../../../core/toy-catalog.service';
import { BbLogoComponent } from '../../../shared/logo/bb-logo.component';
import { ToyArtComponent } from '../../../shared/toy-art/toy-art.component';
import { UiIconComponent } from '../../../shared/ui-icon/ui-icon.component';
import { buildLabSidebar } from '../lab-data';

/** S4 Rail + drawer: a slim labelled icon rail for sections, plus an elevated drawer that is all about your pins. */
@Component({
  selector: 'app-sb-rail',
  standalone: true,
  imports: [RouterLink, BbLogoComponent, ToyArtComponent, UiIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap">
      <nav class="rail">
        <span class="rail__logo"><app-bb-logo [size]="28" /></span>
        @for (n of data.nav; track n.item.path) {
          <a class="rail__item" [class.is-on]="n.active" [routerLink]="n.item.path">
            <span class="rail__icon"><app-icon [name]="n.item.icon" [size]="19" /></span>
            <span class="rail__label">{{ n.item.label === 'Browse all' ? 'All' : n.item.label }}</span>
          </a>
        }
        <button type="button" class="rail__surprise" title="Surprise me"><app-icon name="shuffle" [size]="18" /></button>
      </nav>

      <aside class="drawer">
        <header class="drawer__head">
          <strong>Your desk</strong>
          <span><app-icon name="flame" [size]="12" />{{ data.streak }} days</span>
        </header>

        <p class="drawer__label">Pinned</p>
        <div class="drawer__pins">
          @for (p of data.pins; track p.toy.id) {
            <a class="pin" [attr.data-kind]="p.toy.kind" [routerLink]="['/play', p.toy.id]">
              <span class="pin__art"><app-toy-art [id]="p.toy.id" [size]="22" /></span>
              <span class="pin__text">
                <strong>{{ p.toy.name }}</strong>
                <small>{{ p.meta }}</small>
              </span>
              @if (p.best) {
                <span class="pin__best"><app-icon name="trophy" [size]="11" />{{ p.best }}</span>
              } @else {
                <span class="pin__play"><app-icon name="play" [size]="11" [filled]="true" /></span>
              }
            </a>
          }
        </div>

        <div class="drawer__tip">
          <app-icon name="star" [size]="14" />
          <span>Tap the star on any card to pin it here.</span>
        </div>
      </aside>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
      }

      .wrap {
        display: flex;
        height: 100%;
      }

      .rail {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        width: 72px;
        padding: 0.9rem 0;
        background: var(--bb-soft);
        border-right: 1px solid var(--bb-line);
      }

      .rail__logo {
        display: grid;
        place-items: center;
        width: 42px;
        height: 42px;
        margin-bottom: 0.7rem;
        border-radius: 13px;
        background: #fff;
        box-shadow:
          0 1px 2px rgba(11, 31, 58, 0.06),
          0 6px 14px -6px rgba(11, 31, 58, 0.2);
      }

      .rail__item {
        display: grid;
        justify-items: center;
        gap: 3px;
        width: 60px;
        padding: 0.35rem 0;
        border-radius: 12px;
        color: var(--bb-muted);

        &:hover .rail__icon {
          background: var(--bb-bg-deep);
        }

        &.is-on {
          color: var(--bb-navy);

          .rail__icon {
            background: #fff;
            color: var(--bb-accent);
            box-shadow:
              0 1px 2px rgba(11, 31, 58, 0.08),
              0 6px 12px -6px rgba(11, 31, 58, 0.25);
          }
        }
      }

      .rail__icon {
        display: grid;
        place-items: center;
        width: 40px;
        height: 32px;
        border-radius: 10px;
        transition: background 140ms var(--bb-ease);
      }

      .rail__label {
        font-size: 0.66rem;
        font-weight: 600;
      }

      .rail__surprise {
        display: grid;
        place-items: center;
        width: 42px;
        height: 42px;
        margin-top: auto;
        border: 0;
        border-radius: 13px;
        background: var(--bb-navy);
        color: #fff;
        cursor: pointer;
      }

      .drawer {
        display: grid;
        grid-template-rows: auto auto minmax(0, 1fr) auto;
        width: 212px;
        margin: 10px 0 10px -6px;
        padding: 0.9rem 0.7rem;
        border: 1px solid rgba(11, 31, 58, 0.06);
        border-radius: 18px;
        background: #fff;
        box-shadow:
          0 1px 2px rgba(11, 31, 58, 0.05),
          0 18px 40px -16px rgba(11, 31, 58, 0.22);
      }

      .drawer__head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 0.3rem 0.6rem;

        strong {
          font-size: 1rem;
          letter-spacing: -0.02em;
        }

        span {
          display: inline-flex;
          align-items: center;
          gap: 0.2rem;
          padding: 0.15rem 0.45rem;
          border-radius: 99px;
          background: #fdf0e1;
          font: 600 0.68rem var(--bb-font-mono);
          color: #b4590f;
        }
      }

      .drawer__label {
        margin: 0.2rem 0.3rem 0.45rem;
        font-size: 0.66rem;
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--bb-faint);
      }

      .drawer__pins {
        display: grid;
        align-content: start;
        gap: 6px;
      }

      .pin {
        --tint: var(--bb-kind-tool-soft);
        display: flex;
        align-items: center;
        gap: 0.55rem;
        padding: 0.45rem;
        border: 1px solid var(--bb-line);
        border-radius: 12px;
        transition: border-color 140ms var(--bb-ease), box-shadow 140ms var(--bb-ease);

        &[data-kind='game'] {
          --tint: var(--bb-kind-game-soft);
        }

        &[data-kind='chill'] {
          --tint: var(--bb-kind-chill-soft);
        }

        &:hover {
          border-color: var(--bb-line-strong);
          box-shadow: 0 6px 14px -8px rgba(11, 31, 58, 0.3);
        }
      }

      .pin__art {
        display: grid;
        place-items: center;
        width: 34px;
        height: 34px;
        flex: none;
        border-radius: 10px;
        background: var(--tint);
      }

      .pin__text {
        display: grid;
        flex: 1;
        min-width: 0;
        line-height: 1.25;

        strong {
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
          font-size: 0.82rem;
          font-weight: 620;
        }

        small {
          font-size: 0.68rem;
          color: var(--bb-faint);
        }
      }

      .pin__best {
        display: inline-flex;
        align-items: center;
        gap: 0.2rem;
        font: 500 0.68rem var(--bb-font-mono);
        color: #8a5a0b;
      }

      .pin__play {
        display: grid;
        place-items: center;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: var(--bb-soft);
        color: var(--bb-navy);
      }

      .drawer__tip {
        display: flex;
        gap: 0.45rem;
        padding: 0.6rem;
        border-radius: 12px;
        background: var(--bb-soft);
        font-size: 0.72rem;
        line-height: 1.4;
        color: var(--bb-muted);

        app-icon {
          flex: none;
          color: #d9a441;
        }
      }
    `,
  ],
})
export class SbRailComponent {
  readonly data = buildLabSidebar(inject(ToyCatalogService));
}
