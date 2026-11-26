import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ToyArtComponent } from '../../../shared/toy-art/toy-art.component';
import { MockIconComponent } from '../mock-icon.component';
import { MockupBase } from '../mockup-base';
import { pickToys } from '../mockup-data';

@Component({
  selector: 'app-mock-quiet-studio',
  standalone: true,
  imports: [ToyArtComponent, MockIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './quiet-studio.mockup.html',
  styleUrl: './quiet-studio.mockup.scss',
})
export class QuietStudioMockup extends MockupBase {
  readonly filters = ['All', 'Tools', 'Games', 'Chill'];
  readonly index = pickToys([
    'focus-timer',
    'daily-word',
    'twenty48',
    'scratch-pad',
    'minesweeper',
    'password-forge',
    'color-sort',
    'bubble-wrap',
  ]);
  readonly timerTicks = Array.from({ length: 25 }, (_, i) => i < 7);

  pad(value: number): string {
    return value.toString().padStart(2, '0');
  }
}
