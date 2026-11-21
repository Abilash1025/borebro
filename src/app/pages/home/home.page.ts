import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToyCatalogService } from '../../core/toy-catalog.service';
import { SurpriseService } from '../../core/surprise.service';
import { CategoryPillComponent } from '../../shared/category-pill/category-pill.component';
import { ToyCardComponent } from '../../shared/toy-card/toy-card.component';
import { BbLogoComponent } from '../../shared/logo/bb-logo.component';
import { Toy } from '../../data/toys';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, CategoryPillComponent, ToyCardComponent, BbLogoComponent],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
})
export class HomePage implements OnInit, OnDestroy {
  readonly catalog = inject(ToyCatalogService);
  readonly surprise = inject(SurpriseService);

  readonly toys = this.catalog.getAll();
  readonly categories = this.catalog.categories;
  readonly featured = this.catalog.getFeatured();
  readonly usefulTools = this.catalog.getByCategory('useful-tools');

  clock = '';
  featuredPick: Toy = this.usefulTools[0] ?? this.toys[0];
  private clockTimer?: ReturnType<typeof setInterval>;

  get gameCount(): number {
    return this.toys.filter((toy) => toy.category === 'mini-games').length;
  }

  ngOnInit(): void {
    this.tickClock();
    this.clockTimer = setInterval(() => this.tickClock(), 1000);
    this.featuredPick = this.usefulTools[Math.floor(Math.random() * this.usefulTools.length)] ?? this.catalog.getRandom();
  }

  ngOnDestroy(): void {
    if (this.clockTimer) clearInterval(this.clockTimer);
  }

  private tickClock(): void {
    this.clock = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}
