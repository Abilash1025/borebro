import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Router } from '@angular/router';
import { CommandPaletteService } from '../../core/command-palette.service';
import { isTypingTarget } from '../../core/platform';
import { ProgressService } from '../../core/progress.service';
import { SurpriseService } from '../../core/surprise.service';
import { ToyCatalogService } from '../../core/toy-catalog.service';
import { Toy } from '../../data/toys';
import { ToyArtComponent } from '../toy-art/toy-art.component';
import { UiIconComponent, UiIconName } from '../ui-icon/ui-icon.component';

interface PaletteBase {
  id: string;
  label: string;
  detail: string;
}

type PaletteItem =
  | (PaletteBase & { type: 'toy'; toy: Toy })
  | (PaletteBase & { type: 'nav'; icon: UiIconName; path: string })
  | (PaletteBase & { type: 'surprise'; icon: UiIconName });

interface PaletteGroup {
  label: string;
  items: PaletteItem[];
}

const MAX_RESULTS = 10;
const MAX_RECENTS = 4;

@Component({
  selector: 'app-command-palette',
  standalone: true,
  imports: [ToyArtComponent, UiIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './command-palette.component.html',
  styleUrl: './command-palette.component.scss',
})
export class CommandPaletteComponent {
  readonly palette = inject(CommandPaletteService);
  private readonly catalog = inject(ToyCatalogService);
  private readonly progress = inject(ProgressService);
  private readonly surprise = inject(SurpriseService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  private readonly input = viewChild<ElementRef<HTMLInputElement>>('input');
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');
  private returnFocusTo: HTMLElement | null = null;

  readonly query = signal('');
  readonly activeIndex = signal(0);

  private readonly navItems: PaletteItem[] = [
    { type: 'nav', id: 'nav-home', label: 'Home', detail: 'Dashboard', icon: 'home', path: '/' },
    { type: 'nav', id: 'nav-tools', label: 'All tools', detail: 'Timers, notes, converters', icon: 'tools', path: '/tools' },
    { type: 'nav', id: 'nav-games', label: 'All games', detail: 'Puzzles, words, arcade', icon: 'games', path: '/games' },
    { type: 'nav', id: 'nav-chill', label: 'Chill & curious', detail: 'Fidgets, trivia, facts', icon: 'chill', path: '/chill' },
    { type: 'nav', id: 'nav-browse', label: 'Browse everything', detail: 'Full catalog', icon: 'browse', path: '/browse' },
  ];

  private readonly surpriseItem: PaletteItem = {
    type: 'surprise',
    id: 'action-surprise',
    label: 'Surprise me',
    detail: 'Open something random',
    icon: 'shuffle',
  };

  readonly groups = computed<PaletteGroup[]>(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) {
      const recents = this.progress.recentToys().slice(0, MAX_RECENTS).map((toy) => this.toyItem(toy));
      const groups: PaletteGroup[] = [];
      if (recents.length) groups.push({ label: 'Recent', items: recents });
      groups.push({ label: 'Jump to', items: [...this.navItems, this.surpriseItem] });
      return groups;
    }

    const toys = this.catalog.search(q).slice(0, MAX_RESULTS).map((toy) => this.toyItem(toy));
    const nav = [...this.navItems, this.surpriseItem].filter((item) =>
      `${item.label} ${item.detail}`.toLowerCase().includes(q)
    );
    const groups: PaletteGroup[] = [];
    if (toys.length) groups.push({ label: 'Tools & games', items: toys });
    if (nav.length) groups.push({ label: 'Jump to', items: nav });
    return groups;
  });

  readonly flatItems = computed(() => this.groups().flatMap((group) => group.items));
  readonly activeId = computed(() => {
    const item = this.flatItems()[this.activeIndex()];
    return item ? this.optionId(item) : null;
  });

  constructor() {
    effect(() => {
      const open = this.palette.isOpen();
      untracked(() => (open ? this.onOpened() : this.onClosed()));
    });

    inject(DestroyRef).onDestroy(() => this.unlockScroll());
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent): void {
    const isShortcut = event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey);
    if (isShortcut) {
      event.preventDefault();
      this.palette.toggle();
      return;
    }
    const isSlash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey;
    if (isSlash && !this.palette.isOpen() && !isTypingTarget(event.target)) {
      event.preventDefault();
      this.palette.open();
    }
  }

  onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(0);
  }

  onKeydown(event: KeyboardEvent): void {
    const count = this.flatItems().length;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (count) this.moveActive((this.activeIndex() + 1) % count);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (count) this.moveActive((this.activeIndex() - 1 + count) % count);
        break;
      case 'Enter': {
        event.preventDefault();
        const item = this.flatItems()[this.activeIndex()];
        if (item) this.run(item);
        break;
      }
      case 'Escape':
        event.preventDefault();
        this.palette.close();
        break;
      case 'Tab':
        // Focus stays on the search field; the list is driven by the arrow keys.
        event.preventDefault();
        break;
      default:
        break;
    }
  }

  setActive(item: PaletteItem): void {
    const index = this.flatItems().indexOf(item);
    if (index >= 0) this.activeIndex.set(index);
  }

  isActive(item: PaletteItem): boolean {
    return this.flatItems()[this.activeIndex()] === item;
  }

  optionId(item: PaletteItem): string {
    return `palette-${item.id}`;
  }

  toyOf(item: PaletteItem): Toy | null {
    return item.type === 'toy' ? item.toy : null;
  }

  iconOf(item: PaletteItem): UiIconName {
    switch (item.type) {
      case 'toy':
        return 'arrow';
      case 'nav':
      case 'surprise':
        return item.icon;
      default: {
        const unhandled: never = item;
        throw new Error(`Unhandled palette item: ${JSON.stringify(unhandled)}`);
      }
    }
  }

  run(item: PaletteItem): void {
    this.palette.close();
    switch (item.type) {
      case 'toy':
        void this.router.navigate(['/play', item.toy.id]);
        break;
      case 'nav':
        void this.router.navigateByUrl(item.path);
        break;
      case 'surprise':
        this.surprise.go();
        break;
      default: {
        const unhandled: never = item;
        throw new Error(`Unhandled palette item: ${JSON.stringify(unhandled)}`);
      }
    }
  }

  private toyItem(toy: Toy): PaletteItem {
    const category = this.catalog.getCategory(toy.category)?.name ?? toy.category;
    return {
      type: 'toy',
      id: `toy-${toy.id}`,
      label: toy.name,
      detail: `${this.catalog.kindLabel(toy.kind)} · ${category} · ~${toy.minutes} min`,
      toy,
    };
  }

  private moveActive(index: number): void {
    this.activeIndex.set(index);
    const item = this.flatItems()[index];
    if (!item) return;
    queueMicrotask(() => {
      this.list()?.nativeElement.querySelector(`#${this.optionId(item)}`)?.scrollIntoView({ block: 'nearest' });
    });
  }

  private onOpened(): void {
    const active = this.document.activeElement;
    this.returnFocusTo = active instanceof HTMLElement ? active : null;
    this.query.set('');
    this.activeIndex.set(0);
    this.document.body.style.overflow = 'hidden';
    this.document.documentElement.style.overflow = 'hidden';
    setTimeout(() => this.input()?.nativeElement.focus());
  }

  private onClosed(): void {
    this.unlockScroll();
    this.returnFocusTo?.focus?.();
    this.returnFocusTo = null;
  }

  private unlockScroll(): void {
    this.document.body.style.overflow = '';
    this.document.documentElement.style.overflow = '';
  }
}
