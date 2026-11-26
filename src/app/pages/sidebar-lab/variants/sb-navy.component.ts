import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToyCatalogService } from '../../../core/toy-catalog.service';
import { BbLogoComponent } from '../../../shared/logo/bb-logo.component';
import { ToyArtComponent } from '../../../shared/toy-art/toy-art.component';
import { UiIconComponent } from '../../../shared/ui-icon/ui-icon.component';
import { buildLabSidebar } from '../lab-data';

/** S3 Navy console: a deep navy floating panel; contrast does the elevating, content stays white. */
@Component({
  selector: 'app-sb-navy',
  standalone: true,
  imports: [RouterLink, BbLogoComponent, ToyArtComponent, UiIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="side">
      <div class="brand">
        <span class="brand__mark"><app-bb-logo [size]="26" /></span>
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
        <p class="pins__label">Pinned</p>
        @for (p of data.pins; track p.toy.id) {
          <a class="pin" [routerLink]="['/play', p.toy.id]">
            <span class="pin__art"><app-toy-art [id]="p.toy.id" [size]="18" /></span>
            <span class="pin__name">{{ p.toy.name }}</span>
            @if (p.best) {
              <span class="pin__best">{{ p.best }}</span>
            }
          </a>
        }
      </section>

      <div class="foot">
        <div class="streak">
          <span><app-icon name="flame" [size]="14" />{{ data.streak }}-day streak</span>
          <span class="streak__dots">
            @for (d of week; track $index) {
              <i [class.on]="$index < data.streak"></i>
            }
          </span>
        </div>
        <button type="button" class="surprise"><app-icon name="shuffle" [size]="16" />Surprise me</button>
      </div>
    </aside>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        padding: 10px 0 10px 10px;
      }

      .side {
        display: grid;
        grid-template-rows: auto auto minmax(0, 1fr) auto;
        width: 240px;
        height: 100%;
        overflow: hidden;
        border-radius: 18px;
        background:
          radial-gradient(120% 60% at 0% 0%, rgba(58, 99, 216, 0.28), transparent 60%),
          var(--bb-navy);
        color: #fff;
        box-shadow:
          0 2px 4px rgba(11, 31, 58, 0.12),
          0 22px 44px -14px rgba(11, 31, 58, 0.5);
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        padding: 1rem 1rem 0.75rem;
      }

      .brand__mark {
        display: grid;
        place-items: center;
        width: 36px;
        height: 36px;
        border-radius: 11px;
        background: #fff;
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
          color: rgba(255, 255, 255, 0.55);
        }
      }

      .nav {
        display: grid;
        gap: 2px;
        padding: 0.25rem 0.65rem 0.75rem;
      }

      .nav__item {
        display: flex;
        align-items: center;
        gap: 0.7rem;
        padding: 0.55rem 0.7rem;
        border-radius: 10px;
        font-size: 0.88rem;
        font-weight: 550;
        color: rgba(255, 255, 255, 0.68);

        &:hover {
          background: rgba(255, 255, 255, 0.07);
          color: #fff;
        }

        &.is-on {
          background: #fff;
          color: var(--bb-navy);
          font-weight: 650;
          box-shadow: 0 6px 14px -6px rgba(0, 0, 0, 0.5);

          .nav__count {
            background: var(--bb-navy-soft);
            color: var(--bb-navy);
          }
        }
      }

      .nav__count {
        margin-left: auto;
        padding: 0 0.4rem;
        border-radius: 99px;
        background: rgba(255, 255, 255, 0.1);
        font: 500 0.7rem/1.6 var(--bb-font-mono);
      }

      .pins {
        display: grid;
        align-content: start;
        gap: 2px;
        margin: 0 0.65rem;
        padding-top: 0.75rem;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
      }

      .pins__label {
        margin: 0 0.7rem 0.35rem;
        font-size: 0.66rem;
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: rgba(255, 255, 255, 0.45);
      }

      .pin {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.4rem 0.6rem;
        border-radius: 10px;
        font-size: 0.84rem;
        color: rgba(255, 255, 255, 0.85);

        &:hover {
          background: rgba(255, 255, 255, 0.07);
        }
      }

      .pin__art {
        display: grid;
        place-items: center;
        width: 28px;
        height: 28px;
        border-radius: 8px;
        background: #fff;
      }

      .pin__name {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .pin__best {
        font: 500 0.7rem var(--bb-font-mono);
        color: #f5c451;
      }

      .foot {
        display: grid;
        gap: 0.6rem;
        padding: 0.75rem;
      }

      .streak {
        display: grid;
        gap: 0.45rem;
        padding: 0.65rem 0.75rem;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.06);
        font-size: 0.78rem;
        font-weight: 600;

        > span:first-child {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
        }

        app-icon {
          color: #f5a04b;
        }
      }

      .streak__dots {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 4px;

        i {
          height: 5px;
          border-radius: 3px;
          background: rgba(255, 255, 255, 0.12);
        }

        .on {
          background: #f5a04b;
        }
      }

      .surprise {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        padding: 0.65rem;
        border: 0;
        border-radius: 12px;
        background: var(--bb-accent);
        color: #fff;
        font-size: 0.86rem;
        font-weight: 650;
        cursor: pointer;
      }
    `,
  ],
})
export class SbNavyComponent {
  readonly data = buildLabSidebar(inject(ToyCatalogService));
  readonly week = Array.from({ length: 7 });
}
