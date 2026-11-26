import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ToyCatalogService } from '../../core/toy-catalog.service';
import { Toy } from '../../data/toys';
import { UiIconComponent } from '../../shared/ui-icon/ui-icon.component';
import { CardPreviewComponent } from './card-preview.component';

interface LabCard {
  toy: Toy;
  category: string;
  kindLabel: string;
  cta: string;
  /** Sample best so every direction shows both the "has score" and "no score" states. */
  best: string | null;
  serial: string;
  art: string;
  tilt: number;
}

interface LabDirection {
  id: string;
  code: string;
  name: string;
  idea: string;
}

const SAMPLE_IDS = ['twenty48', 'focus-timer', 'bubble-wrap', 'snake'];
const SAMPLE_BESTS: Record<string, string> = { twenty48: '4,096', snake: '38' };
const STICKER_TILTS = [-6, 4, -3, 7];

/** Dev-only comparison page for toy card directions. Pins here are local to the page, not saved. */
@Component({
  selector: 'app-card-lab-page',
  standalone: true,
  imports: [NgTemplateOutlet, RouterLink, UiIconComponent, CardPreviewComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './card-lab.page.html',
  styleUrl: './card-lab.page.scss',
})
export class CardLabPage {
  private readonly catalog = inject(ToyCatalogService);

  readonly directions: LabDirection[] = [
    { id: 'd1', code: 'D1', name: 'Ticket', idea: 'A collectible ticket: numbered, 3D art floating on a glow, tear-off stub with time, best and Play.' },
    { id: 'd2', code: 'D2', name: 'Cover', idea: 'Portrait cover tile like an app store: art bleeds off a soft gradient, frosted glass info bar.' },
    { id: 'd3', code: 'D3', name: 'Live preview', idea: 'Shows a tiny animated preview of the actual toy. Hover a card to play it.' },
    { id: 'd4', code: 'D4', name: 'Reveal', idea: 'Calm by default. Hover expands the card to show the first steps and a big Play button.' },
    { id: 'd5', code: 'D5', name: 'Sticker', idea: 'Die-cut 3D sticker taped on paper, highlighter name, little stamps. The most playful.' },
  ];

  readonly cards: LabCard[] = SAMPLE_IDS.map((id) => this.catalog.getById(id))
    .filter((toy): toy is Toy => !!toy)
    .map((toy, index) => ({
      toy,
      category: this.catalog.getCategory(toy.category)?.name ?? toy.category,
      kindLabel: this.catalog.kindLabel(toy.kind),
      cta: this.catalog.kindCta(toy.kind),
      best: SAMPLE_BESTS[toy.id] ?? null,
      serial: String(this.catalog.getAll().indexOf(toy) + 1).padStart(3, '0'),
      art: `art/fluent/${toy.id}.png`,
      tilt: STICKER_TILTS[index % STICKER_TILTS.length],
    }));

  private readonly pinnedState = signal<ReadonlySet<string>>(new Set(['focus-timer']));

  isPinned(card: LabCard): boolean {
    return this.pinnedState().has(card.toy.id);
  }

  togglePin(card: LabCard): void {
    this.pinnedState.update((current) => {
      const next = new Set(current);
      if (next.has(card.toy.id)) next.delete(card.toy.id);
      else next.add(card.toy.id);
      return next;
    });
  }
}
