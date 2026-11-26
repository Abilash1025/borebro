import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToyCatalogService } from '../../../core/toy-catalog.service';
import { BbLogoComponent } from '../../../shared/logo/bb-logo.component';
import { ToyArtComponent } from '../../../shared/toy-art/toy-art.component';
import { UiIconComponent } from '../../../shared/ui-icon/ui-icon.component';
import { buildLabSidebar } from '../lab-data';

/** S5 Frosted glass: translucent panel over a soft color wash; color-coded section chips and a 2×2 pin board. */
@Component({
  selector: 'app-sb-glass',
  standalone: true,
  imports: [RouterLink, BbLogoComponent, ToyArtComponent, UiIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="side">
      <div class="brand">
        <app-bb-logo [size]="30" />
        <strong>BoreBro</strong>
      </div>

      <nav class="nav">
        @for (n of data.nav; track n.item.path) {
          <a class="nav__item" [class.is-on]="n.active" [attr.data-path]="n.item.path" [routerLink]="n.item.path">
            <span class="nav__chip"><app-icon [name]="n.item.icon" [size]="16" /></span>
            <span>{{ n.item.label }}</span>
            @if (n.count) {
              <span class="nav__count">{{ n.count }}</span>
            }
          </a>
        }
      </nav>

      <section class="board">
        <p class="board__label"><app-icon name="star" [size]="12" [filled]="true" />Pin board</p>
        <div class="board__grid">
          @for (p of data.pins; track p.toy.id) {
            <a class="tile" [attr.data-kind]="p.toy.kind" [routerLink]="['/play', p.toy.id]">
              @if (p.best) {
                <span class="tile__best">{{ p.best }}</span>
              }
              <app-toy-art [id]="p.toy.id" [size]="30" />
              <strong>{{ p.toy.name }}</strong>
            </a>
          }
        </div>
      </section>

      <button type="button" class="surprise">
        <app-icon name="sparkle" [size]="16" />
        <span>Surprise me</span>
        <app-icon class="surprise__go" name="arrow" [size]="15" />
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
        width: 244px;
        height: 100%;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.85);
        border-radius: 22px;
        background: rgba(255, 255, 255, 0.62);
        backdrop-filter: blur(18px) saturate(1.4);
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.9),
          0 1px 2px rgba(11, 31, 58, 0.05),
          0 20px 44px -18px rgba(11, 31, 58, 0.25);
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 1.1rem 1.1rem 0.7rem;

        strong {
          font-size: 1.1rem;
          letter-spacing: -0.03em;
        }
      }

      .nav {
        display: grid;
        gap: 2px;
        padding: 0.3rem 0.65rem 0.8rem;
      }

      .nav__item {
        --chip: var(--bb-navy);
        display: flex;
        align-items: center;
        gap: 0.65rem;
        padding: 0.4rem 0.5rem;
        border-radius: 12px;
        font-size: 0.88rem;
        font-weight: 560;
        color: var(--bb-ink-soft);

        &[data-path='/tools'] {
          --chip: var(--bb-accent);
        }

        &[data-path='/games'] {
          --chip: var(--bb-success);
        }

        &[data-path='/chill'] {
          --chip: var(--bb-warn);
        }

        &[data-path='/browse'] {
          --chip: #5f6b7d;
        }

        &:hover {
          background: rgba(255, 255, 255, 0.6);
        }

        &.is-on {
          background: #fff;
          box-shadow: 0 4px 12px -6px rgba(11, 31, 58, 0.25);
          font-weight: 650;
        }
      }

      .nav__chip {
        display: grid;
        place-items: center;
        width: 30px;
        height: 30px;
        border-radius: 9px;
        background: color-mix(in srgb, var(--chip) 14%, #fff);
        color: var(--chip);
      }

      .is-on .nav__chip {
        background: var(--chip);
        color: #fff;
      }

      .nav__count {
        margin-left: auto;
        font: 500 0.72rem var(--bb-font-mono);
        color: var(--bb-faint);
      }

      .board {
        display: grid;
        align-content: start;
        gap: 0.5rem;
        padding: 0 0.75rem;
      }

      .board__label {
        display: flex;
        align-items: center;
        gap: 0.35rem;
        margin: 0 0.2rem;
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--bb-muted);

        app-icon {
          color: #d9a441;
        }
      }

      .board__grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }

      .tile {
        --tint: var(--bb-kind-tool-soft);
        position: relative;
        display: grid;
        justify-items: center;
        gap: 0.35rem;
        padding: 0.85rem 0.4rem 0.6rem;
        border: 1px solid rgba(255, 255, 255, 0.9);
        border-radius: 14px;
        background: linear-gradient(180deg, #fff, var(--tint));
        box-shadow: 0 4px 10px -6px rgba(11, 31, 58, 0.2);
        transition: transform 160ms var(--bb-ease);

        &[data-kind='game'] {
          --tint: var(--bb-kind-game-soft);
        }

        &[data-kind='chill'] {
          --tint: var(--bb-kind-chill-soft);
        }

        &:hover {
          transform: translateY(-2px) rotate(-1deg);
        }

        strong {
          max-width: 100%;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
          font-size: 0.74rem;
          font-weight: 620;
        }
      }

      .tile__best {
        position: absolute;
        top: 5px;
        right: 5px;
        padding: 0 0.3rem;
        border-radius: 5px;
        background: #fbf3df;
        font: 600 0.6rem/1.5 var(--bb-font-mono);
        color: #8a5a0b;
      }

      .surprise {
        display: flex;
        align-items: center;
        gap: 0.55rem;
        margin: 0.75rem;
        padding: 0.65rem 0.8rem;
        border: 1px solid rgba(255, 255, 255, 0.9);
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.75);
        font-size: 0.86rem;
        font-weight: 650;
        color: var(--bb-navy);
        cursor: pointer;

        app-icon {
          color: var(--bb-accent);
        }

        .surprise__go {
          margin-left: auto;
          color: var(--bb-muted);
        }
      }
    `,
  ],
})
export class SbGlassComponent {
  readonly data = buildLabSidebar(inject(ToyCatalogService));
}
