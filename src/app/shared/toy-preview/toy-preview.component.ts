import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Toy } from '../../data/toys';
import { ToyArtComponent } from '../toy-art/toy-art.component';
import { ArcadePreviewsComponent } from './arcade-previews.component';
import { ChillPreviewsComponent } from './chill-previews.component';
import { CuriousPreviewsComponent } from './curious-previews.component';
import { PuzzlePreviewsComponent } from './puzzle-previews.component';
import { ToolPreviewsComponent } from './tool-previews.component';

type PreviewGroup = 'puzzle' | 'arcade' | 'tool' | 'chill' | 'curious';

const GROUP_BY_CATEGORY: Record<string, PreviewGroup> = {
  puzzles: 'puzzle',
  words: 'puzzle',
  arcade: 'arcade',
  sort: 'arcade',
  idle: 'arcade',
  'desk-tools': 'tool',
  chill: 'chill',
  curious: 'curious',
};

/**
 * Animated mini-scene for a toy card. Scenes are split by category so each stylesheet stays small;
 * toys without a scene fall back to their line icon.
 */
@Component({
  selector: 'app-toy-preview',
  standalone: true,
  imports: [
    ToyArtComponent,
    ArcadePreviewsComponent,
    ChillPreviewsComponent,
    CuriousPreviewsComponent,
    PuzzlePreviewsComponent,
    ToolPreviewsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (group) {
      @case ('puzzle') {
        <app-puzzle-previews [id]="toy.id" />
      }
      @case ('arcade') {
        <app-arcade-previews [id]="toy.id" />
      }
      @case ('tool') {
        <app-tool-previews [id]="toy.id" />
      }
      @case ('chill') {
        <app-chill-previews [id]="toy.id" />
      }
      @case ('curious') {
        <app-curious-previews [id]="toy.id" />
      }
      @default {
        <app-toy-art [id]="toy.id" [size]="56" />
      }
    }
  `,
  styles: [
    `
      :host {
        display: grid;
        place-items: center;
        width: 100%;
        height: 100%;
      }
    `,
  ],
})
export class ToyPreviewComponent {
  @Input({ required: true }) toy!: Toy;

  get group(): PreviewGroup | null {
    return GROUP_BY_CATEGORY[this.toy.category] ?? null;
  }
}
