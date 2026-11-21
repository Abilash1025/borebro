import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Category } from '../../data/categories';

@Component({
  selector: 'app-category-pill',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <a class="pill" [routerLink]="['/category', category.slug]" routerLinkActive="pill--active">
      {{ category.name }}
    </a>
  `,
  styles: [
    `
      .pill {
        display: inline-flex;
        align-items: center;
        padding: 0.55rem 0.95rem;
        border: 1px solid var(--bb-line);
        border-radius: 999px;
        background: var(--bb-white);
        font-weight: 650;
        font-size: 0.86rem;
        white-space: nowrap;
        color: var(--bb-navy);
      }

      .pill:hover {
        border-color: var(--bb-line-strong);
        background: var(--bb-panel);
      }

      .pill--active {
        background: var(--bb-navy);
        border-color: var(--bb-navy);
        color: var(--bb-white);
      }
    `,
  ],
})
export class CategoryPillComponent {
  @Input({ required: true }) category!: Category;
}
