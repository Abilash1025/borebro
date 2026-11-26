import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToyCatalogService } from '../../core/toy-catalog.service';
import { ProgressService, formatTimeAgo } from '../../core/progress.service';
import { SurpriseService } from '../../core/surprise.service';
import { Toy } from '../../data/toys';
import { ToyArtComponent } from '../../shared/toy-art/toy-art.component';
import { ToyCardComponent } from '../../shared/toy-card/toy-card.component';
import { UiIconComponent } from '../../shared/ui-icon/ui-icon.component';

type GameTab = 'all' | 'puzzles' | 'words' | 'arcade' | 'sort' | 'idle';

const GAME_TABS: readonly { id: GameTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'puzzles', label: 'Puzzles' },
  { id: 'words', label: 'Words' },
  { id: 'arcade', label: 'Arcade' },
  { id: 'sort', label: 'Sort' },
  { id: 'idle', label: 'Idle' },
];

const QUICK_TOOL_IDS = ['coin-flip', 'dice-tray', 'password-forge', 'unit-lab'];
const FOCUS_SET = 4;
const RING_RADIUS = 46;
const SHELF_SIZE = 8;

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, ToyArtComponent, ToyCardComponent, UiIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage {
  readonly catalog = inject(ToyCatalogService);
  readonly progress = inject(ProgressService);
  readonly surprise = inject(SurpriseService);

  readonly toyCount = this.catalog.getAll().length;
  readonly tools = this.catalog.getByKind('tool');
  readonly games = this.catalog.getByKind('game');
  readonly chill = this.catalog.getByKind('chill');
  readonly newToys = this.catalog.getNew().slice(-6).reverse();
  readonly dailyGame = this.catalog.getDailyGame();
  readonly dailyCategory = this.catalog.getCategory(this.dailyGame.category)?.name ?? '';
  readonly quickTools = QUICK_TOOL_IDS.map((id) => this.catalog.getById(id)).filter((toy): toy is Toy => !!toy);
  readonly categories = this.catalog.categories.map((category) => ({
    ...category,
    count: this.catalog.getByCategory(category.slug).length,
    preview: this.catalog.getByCategory(category.slug).slice(0, 3),
  }));

  readonly gameTabs = GAME_TABS;
  readonly gameTab = signal<GameTab>('all');
  readonly shownGames = computed(() => {
    const tab = this.gameTab();
    const list = tab === 'all' ? this.games : this.catalog.getByCategory(tab);
    return list.slice(0, SHELF_SIZE);
  });

  readonly now = signal(new Date());
  readonly greeting = computed(() => {
    const hour = this.now().getHours();
    if (hour < 5) return 'Late night';
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  });
  readonly dateLine = computed(() =>
    this.now().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })
  );

  readonly dailyBest = computed(() => this.progress.bestLabel(this.dailyGame));
  readonly continueItems = computed(() =>
    this.progress.recentEntries().slice(0, 3).map((entry) => ({
      toy: entry.toy,
      when: formatTimeAgo(entry.at, this.now().getTime()),
      best: this.progress.bestLabel(entry.toy),
      category: this.catalog.getCategory(entry.toy.category)?.name ?? entry.toy.category,
    }))
  );
  readonly pinned = computed(() => this.progress.favoriteToys());

  readonly focusRounds = this.progress.focusRounds;
  readonly focusInSet = computed(() => this.focusRounds() % FOCUS_SET);
  readonly focusSet = FOCUS_SET;
  readonly ringRadius = RING_RADIUS;
  readonly ringLength = 2 * Math.PI * RING_RADIUS;
  readonly ringOffset = computed(() => this.ringLength * (1 - this.focusInSet() / FOCUS_SET));

  constructor() {
    const timer = setInterval(() => this.now.set(new Date()), 30_000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  setGameTab(tab: GameTab): void {
    this.gameTab.set(tab);
  }

  gameTabCount(tab: GameTab): number {
    return tab === 'all' ? this.games.length : this.catalog.getByCategory(tab).length;
  }
}
