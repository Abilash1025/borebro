import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ToyArtComponent } from '../../../shared/toy-art/toy-art.component';
import { MockIconComponent } from '../mock-icon.component';
import { MockupBase } from '../mockup-base';
import { pickToys } from '../mockup-data';

@Component({
  selector: 'app-mock-desk-os',
  standalone: true,
  imports: [ToyArtComponent, MockIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './desk-os.mockup.html',
  styleUrl: './desk-os.mockup.scss',
})
export class DeskOsMockup extends MockupBase {
  readonly pinned = pickToys(['focus-timer', 'daily-word', 'scratch-pad']);
  readonly recents = [
    { toy: pickToys(['minesweeper'])[0], progress: 62 },
    { toy: pickToys(['color-sort'])[0], progress: 35 },
    { toy: pickToys(['daily-word'])[0], progress: 80 },
  ];
  readonly quickTools = pickToys(['coin-flip', 'dice-tray', 'password-forge', 'unit-lab']);
  readonly games = pickToys(['twenty48', 'minesweeper', 'snake', 'color-sort']);
  readonly nextUp = pickToys(['minesweeper', 'snake']);
  readonly history = [
    { label: 'Focus · 25m', time: '18:20', done: true },
    { label: 'Break · 5m', time: '17:55', done: true },
    { label: 'Focus · 25m', time: '17:30', done: true },
  ];
  readonly leaderboard = [9120, 6448, 4032];
}
