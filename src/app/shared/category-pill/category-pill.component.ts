import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Category } from '../../data/categories';

@Component({
  selector: 'app-category-pill',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <a
      class="pill"
      [routerLink]="['/category', category.slug]"
      routerLinkActive="pill--active"
    >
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
        background: transparent;
        font-weight: 550;
        font-size: 0.88rem;
        white-space: nowrap;
        color: var(--bb-ink);
        transition: background 160ms var(--bb-ease), border-color 160ms var(--bb-ease);
      }

      .pill:hover {
        background: rgba(20, 20, 20, 0.04);
        border-color: rgba(20, 20, 20, 0.28);
      }

      .pill--active {
        background: var(--bb-ink);
        border-color: var(--bb-ink);
        color: var(--bb-bg);
      }
    `,
  ],
})
export class CategoryPillComponent {
  @Input({ required: true }) category!: Category;
}
