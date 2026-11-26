import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ProgressService } from '../../core/progress.service';
import { ToyCatalogService } from '../../core/toy-catalog.service';
import { Category, ToyKind } from '../../data/categories';
import { Toy } from '../../data/toys';
import { ToyCardComponent } from '../../shared/toy-card/toy-card.component';
import { UiIconComponent, UiIconName } from '../../shared/ui-icon/ui-icon.component';

/** Which slice of the catalog a collection route shows (set via route `data.scope`). */
export type CollectionScope = ToyKind | 'all' | 'category';

type SortMode = 'featured' | 'az' | 'quick';
type BrowseFilter = ToyKind | 'all' | 'pinned';

interface ScopeCopy {
  title: string;
  tagline: string;
  icon: UiIconName;
}

const SORTS: readonly { id: SortMode; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'az', label: 'A–Z' },
  { id: 'quick', label: 'Quickest' },
];

const BROWSE_FILTERS: readonly { id: BrowseFilter; label: string }[] = [
  { id: 'all', label: 'Everything' },
  { id: 'tool', label: 'Tools' },
  { id: 'game', label: 'Games' },
  { id: 'chill', label: 'Chill' },
  { id: 'pinned', label: 'Pinned' },
];

export function kindPath(kind: ToyKind): string {
  switch (kind) {
    case 'tool':
      return '/tools';
    case 'game':
      return '/games';
    case 'chill':
      return '/chill';
    default: {
      const unhandled: never = kind;
      throw new Error(`Unhandled toy kind: ${String(unhandled)}`);
    }
  }
}

function kindCopy(kind: ToyKind): ScopeCopy {
  switch (kind) {
    case 'tool':
      return { title: 'Desk tools', tagline: 'Timers, notes, converters and pickers that actually save you a minute.', icon: 'tools' };
    case 'game':
      return { title: 'Short games', tagline: 'Puzzles, words, arcade and idle loops. Clear rules, quick rounds, a best score to beat.', icon: 'games' };
    case 'chill':
      return { title: 'Chill & curious', tagline: 'Fidgets, doodles, trivia and silly decisions. No score pressure.', icon: 'chill' };
    default: {
      const unhandled: never = kind;
      throw new Error(`Unhandled toy kind: ${String(unhandled)}`);
    }
  }
}

function isScope(value: unknown): value is CollectionScope {
  return value === 'tool' || value === 'game' || value === 'chill' || value === 'all' || value === 'category';
}

@Component({
  selector: 'app-category-page',
  standalone: true,
  imports: [RouterLink, ToyCardComponent, UiIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './category.page.html',
  styleUrl: './category.page.scss',
})
export class CategoryPage {
  private readonly route = inject(ActivatedRoute);
  private readonly catalog = inject(ToyCatalogService);
  private readonly progress = inject(ProgressService);
  private readonly title = inject(Title);

  readonly sorts = SORTS;
  readonly browseFilters = BROWSE_FILTERS;

  readonly scope = toSignal(
    this.route.data.pipe(
      map((data) => {
        const scope = data['scope'];
        if (isScope(scope)) return scope;
        console.error('[BoreBro] Collection route is missing a valid data.scope; showing the full catalog.', data);
        return 'all' as const;
      })
    ),
    { initialValue: 'all' as CollectionScope }
  );
  readonly slug = toSignal(this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')), { initialValue: '' });
  private readonly filterParam = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('filter'))),
    { initialValue: null }
  );

  readonly query = signal('');
  readonly sort = signal<SortMode>('featured');
  readonly browseFilter = signal<BrowseFilter>('all');

  /** The category being shown, when on /category/:slug. */
  readonly category = computed<Category | undefined>(() =>
    this.scope() === 'category' ? this.catalog.getCategory(this.slug()) : undefined
  );

  /** The kind this page belongs to (drives crumbs, chips and tint). */
  readonly kind = computed<ToyKind | null>(() => {
    const scope = this.scope();
    switch (scope) {
      case 'tool':
      case 'game':
      case 'chill':
        return scope;
      case 'category':
        return this.category()?.kind ?? null;
      case 'all':
        return null;
      default: {
        const unhandled: never = scope;
        throw new Error(`Unhandled collection scope: ${String(unhandled)}`);
      }
    }
  });

  readonly copy = computed<ScopeCopy>(() => {
    const scope = this.scope();
    switch (scope) {
      case 'tool':
      case 'game':
      case 'chill':
        return kindCopy(scope);
      case 'all':
        return { title: 'Browse everything', tagline: 'Every tool, game and chill toy on the desk, in one place.', icon: 'browse' };
      case 'category': {
        const category = this.category();
        return category
          ? { title: category.name, tagline: category.tagline, icon: kindCopy(category.kind).icon }
          : { title: 'Category not found', tagline: 'That shelf does not exist. Pick one below or browse everything.', icon: 'browse' };
      }
      default: {
        const unhandled: never = scope;
        throw new Error(`Unhandled collection scope: ${String(unhandled)}`);
      }
    }
  });

  readonly kindLabel = computed(() => {
    const kind = this.kind();
    return kind ? kindCopy(kind).title : null;
  });
  readonly kindTotal = computed(() => {
    const kind = this.kind();
    return kind ? this.catalog.getByKind(kind).length : 0;
  });
  readonly kindLink = computed(() => {
    const kind = this.kind();
    return kind ? kindPath(kind) : null;
  });

  /** Category chips: siblings within the kind (or every category on /browse). */
  readonly chips = computed(() => {
    const kind = this.kind();
    const list = kind ? this.catalog.categories.filter((category) => category.kind === kind) : this.catalog.categories;
    return list.map((category) => ({ ...category, count: this.catalog.getByCategory(category.slug).length }));
  });
  readonly showChips = computed(() => this.chips().length > 1 || this.scope() === 'all');

  private readonly baseToys = computed<Toy[]>(() => {
    const scope = this.scope();
    switch (scope) {
      case 'tool':
      case 'game':
      case 'chill':
        return this.catalog.getByKind(scope);
      case 'category':
        return this.catalog.getByCategory(this.slug());
      case 'all':
        return this.filterBrowse(this.catalog.getAll(), this.browseFilter());
      default: {
        const unhandled: never = scope;
        throw new Error(`Unhandled collection scope: ${String(unhandled)}`);
      }
    }
  });

  readonly toys = computed<Toy[]>(() => {
    const q = this.query().trim().toLowerCase();
    const matches = q
      ? this.baseToys().filter((toy) => {
          const category = this.catalog.getCategory(toy.category)?.name ?? '';
          return `${toy.name} ${toy.tagline} ${category}`.toLowerCase().includes(q);
        })
      : this.baseToys();
    return this.sortToys(matches, this.sort());
  });

  readonly totalInScope = computed(() => this.baseToys().length);

  constructor() {
    effect(() => {
      const filter = this.filterParam();
      untracked(() => this.browseFilter.set(filter === 'favorites' ? 'pinned' : 'all'));
    });

    effect(() => {
      if (this.scope() === 'category') this.title.setTitle(`${this.copy().title} · BoreBro`);
    });
  }

  onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  clearSearch(): void {
    this.query.set('');
  }

  setSort(mode: SortMode): void {
    this.sort.set(mode);
  }

  setBrowseFilter(filter: BrowseFilter): void {
    this.browseFilter.set(filter);
  }

  private filterBrowse(toys: Toy[], filter: BrowseFilter): Toy[] {
    switch (filter) {
      case 'all':
        return toys;
      case 'pinned': {
        const ids = this.progress.favoriteIds();
        return toys.filter((toy) => ids.has(toy.id));
      }
      case 'tool':
      case 'game':
      case 'chill':
        return toys.filter((toy) => toy.kind === filter);
      default: {
        const unhandled: never = filter;
        throw new Error(`Unhandled browse filter: ${String(unhandled)}`);
      }
    }
  }

  private sortToys(toys: Toy[], mode: SortMode): Toy[] {
    switch (mode) {
      case 'featured':
        return toys;
      case 'az':
        return [...toys].sort((a, b) => a.name.localeCompare(b.name));
      case 'quick':
        return [...toys].sort((a, b) => a.minutes - b.minutes || a.name.localeCompare(b.name));
      default: {
        const unhandled: never = mode;
        throw new Error(`Unhandled sort mode: ${String(unhandled)}`);
      }
    }
  }
}
