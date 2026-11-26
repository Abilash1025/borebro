import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToyCatalogService } from '../../../core/toy-catalog.service';
import { BbLogoComponent } from '../../../shared/logo/bb-logo.component';
import { ToyArtComponent } from '../../../shared/toy-art/toy-art.component';
import { UiIconComponent } from '../../../shared/ui-icon/ui-icon.component';
import { buildLabSidebar } from '../lab-data';

/** S1 Floating card: today's sidebar lifted off the page edge, rounded, with a soft layered shadow. */
@Component({
  selector: 'app-sb-floating',
  standalone: true,
  imports: [RouterLink, BbLogoComponent, ToyArtComponent, UiIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="side">
      <div class="brand">
        <span class="brand__mark"><app-bb-logo [size]="28" /></span>
        <span class="brand__text"><strong>BoreBro</strong><span>Desk tools &amp; short games</span></span>
      </div>

      <nav class="nav">
        @for (n of data.nav; track n.item.path) {
          <a class="nav__item" [class.is-on]="n.active" [routerLink]="n.item.path">
            <app-icon [name]="n.item.icon" [size]="18" />
            <span>{{ n.item.label }}</span>
            @if (n.count) {
              <span class="nav__count">{{ n.count }}</span>
            }
          </a>
        }
      </nav>

      <section class="pins">
        <p class="pins__label"><app-icon name="star" [size]="12" [filled]="true" />Pinned <span>{{ data.pins.length }}</span></p>
        @for (p of data.pins; track p.toy.id) {
          <a class="pin" [routerLink]="['/play', p.toy.id]">
            <span class="pin__art" [attr.data-kind]="p.toy.kind"><app-toy-art [id]="p.toy.id" [size]="19" /></span>
            <span class="pin__text">
              <strong>{{ p.toy.name }}</strong>
              <small>
                @if (p.best) {
                  <app-icon name="trophy" [size]="11" />{{ p.best }}
                } @else {
                  {{ p.meta }}
                }
              </small>
            </span>
          </a>
        }
      </section>

      <button type="button" class="surprise">
        <app-icon name="shuffle" [size]="16" />
        <span><strong>Surprise me</strong><small>Open something random</small></span>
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
        width: 240px;
        height: 100%;
        overflow: hidden;
        border: 1px solid rgba(11, 31, 58, 0.07);
        border-radius: 20px;
        background: #fff;
        box-shadow:
          0 1px 2px rgba(11, 31, 58, 0.05),
          0 8px 20px -6px rgba(11, 31, 58, 0.1),
          0 24px 48px -16px rgba(11, 31, 58, 0.16);
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        padding: 1rem 1rem 0.6rem;
      }

      .brand__mark {
        display: grid;
        place-items: center;
        width: 36px;
        height: 36px;
        border-radius: 11px;
        background: var(--bb-soft);
        box-shadow: inset 0 0 0 1px var(--bb-line);
      }

      .brand__text {
        display: grid;
        line-height: 1.2;

        strong {
          font-size: 1rem;
          letter-spacing: -0.02em;
        }

        span {
          font-size: 0.72rem;
          color: var(--bb-faint);
        }
      }

      .nav {
        display: grid;
        gap: 2px;
        padding: 0.5rem 0.65rem 0.75rem;
      }

      .nav__item {
        position: relative;
        display: flex;
        align-items: center;
        gap: 0.7rem;
        padding: 0.55rem 0.7rem;
        border-radius: 10px;
        font-size: 0.88rem;
        font-weight: 550;
        color: var(--bb-muted);

        &:hover {
          background: var(--bb-soft);
          color: var(--bb-ink);
        }

        &.is-on {
          background: var(--bb-navy-soft);
          color: var(--bb-navy);
          font-weight: 650;
        }

        &.is-on::before {
          content: '';
          position: absolute;
          left: -0.65rem;
          top: 25%;
          bottom: 25%;
          width: 3px;
          border-radius: 0 3px 3px 0;
          background: var(--bb-accent);
        }
      }

      .nav__count {
        margin-left: auto;
        font: 500 0.72rem var(--bb-font-mono);
        color: var(--bb-faint);
      }

      .pins {
        display: grid;
        align-content: start;
        gap: 2px;
        margin: 0 0.65rem;
        padding: 0.75rem 0.4rem;
        border-top: 1px solid var(--bb-line);
      }

      .pins__label {
        display: flex;
        align-items: center;
        gap: 0.35rem;
        margin: 0 0.3rem 0.4rem;
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--bb-faint);

        app-icon {
          color: #d9a441;
        }

        span {
          padding: 0 0.35rem;
          border-radius: 99px;
          background: var(--bb-bg-deep);
          font-family: var(--bb-font-mono);
          letter-spacing: 0;
        }
      }

      .pin {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.4rem 0.35rem;
        border-radius: 10px;

        &:hover {
          background: var(--bb-soft);
        }
      }

      .pin__art {
        display: grid;
        place-items: center;
        width: 30px;
        height: 30px;
        flex: none;
        border-radius: 9px;
        background: var(--bb-kind-tool-soft);

        &[data-kind='game'] {
          background: var(--bb-kind-game-soft);
        }

        &[data-kind='chill'] {
          background: var(--bb-kind-chill-soft);
        }
      }

      .pin__text {
        display: grid;
        min-width: 0;
        line-height: 1.25;

        strong {
          font-size: 0.84rem;
          font-weight: 600;
        }

        small {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.72rem;
          color: var(--bb-faint);
        }
      }

      .surprise {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        margin: 0.65rem;
        padding: 0.7rem 0.8rem;
        border: 0;
        border-radius: 14px;
        background: var(--bb-navy);
        color: #fff;
        text-align: left;
        cursor: pointer;
        box-shadow: 0 6px 14px -4px rgba(11, 31, 58, 0.4);

        span {
          display: grid;
          line-height: 1.25;
        }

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
export class SbFloatingComponent {
  readonly data = buildLabSidebar(inject(ToyCatalogService));
}
