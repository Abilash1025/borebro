import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ProgressService } from '../../core/progress.service';
import { SurpriseService } from '../../core/surprise.service';
import { ToyCatalogService } from '../../core/toy-catalog.service';
import { Toy } from '../../data/toys';
import { BbLogoComponent } from '../../shared/logo/bb-logo.component';
import { ToyArtComponent } from '../../shared/toy-art/toy-art.component';
import { UiIconComponent } from '../../shared/ui-icon/ui-icon.component';
import { SHELL_NAV, ShellNavItem } from '../nav-items';

const MAX_PINNED = 8;
const SUGGESTED_PIN_IDS = ['focus-timer', 'daily-word', 'bubble-wrap'];

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, BbLogoComponent, ToyArtComponent, UiIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  private readonly catalog = inject(ToyCatalogService);
  private readonly progress = inject(ProgressService);
  readonly surprise = inject(SurpriseService);

  readonly nav = SHELL_NAV;
  readonly streak = this.progress.streak;

  readonly pinnedCount = computed(() => this.progress.favoriteToys().length);
  readonly pinned = computed(() =>
    this.progress
      .favoriteToys()
      .slice(0, MAX_PINNED)
      .map((toy) => ({ toy, best: this.progress.bestLabel(toy), meta: this.metaFor(toy) }))
  );
  readonly pinnedOverflow = computed(() => Math.max(0, this.pinnedCount() - MAX_PINNED));

  /** Shown only while nothing is pinned, so the section is never an empty box. */
  readonly suggestions = SUGGESTED_PIN_IDS.map((id) => this.catalog.getById(id)).filter(
    (toy): toy is Toy => !!toy
  );

  countFor(item: ShellNavItem): number | null {
    if (item.countOf === null) return null;
    if (item.countOf === 'all') return this.catalog.getAll().length;
    return this.catalog.getByKind(item.countOf).length;
  }

  togglePin(toy: Toy): void {
    this.progress.toggleFavorite(toy.id);
  }

  private metaFor(toy: Toy): string {
    return `${this.catalog.kindLabel(toy.kind)} · ~${toy.minutes} min`;
  }
}
