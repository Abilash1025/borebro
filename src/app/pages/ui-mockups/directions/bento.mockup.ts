import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ToyArtComponent } from '../../../shared/toy-art/toy-art.component';
import { MockIconComponent } from '../mock-icon.component';
import { MockupBase } from '../mockup-base';
import { pickToys } from '../mockup-data';

type LetterState = 'hit' | 'near' | 'miss';

@Component({
  selector: 'app-mock-bento',
  standalone: true,
  imports: [ToyArtComponent, MockIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bento.mockup.html',
  styleUrl: './bento.mockup.scss',
})
export class BentoMockup extends MockupBase {
  readonly word: readonly { letter: string; state: LetterState }[] = [
    { letter: 'B', state: 'hit' },
    { letter: 'O', state: 'near' },
    { letter: 'R', state: 'hit' },
    { letter: 'E', state: 'miss' },
    { letter: 'D', state: 'hit' },
  ];
  readonly moods = [
    { title: 'Focus', note: 'Timers, notes, converters', toy: 'focus-timer', tint: 'sky' },
    { title: 'Play', note: 'Five-minute games', toy: 'twenty48', tint: 'sand' },
    { title: 'Unwind', note: 'Pop, squish, doodle', toy: 'bubble-wrap', tint: 'sage' },
    { title: 'Decide', note: 'Flip, roll, pick', toy: 'coin-flip', tint: 'rose' },
  ];
  readonly roundDots = Array.from({ length: this.timer.rounds }, (_, i) => i < this.timer.round - 1);
  readonly upNext = pickToys(['minesweeper', 'color-sort']);
}
