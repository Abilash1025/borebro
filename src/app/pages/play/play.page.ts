import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NgComponentOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ToyCatalogService } from '../../core/toy-catalog.service';
import { SurpriseService } from '../../core/surprise.service';
import { TOY_COMPONENT_MAP } from '../../toys/toy-registry';

@Component({
  selector: 'app-play-page',
  standalone: true,
  imports: [RouterLink, NgComponentOutlet],
  templateUrl: './play.page.html',
  styleUrl: './play.page.scss',
})
export class PlayPage {
  private readonly route = inject(ActivatedRoute);
  readonly catalog = inject(ToyCatalogService);
  readonly surprise = inject(SurpriseService);

  readonly id = toSignal(this.route.paramMap.pipe(map((params) => params.get('id') ?? '')), {
    initialValue: '',
  });

  readonly toy = computed(() => this.catalog.getById(this.id()));
  readonly toyComponent = computed(() => TOY_COMPONENT_MAP[this.id()] ?? null);

  categoryName(slug: string): string {
    return this.catalog.getCategory(slug)?.name ?? slug;
  }
}
