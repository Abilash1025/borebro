import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Toy } from '../../data/toys';
import { ToyCatalogService } from '../../core/toy-catalog.service';
import { ProgressService } from '../../core/progress.service';
import { ToyArtComponent } from '../toy-art/toy-art.component';
import { ToyPreviewComponent } from '../toy-preview/toy-preview.component';
import { UiIconComponent } from '../ui-icon/ui-icon.component';

/**
 * Catalog card. Full: live-preview screen that animates on hover, then name, meta and tagline.
 * Compact: a list row. The whole card is one link; the pin star sits above it.
 */
@Component({
  selector: 'app-toy-card',
  standalone: true,
  imports: [NgTemplateOutlet, RouterLink, ToyArtComponent, ToyPreviewComponent, UiIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-kind]': 'toy.kind',
  },
  template: `
    @if (compact) {
      <article class="card card--compact" [style.animation-delay]="delay">
        <span class="card__art" aria-hidden="true">
          <app-toy-art [id]="toy.id" [size]="22" />
        </span>

        <div class="card__body">
          <h3 class="card__title">
            <a class="card__link" [routerLink]="['/play', toy.id]">{{ toy.name }}</a>
            @if (toy.isNew) {
              <span class="bb-badge bb-badge--new">New</span>
            }
          </h3>
          <p class="card__sub">{{ kindLabel }} · {{ categoryName }} · ~{{ toy.minutes }} min</p>
        </div>

        @if (best(); as value) {
          <span class="card__best" [title]="toy.score?.label ?? 'Best'">
            <app-icon name="trophy" [size]="13" />{{ value }}
          </span>
        }

        <ng-container *ngTemplateOutlet="pin" />
      </article>
    } @else {
      <article class="card" [style.animation-delay]="delay">
        <div class="card__screen" aria-hidden="true">
          <span class="card__live"><i></i>Preview</span>
          <app-toy-preview [toy]="toy" />
        </div>
        <ng-container *ngTemplateOutlet="pin" />

        <div class="card__head">
          <span class="card__art card__art--desk" aria-hidden="true">
            <app-toy-art [id]="toy.id" [size]="22" />
          </span>
          <div class="card__body">
            <h3 class="card__title">
              <a class="card__link" [routerLink]="['/play', toy.id]">{{ toy.name }}</a>
              @if (toy.isNew) {
                <span class="bb-badge bb-badge--new">New</span>
              }
            </h3>
            <p class="card__sub">{{ categoryName }} · ~{{ toy.minutes }} min</p>
          </div>
          @if (best(); as value) {
            <span class="card__best card__best--chip" [title]="toy.score?.label ?? 'Best'">
              <app-icon name="trophy" [size]="12" />{{ value }}
            </span>
          }
        </div>

        <p class="card__tagline">{{ toy.tagline }}</p>
      </article>
    }

    <ng-template #pin>
      <button
        type="button"
        class="card__fav"
        [class.is-on]="isFavorite()"
        [attr.aria-pressed]="isFavorite()"
        [attr.aria-label]="(isFavorite() ? 'Unpin ' : 'Pin ') + toy.name"
        [attr.title]="isFavorite() ? 'Pinned' : 'Pin to sidebar'"
        (click)="toggleFavorite()"
      >
        <app-icon name="star" [size]="15" [filled]="isFavorite()" />
      </button>
    </ng-template>
  `,
  styles: [
    `
      :host {
        --tint: var(--bb-kind-tool-soft);
        --tone: var(--bb-kind-tool);
        display: block;
        min-width: 0;
      }

      :host([data-kind='game']) {
        --tint: var(--bb-kind-game-soft);
        --tone: var(--bb-kind-game);
      }

      :host([data-kind='chill']) {
        --tint: var(--bb-kind-chill-soft);
        --tone: var(--bb-kind-chill);
      }

      .card {
        position: relative;
        display: grid;
        grid-template-rows: auto auto 1fr;
        height: 100%;
        border: 1px solid var(--bb-line);
        border-radius: 16px;
        background: var(--bb-white);
        animation: bb-stagger-in 420ms var(--bb-ease) both;
        transition:
          border-color 200ms var(--bb-ease),
          box-shadow 200ms var(--bb-ease);
      }

      .card:hover {
        border-color: var(--bb-line-strong);
        box-shadow: var(--bb-shadow-soft);
      }

      .card:has(.card__link:focus-visible) {
        box-shadow: var(--bb-focus);
      }

      /* Preview screen */
      .card__screen {
        position: relative;
        height: 150px;
        margin: 0.55rem 0.55rem 0;
        overflow: hidden;
        border: 1px solid var(--bb-line);
        border-radius: 11px;
        background:
          radial-gradient(circle at 1px 1px, rgba(11, 31, 58, 0.08) 1px, transparent 0) 0 0 / 12px 12px,
          var(--bb-soft);
      }

      .card__live {
        position: absolute;
        top: 0.55rem;
        left: 0.6rem;
        z-index: 1;
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        font-size: 0.66rem;
        font-weight: 600;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: var(--bb-faint);

        i {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--bb-line-strong);
          transition:
            background 200ms ease,
            box-shadow 200ms ease;
        }
      }

      .card:hover .card__live i,
      .card:focus-within .card__live i {
        background: #e5484d;
        box-shadow: 0 0 0 3px rgba(229, 72, 77, 0.2);
      }

      /* Text */
      .card__head {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        padding: 0.85rem 0.95rem 0.3rem;
        min-width: 0;
      }

      .card__body {
        display: grid;
        flex: 1;
        gap: 0.1rem;
        min-width: 0;
      }

      .card__title {
        display: flex;
        align-items: center;
        gap: 0.45rem;
        min-width: 0;
        margin: 0;
        font-size: 1rem;
        font-weight: 640;
        letter-spacing: -0.02em;
      }

      .card__link {
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .card__link::after {
        content: '';
        position: absolute;
        inset: 0;
        z-index: 1;
        border-radius: inherit;
      }

      .card__link:focus-visible {
        box-shadow: none;
      }

      .card__sub {
        margin: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-size: 0.76rem;
        color: var(--bb-muted);
      }

      .card__tagline {
        display: -webkit-box;
        margin: 0;
        padding: 0 0.95rem 0.95rem;
        overflow: hidden;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        font-size: 0.84rem;
        line-height: 1.45;
        color: var(--bb-muted);
      }

      .card__best {
        display: inline-flex;
        flex-shrink: 0;
        align-items: center;
        gap: 0.3rem;
        font-family: var(--bb-font-mono);
        font-size: 0.76rem;
        font-weight: 500;
        color: var(--bb-ink);

        app-icon {
          color: #c08a1e;
        }
      }

      .card__best--chip {
        gap: 0.25rem;
        padding: 0.2rem 0.45rem;
        border-radius: 6px;
        background: #fbf3df;
        font-size: 0.74rem;
        color: #8a5a0b;
      }

      /* Pin */
      .card__fav {
        position: absolute;
        top: calc(0.55rem + 0.45rem);
        right: calc(0.55rem + 0.45rem);
        z-index: 2;
        display: grid;
        place-items: center;
        width: 28px;
        height: 28px;
        border: 0;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.85);
        color: var(--bb-faint);
        cursor: pointer;
        transition:
          background 160ms var(--bb-ease),
          color 160ms var(--bb-ease);
      }

      .card__fav:hover {
        background: var(--bb-white);
        color: var(--bb-ink);
      }

      .card__fav.is-on {
        color: #d9a441;
      }

      /* Compact list row */
      .card--compact {
        grid-template-columns: auto minmax(0, 1fr) auto auto;
        grid-template-rows: none;
        align-items: center;
        gap: 0.75rem;
        padding: 0.65rem 0.7rem;
        border-radius: 12px;
      }

      .card__art {
        display: grid;
        place-items: center;
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: var(--tint);
        color: var(--bb-ink);
        transition: transform 220ms var(--bb-ease);
      }

      .card__art--desk {
        display: none;
        width: 42px;
        height: 42px;
        border-radius: 13px;
        flex-shrink: 0;
      }

      .card--compact:hover .card__art {
        transform: rotate(-4deg) scale(1.04);
      }

      .card--compact .card__title {
        font-size: 0.92rem;
      }

      .card--compact .card__sub {
        font-size: 0.8rem;
      }

      .card--compact .card__fav {
        position: static;
        background: transparent;
      }

      .card--compact .card__fav:hover {
        background: var(--bb-bg-deep);
      }

      @media (max-width: 899px) {
        .card:not(.card--compact) {
          grid-template-rows: auto;
          min-height: 112px;
          padding: 12px;
        }

        .card:not(.card--compact) .card__screen,
        .card:not(.card--compact) .card__tagline,
        .card:not(.card--compact) .card__best--chip {
          display: none;
        }

        .card:not(.card--compact) .card__art--desk {
          display: grid;
        }

        .card:not(.card--compact) .card__head {
          align-items: start;
          padding: 0;
          padding-right: 1.6rem;
        }

        .card:not(.card--compact) .card__title {
          font-size: 0.9rem;
          flex-wrap: wrap;
        }

        .card:not(.card--compact) .card__link {
          white-space: normal;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .card:not(.card--compact) .card__sub {
          white-space: normal;
          line-height: 1.3;
        }

        .card:not(.card--compact) .card__fav {
          top: 6px;
          right: 6px;
          width: 40px;
          height: 40px;
          background: transparent;
        }

        .card--compact {
          min-height: 64px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .card,
        .card__art {
          animation: none;
          transition: none;
        }
      }
    `,
  ],
})
export class ToyCardComponent {
  private readonly catalog = inject(ToyCatalogService);
  private readonly progress = inject(ProgressService);
  private readonly toyState = signal<Toy | null>(null);

  @Input({ required: true })
  set toy(value: Toy) {
    this.toyState.set(value);
  }
  get toy(): Toy {
    const toy = this.toyState();
    if (!toy) throw new Error('[BoreBro] app-toy-card rendered without a toy input.');
    return toy;
  }

  @Input() index = 0;
  @Input() compact = false;

  readonly isFavorite = computed(() => {
    const toy = this.toyState();
    return !!toy && this.progress.favoriteIds().has(toy.id);
  });

  readonly best = computed(() => {
    const toy = this.toyState();
    return toy ? this.progress.bestLabel(toy) : null;
  });

  get delay(): string {
    return `${Math.min(this.index, 10) * 30}ms`;
  }

  get categoryName(): string {
    return this.catalog.getCategory(this.toy.category)?.name ?? this.toy.category;
  }

  get kindLabel(): string {
    return this.catalog.kindLabel(this.toy.kind);
  }

  toggleFavorite(): void {
    this.progress.toggleFavorite(this.toy.id);
  }
}
