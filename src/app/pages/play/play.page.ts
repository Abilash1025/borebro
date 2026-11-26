import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DOCUMENT, NgComponentOutlet } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ToyCatalogService } from '../../core/toy-catalog.service';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { SurpriseService } from '../../core/surprise.service';
import { TOY_COMPONENT_MAP } from '../../toys/toy-registry';
import { ToyArtComponent } from '../../shared/toy-art/toy-art.component';
import { UiIconComponent } from '../../shared/ui-icon/ui-icon.component';
import { kindPath } from '../category/category.page';

type CopyState = 'idle' | 'copied' | 'failed';

const COPY_RESET_MS = 1800;

@Component({
  selector: 'app-play-page',
  standalone: true,
  imports: [RouterLink, NgComponentOutlet, ToyArtComponent, UiIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './play.page.html',
  styleUrl: './play.page.scss',
})
export class PlayPage {
  private readonly route = inject(ActivatedRoute);
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  readonly catalog = inject(ToyCatalogService);
  readonly progress = inject(ProgressService);
  readonly sound = inject(SoundService);
  readonly surprise = inject(SurpriseService);

  private readonly stage = viewChild<ElementRef<HTMLElement>>('stage');
  private copyTimer?: ReturnType<typeof setTimeout>;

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
  readonly category = computed(() => {
    const toy = this.toy();
    return toy ? this.catalog.getCategory(toy.category) : undefined;
  });
  readonly kindLink = computed(() => {
    const toy = this.toy();
    return toy ? kindPath(toy.kind) : '/browse';
  });

  readonly copyState = signal<CopyState>('idle');
  readonly isFullscreen = signal(false);
  readonly canFullscreen =
    typeof this.document.documentElement.requestFullscreen === 'function' && this.document.fullscreenEnabled !== false;

  constructor() {
    effect(() => {
      const id = this.id();
      if (id && this.catalog.getById(id)) untracked(() => this.progress.recordVisit(id));
    });

    effect(() => {
      const toy = this.toy();
      this.title.setTitle(toy ? `${toy.name} · BoreBro` : 'Not found · BoreBro');
    });

    inject(DestroyRef).onDestroy(() => {
      if (this.copyTimer) clearTimeout(this.copyTimer);
      if (this.document.fullscreenElement) {
        this.document.exitFullscreen().catch((error: unknown) => {
          console.error('[BoreBro] Could not leave full screen while closing the play page.', error);
        });
      }
    });
  }

  @HostListener('document:fullscreenchange')
  onFullscreenChange(): void {
    const stage = this.stage()?.nativeElement;
    this.isFullscreen.set(!!stage && this.document.fullscreenElement === stage);
  }

  kindLabel(): string {
    const toy = this.toy();
    return toy ? this.catalog.kindLabel(toy.kind) : 'Item';
  }

  kindTitle(): string {
    const toy = this.toy();
    if (!toy) return 'Browse';
    switch (toy.kind) {
      case 'tool':
        return 'Tools';
      case 'game':
        return 'Games';
      case 'chill':
        return 'Chill';
      default: {
        const unhandled: never = toy.kind;
        throw new Error(`Unhandled toy kind: ${String(unhandled)}`);
      }
    }
  }

  savedNote(): string {
    const toy = this.toy();
    if (!toy) return '';
    switch (toy.kind) {
      case 'tool':
        return 'Notes and settings stay in this browser. Nothing is uploaded.';
      case 'game':
        return 'Finish a round to set a personal best. Scores stay on this device.';
      case 'chill':
        return 'No score, no pressure. Poke around, then get back to it.';
      default: {
        const unhandled: never = toy.kind;
        throw new Error(`Unhandled toy kind: ${String(unhandled)}`);
      }
    }
  }

  toggleFavorite(): void {
    this.progress.toggleFavorite(this.id());
  }

  async copyLink(): Promise<void> {
    if (this.copyTimer) clearTimeout(this.copyTimer);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API is not available in this browser.');
      await navigator.clipboard.writeText(this.document.location.href);
      this.copyState.set('copied');
    } catch (error) {
      console.error('[BoreBro] Could not copy the page link.', error);
      this.copyState.set('failed');
    }
    this.copyTimer = setTimeout(() => this.copyState.set('idle'), COPY_RESET_MS);
  }

  async toggleFullscreen(): Promise<void> {
    try {
      if (this.document.fullscreenElement) {
        await this.document.exitFullscreen();
        return;
      }
      const stage = this.stage()?.nativeElement;
      if (!stage) throw new Error('Play stage element is not rendered.');
      await stage.requestFullscreen();
    } catch (error) {
      console.error('[BoreBro] Full screen toggle failed.', error);
    }
  }
}
