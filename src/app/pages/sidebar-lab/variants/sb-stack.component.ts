import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToyCatalogService } from '../../../core/toy-catalog.service';
import { BbLogoComponent } from '../../../shared/logo/bb-logo.component';
import { ToyArtComponent } from '../../../shared/toy-art/toy-art.component';
import { UiIconComponent } from '../../../shared/ui-icon/ui-icon.component';
import { buildLabSidebar } from '../lab-data';

/** S2 Stacked cards: the sidebar becomes four small floating cards (brand, nav, pinned tiles, surprise) on a tinted canvas. */
@Component({
  selector: 'app-sb-stack',
  standalone: true,
  imports: [RouterLink, BbLogoComponent, ToyArtComponent, UiIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="side">
      <div class="card brand">
        <app-bb-logo [size]="30" />
        <span class="brand__text"><strong>BoreBro</strong><span>Desk tools &amp; games</span></span>
        <span class="streak" title="Visit streak"><app-icon name="flame" [size]="13" />{{ data.streak }}</span>
      </div>

      <nav class="card nav">
        @for (n of data.nav; track n.item.path) {
          <a class="nav__item" [class.is-on]="n.active" [routerLink]="n.item.path">
            <span class="nav__icon"><app-icon [name]="n.item.icon" [size]="16" /></span>
            <span>{{ n.item.label }}</span>
            @if (n.count) {
              <span class="nav__count">{{ n.count }}</span>
            }
          </a>
        }
      </nav>

      <section class="card pins">
        <header class="pins__head">
          <span><app-icon name="star" [size]="13" [filled]="true" />Pinned</span>
          <a routerLink="/browse" [queryParams]="{ filter: 'favorites' }">All</a>
        </header>
        <div class="pins__grid">
          @for (p of data.pins; track p.toy.id) {
            <a class="tile" [attr.data-kind]="p.toy.kind" [routerLink]="['/play', p.toy.id]">
              <span class="tile__art"><app-toy-art [id]="p.toy.id" [size]="22" /></span>
              <strong>{{ p.toy.name }}</strong>
              <small>{{ p.best ? '★ ' + p.best : '~' + p.toy.minutes + ' min' }}</small>
            </a>
          }
        </div>
      </section>

      <button type="button" class="card surprise">
        <span class="surprise__icon"><app-icon name="shuffle" [size]="17" /></span>
        <span class="surprise__text"><strong>Surprise me</strong><small>43 things, one tap</small></span>
        <app-icon name="arrow" [size]="16" />
      </button>
    </aside>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        padding: 12px 0 12px 12px;
      }

      .side {
        display: grid;
        grid-template-rows: auto auto minmax(0, 1fr) auto;
        gap: 10px;
        width: 248px;
        height: 100%;
      }

      .card {
        border: 1px solid rgba(11, 31, 58, 0.06);
        border-radius: 16px;
        background: #fff;
        box-shadow:
          0 1px 2px rgba(11, 31, 58, 0.05),
          0 10px 24px -12px rgba(11, 31, 58, 0.16);
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.75rem 0.85rem;
      }

      .brand__text {
        display: grid;
        flex: 1;
        line-height: 1.2;

        strong {
          font-size: 0.96rem;
          letter-spacing: -0.02em;
        }

        span {
          font-size: 0.7rem;
          color: var(--bb-faint);
        }
      }

      .streak {
        display: inline-flex;
        align-items: center;
        gap: 0.2rem;
        padding: 0.2rem 0.45rem;
        border-radius: 99px;
        background: #fdf0e1;
        font: 600 0.72rem var(--bb-font-mono);
        color: #b4590f;
      }

      .nav {
        display: grid;
        gap: 2px;
        padding: 0.4rem;
      }

      .nav__item {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.4rem 0.5rem;
        border-radius: 10px;
        font-size: 0.86rem;
        font-weight: 550;
        color: var(--bb-muted);

        &:hover {
          background: var(--bb-soft);
        }

        &.is-on {
          background: var(--bb-navy);
          color: #fff;

          .nav__icon {
            background: rgba(255, 255, 255, 0.14);
            color: #fff;
          }

          .nav__count {
            color: rgba(255, 255, 255, 0.6);
          }
        }
      }

      .nav__icon {
        display: grid;
        place-items: center;
        width: 28px;
        height: 28px;
        border-radius: 8px;
        background: var(--bb-soft);
        color: var(--bb-ink);
      }

      .nav__count {
        margin-left: auto;
        font: 500 0.72rem var(--bb-font-mono);
        color: var(--bb-faint);
      }

      .pins {
        display: grid;
        align-content: start;
        gap: 0.6rem;
        padding: 0.75rem;
        min-height: 0;
        overflow-y: auto;
      }

      .pins__head {
        display: flex;
        justify-content: space-between;
        align-items: center;

        span {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.8rem;
          font-weight: 650;
        }

        app-icon {
          color: #d9a441;
        }

        a {
          font-size: 0.74rem;
          font-weight: 600;
          color: var(--bb-accent);
        }
      }

      .pins__grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
      }

      .tile {
        --tint: var(--bb-kind-tool-soft);
        display: grid;
        gap: 0.1rem;
        padding: 0.55rem;
        border-radius: 12px;
        background: var(--bb-soft);
        transition: transform 160ms var(--bb-ease), box-shadow 160ms var(--bb-ease);

        &[data-kind='game'] {
          --tint: var(--bb-kind-game-soft);
        }

        &[data-kind='chill'] {
          --tint: var(--bb-kind-chill-soft);
        }

        &:hover {
          background: #fff;
          box-shadow: 0 6px 14px -6px rgba(11, 31, 58, 0.25);
          transform: translateY(-1px);
        }

        strong {
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
          font-size: 0.78rem;
          font-weight: 620;
        }

        small {
          font: 500 0.66rem var(--bb-font-mono);
          color: var(--bb-faint);
        }
      }

      .tile__art {
        display: grid;
        place-items: center;
        width: 34px;
        height: 34px;
        margin-bottom: 0.3rem;
        border-radius: 10px;
        background: var(--tint);
      }

      .surprise {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        padding: 0.7rem 0.8rem;
        border: 0;
        background: linear-gradient(135deg, var(--bb-navy), #24407a);
        color: #fff;
        text-align: left;
        cursor: pointer;
        box-shadow: 0 12px 24px -10px rgba(11, 31, 58, 0.55);
      }

      .surprise__icon {
        display: grid;
        place-items: center;
        width: 34px;
        height: 34px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.14);
      }

      .surprise__text {
        display: grid;
        flex: 1;
        line-height: 1.25;

        strong {
          font-size: 0.86rem;
        }

        small {
          font-size: 0.7rem;
          opacity: 0.7;
        }
      }
    `,
  ],
})
export class SbStackComponent {
  readonly data = buildLabSidebar(inject(ToyCatalogService));
}
