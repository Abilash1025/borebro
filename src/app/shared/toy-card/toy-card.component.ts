import { Component, Input, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Toy } from '../../data/toys';
import { ToyCatalogService } from '../../core/toy-catalog.service';
import { ProgressService } from '../../core/progress.service';
import { ToyArtComponent } from '../toy-art/toy-art.component';

/** Live catalog card — cream/navy theme, text left + icon right, proximity scale. */
@Component({
  selector: 'app-toy-card',
  standalone: true,
  imports: [RouterLink, ToyArtComponent],
  host: {
    '[class.kind-game]': 'isGame',
    '[class.kind-tool]': 'isTool',
    '[class.kind-chill]': 'isChill',
  },
  template: `
    <article class="tile" [class.tile--compact]="compact" [style.animation-delay]="delay">
      <div class="tile__row">
        <div class="tile__body">
          <div class="tile__badges">
            <span class="kind">{{ kindLabel }}</span>
            @if (toy.isNew && !compact) {
              <span class="kind kind--new">New</span>
            }
          </div>
          @if (!compact) {
            <p class="tile__cat">{{ categoryName }}</p>
          }
          <h3>
            <a class="tile__link" [routerLink]="['/play', toy.id]">{{ toy.name }}</a>
          </h3>
          @if (!compact) {
            <p class="tile__tagline">{{ toy.tagline }}</p>
          }
          <div class="tile__meta">
            <span>~{{ toy.minutes }} min</span>
            @if (best(); as value) {
              <span class="tile__best" [title]="toy.score?.label ?? 'Best'">★ {{ value }}</span>
            }
          </div>
        </div>

        <div class="tile__icon" aria-hidden="true">
          <app-toy-art [id]="toy.id" [size]="compact ? 28 : 36" />
        </div>
      </div>

      <button
        type="button"
        class="tile__fav"
        [class.on]="isFavorite()"
        [attr.aria-pressed]="isFavorite()"
        [attr.aria-label]="(isFavorite() ? 'Remove ' : 'Save ') + toy.name + (isFavorite() ? ' from favorites' : ' to favorites')"
        (click)="toggleFavorite()"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" />
        </svg>
      </button>
    </article>
  `,
  styles: [
    `
      :host {
        --accent: var(--bb-navy);
        --tint: var(--bb-navy-soft);
        display: block;
        min-width: 0;
        transform: scale(0.97);
        transform-origin: center center;
        transition: transform 180ms ease;
        will-change: transform;
      }

      :host(.kind-game) {
        --accent: var(--bb-success);
        --tint: #e5eee8;
      }

      :host(.kind-tool) {
        --accent: var(--bb-ink-soft);
        --tint: var(--bb-navy-soft);
      }

      :host(.kind-chill) {
        --accent: #6b5340;
        --tint: #efe6d6;
      }

      :host(.near) {
        z-index: 2;
      }

      .tile {
        position: relative;
        height: 100%;
        padding: 1.05rem 1.05rem 1rem;
        border: 1px solid var(--bb-line);
        border-radius: 22px;
        background: var(--bb-white);
        overflow: hidden;
        animation: bb-stagger-in 520ms var(--bb-ease) both;
        transition: border-color 180ms ease, box-shadow 180ms ease, background 180ms ease;
      }

      :host(.near) .tile {
        border-color: var(--bb-line-strong);
        background: var(--bb-panel);
        box-shadow: var(--bb-shadow-soft);
      }

      .tile__row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: start;
        gap: 0.85rem;
        padding-right: 2.1rem;
      }

      .tile__body {
        display: grid;
        align-content: start;
        gap: 0.28rem;
        min-width: 0;
      }

      .tile__icon {
        width: 56px;
        height: 56px;
        border-radius: 16px;
        display: grid;
        place-items: center;
        flex-shrink: 0;
        background: var(--tint);
        color: var(--bb-navy);
        border: 1px solid var(--bb-line);
      }

      :host(.near) .tile__icon {
        border-color: color-mix(in srgb, var(--accent) 28%, var(--bb-line));
        box-shadow: 0 8px 18px rgba(11, 31, 58, 0.08);
      }

      .tile__badges {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.35rem;
        margin-bottom: 0.15rem;
      }

      .kind {
        display: inline-flex;
        align-items: center;
        padding: 0.22rem 0.5rem;
        border-radius: 999px;
        background: var(--tint);
        color: var(--accent);
        font-size: 0.66rem;
        font-weight: 750;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }

      .kind--new {
        background: var(--bb-navy);
        color: var(--bb-white);
      }

      .tile__cat {
        margin: 0;
        font-size: 0.68rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: var(--bb-muted);
      }

      h3 {
        margin: 0;
        font-size: 1.4rem;
        color: var(--bb-navy);
      }

      .tile__link::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
      }

      .tile__link:focus-visible {
        outline: none;
      }

      :host:has(.tile__link:focus-visible) .tile {
        box-shadow: var(--bb-focus), var(--bb-shadow-soft);
      }

      .tile__tagline {
        margin: 0;
        color: var(--bb-muted);
        font-size: 0.92rem;
        line-height: 1.45;
      }

      .tile__meta {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem 0.75rem;
        margin-top: 0.35rem;
        font-size: 0.8rem;
        font-weight: 650;
        color: var(--bb-muted);
      }

      .tile__best {
        color: var(--bb-navy);
      }

      .tile__fav {
        position: absolute;
        right: 0.65rem;
        top: 0.65rem;
        z-index: 2;
        display: grid;
        place-items: center;
        width: 36px;
        height: 36px;
        border: 1px solid var(--bb-line);
        border-radius: 50%;
        background: rgba(255, 252, 246, 0.94);
        color: var(--bb-navy);
        cursor: pointer;
        transition: transform 160ms var(--bb-ease), background 160ms var(--bb-ease);
      }

      .tile__fav path {
        fill: transparent;
        stroke: currentColor;
        stroke-width: 1.8;
        stroke-linejoin: round;
      }

      .tile__fav:hover {
        transform: scale(1.08);
      }

      .tile__fav.on {
        background: var(--bb-navy);
        color: var(--bb-white);
        border-color: var(--bb-navy);
      }

      .tile__fav.on path {
        fill: currentColor;
      }

      .tile--compact {
        padding: 0.75rem 0.85rem;
      }

      .tile--compact .tile__row {
        align-items: center;
        padding-right: 2.4rem;
      }

      .tile--compact .tile__badges {
        display: none;
      }

      .tile--compact .tile__icon {
        width: 44px;
        height: 44px;
        border-radius: 14px;
      }

      .tile--compact h3 {
        font-size: 1.15rem;
      }

      .tile--compact .tile__meta {
        margin-top: 0.1rem;
      }

      .tile--compact .tile__fav {
        top: 50%;
        transform: translateY(-50%);
      }

      .tile--compact .tile__fav:hover {
        transform: translateY(-50%) scale(1.08);
      }

      @media (prefers-reduced-motion: reduce) {
        :host {
          transform: none !important;
          transition: none;
        }
        .tile {
          animation: none;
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
    return this.toyState()!;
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

  get isGame(): boolean {
    return this.toyState()?.kind === 'game';
  }

  get isTool(): boolean {
    return this.toyState()?.kind === 'tool';
  }

  get isChill(): boolean {
    return this.toyState()?.kind === 'chill';
  }

  get delay(): string {
    return `${Math.min(this.index, 10) * 35}ms`;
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
