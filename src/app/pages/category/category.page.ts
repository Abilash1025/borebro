import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ToyCatalogService } from '../../core/toy-catalog.service';
import { CategoryPillComponent } from '../../shared/category-pill/category-pill.component';
import { ToyCardComponent } from '../../shared/toy-card/toy-card.component';
import { ProximityFieldDirective } from '../../shared/proximity-field.directive';

@Component({
  selector: 'app-category-page',
  standalone: true,
  imports: [RouterLink, CategoryPillComponent, ToyCardComponent, ProximityFieldDirective],
  templateUrl: './category.page.html',
  styleUrl: './category.page.scss',
})
export class CategoryPage {
  private readonly route = inject(ActivatedRoute);
  readonly catalog = inject(ToyCatalogService);

  readonly slug = toSignal(this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')), {
    initialValue: '',
  });

  get category() {
    return this.catalog.getCategory(this.slug());
  }

  get toys() {
    return this.catalog.getByCategory(this.slug());
  }
}
