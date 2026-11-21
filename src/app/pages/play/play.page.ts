import { Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgComponentOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ToyCatalogService } from '../../core/toy-catalog.service';
import { ProgressService } from '../../core/progress.service';
import { SurpriseService } from '../../core/surprise.service';
import { TOY_COMPONENT_MAP } from '../../toys/toy-registry';
import { ToyCardComponent } from '../../shared/toy-card/toy-card.component';
import { ProximityFieldDirective } from '../../shared/proximity-field.directive';

@Component({
  selector: 'app-play-page',
  standalone: true,
  imports: [RouterLink, NgComponentOutlet, ToyCardComponent, ProximityFieldDirective],
  templateUrl: './play.page.html',
  styleUrl: './play.page.scss',
})
export class PlayPage {
  private readonly route = inject(ActivatedRoute);
  readonly catalog = inject(ToyCatalogService);
  readonly progress = inject(ProgressService);
  readonly surprise = inject(SurpriseService);

  readonly id = toSignal(this.route.paramMap.pipe(map((params) => params.get('id') ?? '')), {
    initialValue: '',
  });

  readonly toy = computed(() => this.catalog.getById(this.id()));
  readonly toyComponent = computed(() => TOY_COMPONENT_MAP[this.id()] ?? null);
  readonly related = computed(() => this.catalog.getRelated(this.id(), 4));
  readonly neighbours = computed(() => this.catalog.getNeighbours(this.id()));
  readonly bestLabel = computed(() => {
    const toy = this.toy();
    return toy ? this.progress.bestLabel(toy) : null;
  });
  readonly isFavorite = computed(() => this.progress.favoriteIds().has(this.id()));

  constructor() {
    effect(() => {
      const id = this.id();
      if (id && this.catalog.getById(id)) this.progress.recordVisit(id);
    });
  }

  categoryName(slug: string): string {
    return this.catalog.getCategory(slug)?.name ?? slug;
  }

  kindLabel(): string {
    const toy = this.toy();
    if (!toy) return 'Item';
    return this.catalog.kindLabel(toy.kind);
  }

  tipText(): string {
    const toy = this.toy();
    if (!toy) return '';
    switch (toy.kind) {
      case 'tool':
        return 'Usable tool. Notes and settings stay on this device.';
      case 'game':
        return 'Short session game. Personal bests are saved locally.';
      case 'chill':
        return 'No pressure. Poke around, then jump back to work.';
      default: {
        const unhandled: never = toy.kind;
        return unhandled;
      }
    }
  }

  toggleFavorite(): void {
    this.progress.toggleFavorite(this.id());
  }
}
