import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToyCatalogService, ToyKind } from '../../core/toy-catalog.service';
import { ProgressService } from '../../core/progress.service';
import { SurpriseService } from '../../core/surprise.service';
import { CategoryPillComponent } from '../../shared/category-pill/category-pill.component';
import { ToyCardComponent } from '../../shared/toy-card/toy-card.component';
import { BbLogoComponent } from '../../shared/logo/bb-logo.component';
import { ProximityFieldDirective } from '../../shared/proximity-field.directive';
import { Toy } from '../../data/toys';

type FilterKind = ToyKind | 'all';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, FormsModule, CategoryPillComponent, ToyCardComponent, BbLogoComponent, ProximityFieldDirective],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage implements OnInit, OnDestroy {
  readonly catalog = inject(ToyCatalogService);
  readonly progress = inject(ProgressService);
  readonly surprise = inject(SurpriseService);

  readonly toys = this.catalog.getAll();
  readonly categories = this.catalog.categories;
  readonly featured = this.catalog.getFeatured();
  readonly usefulTools = this.catalog.getByKind('tool');
  readonly games = this.catalog.getByKind('game');
  readonly chill = this.catalog.getByKind('chill');
  readonly wordPlay = this.catalog.getByCategory('words');
  readonly puzzleGames = this.catalog.getByCategory('puzzles');
  readonly sortGames = this.catalog.getByCategory('sort');
  readonly idleGames = this.catalog.getByCategory('idle');
  readonly arcadeGames = this.catalog.getByCategory('arcade');
  readonly newGames = this.catalog.getNew();
  readonly dailyGame = this.catalog.getDailyGame();

  query = '';
  filter: FilterKind = 'all';
  clock = '';
  greeting = 'Good evening';
  private clockTimer?: ReturnType<typeof setInterval>;

  get filteredToys(): Toy[] {
    return this.catalog.search(this.query, this.filter);
  }

  get isSearching(): boolean {
    return this.query.trim().length > 0;
  }

  get recentToys(): Toy[] {
    return this.progress.recentToys();
  }

  get favoriteToys(): Toy[] {
    return this.progress.favoriteToys();
  }

  get emptyMessage(): string {
    if (this.query.trim()) return `No matches for “${this.query.trim()}”. Try another word.`;
    return 'Nothing in this filter yet.';
  }

  get dailyBest(): string | null {
    return this.progress.bestLabel(this.dailyGame);
  }

  ngOnInit(): void {
    this.tickClock();
    this.clockTimer = setInterval(() => this.tickClock(), 1000);
  }

  ngOnDestroy(): void {
    if (this.clockTimer) clearInterval(this.clockTimer);
  }

  setFilter(filter: FilterKind): void {
    this.filter = filter;
    if (typeof document !== 'undefined') {
      document.getElementById('browse')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  clearSearch(): void {
    this.query = '';
    this.filter = 'all';
  }

  private tickClock(): void {
    const now = new Date();
    this.clock = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const hour = now.getHours();
    if (hour < 12) this.greeting = 'Good morning';
    else if (hour < 18) this.greeting = 'Good afternoon';
    else this.greeting = 'Good evening';
  }
}
