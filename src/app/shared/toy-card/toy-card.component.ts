import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Toy } from '../../data/toys';
import { ToyCatalogService } from '../../core/toy-catalog.service';
import { BbIconComponent } from '../icon/bb-icon.component';

@Component({
  selector: 'app-toy-card',
  standalone: true,
  imports: [RouterLink, BbIconComponent],
  template: `
    <a class="tile" [routerLink]="['/play', toy.id]" [style.animation-delay]="delay">
      <div class="tile__icon">
        <app-bb-icon [name]="iconName" [size]="42" />
      </div>
      <div class="tile__body">
        <p class="tile__cat">{{ categoryName }}</p>
        <h3>{{ toy.name }}</h3>
        <p>{{ toy.tagline }}</p>
        <span class="tile__play">Play</span>
      </div>
    </a>
  `,
  styles: [
    `
      .tile {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 1rem;
        padding: 1.15rem 1.2rem;
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-panel);
        box-shadow: none;
        min-height: 132px;
        animation: bb-stagger-in 520ms var(--bb-ease) both;
        transition: background 180ms var(--bb-ease), border-color 180ms var(--bb-ease), transform 180ms var(--bb-ease);
      }

      .tile:hover {
        background: var(--bb-white);
        border-color: rgba(20, 20, 20, 0.28);
        transform: translateY(-2px);
      }

      .tile__icon {
        width: 64px;
        height: 64px;
        border-radius: 14px;
        display: grid;
        place-items: center;
        background: var(--bb-bg-deep);
        filter: grayscale(1) contrast(1.1);
      }

      .tile__cat {
        margin: 0 0 0.25rem;
        font-size: 0.7rem;
        font-weight: 650;
        text-transform: uppercase;
        letter-spacing: 0.1em;
        color: var(--bb-muted);
      }

      h3 {
        margin: 0 0 0.3rem;
        font-size: 1.45rem;
        font-family: var(--bb-font-display);
      }

      p {
        margin: 0;
        color: var(--bb-muted);
        font-size: 0.92rem;
      }

      .tile__play {
        display: inline-block;
        margin-top: 0.75rem;
        font-size: 0.82rem;
        font-weight: 650;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        border-bottom: 1px solid var(--bb-ink);
        padding-bottom: 0.1rem;
      }
    `,
  ],
})
export class ToyCardComponent {
  @Input({ required: true }) toy!: Toy;
  @Input() index = 0;

  constructor(private readonly catalog: ToyCatalogService) {}

  get delay(): string {
    return `${Math.min(this.index, 10) * 40}ms`;
  }

  get categoryName(): string {
    return this.catalog.getCategory(this.toy.category)?.name ?? this.toy.category;
  }

  get iconName(): string {
    return this.catalog.getCategory(this.toy.category)?.icon ?? 'spark';
  }
}
