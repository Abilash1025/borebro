import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ToyArtComponent } from '../../../shared/toy-art/toy-art.component';
import { MockIconComponent } from '../mock-icon.component';
import { MockupBase } from '../mockup-base';
import { pickToys } from '../mockup-data';

@Component({
  selector: 'app-mock-arcade',
  standalone: true,
  imports: [ToyArtComponent, MockIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './arcade.mockup.html',
  styleUrl: './arcade.mockup.scss',
})
export class ArcadeMockup extends MockupBase {
  readonly cabinets = pickToys(['twenty48', 'snake', 'minesweeper', 'color-sort', 'focus-timer', 'coin-flip']);
  readonly punches = Array.from({ length: 8 }, (_, i) => i < 5);

  pad(value: number, width = 6): string {
    return value.toString().padStart(width, '0');
  }
}
