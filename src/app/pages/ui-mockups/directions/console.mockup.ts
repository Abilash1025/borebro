import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ToyArtComponent } from '../../../shared/toy-art/toy-art.component';
import { MockIconComponent } from '../mock-icon.component';
import { MockupBase } from '../mockup-base';
import { pickToys } from '../mockup-data';

@Component({
  selector: 'app-mock-console',
  standalone: true,
  imports: [ToyArtComponent, MockIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './console.mockup.html',
  styleUrl: './console.mockup.scss',
})
export class ConsoleMockup extends MockupBase {
  readonly queue = pickToys(['daily-word', 'minesweeper', 'snake']);
  readonly channels = [
    { label: 'Tools', note: 'Timer, notes, passwords, converters', count: 9, icon: 'tools' as const },
    { label: 'Games', note: 'Puzzles, words, arcade, idle', count: 20, icon: 'games' as const },
    { label: 'Chill', note: 'Pop, squish, doodle, breathe', count: 13, icon: 'chill' as const },
  ];
  readonly featured = pickToys(['focus-timer', 'twenty48', 'password-forge', 'bubble-wrap']);
  readonly bars = [32, 48, 40, 64, 56, 72, 60, 84, 78, 92];
  /** 25 one-minute segments; the first 7 have elapsed. */
  readonly segments = Array.from({ length: 25 }, (_, i) => i < 7);
  readonly log = [
    { time: '19:02', text: 'round 02 complete · 25:00' },
    { time: '18:37', text: 'break 01 complete · 05:00' },
    { time: '18:12', text: 'round 01 complete · 25:00' },
    { time: '18:11', text: 'session started' },
  ];
  readonly runs = [9120, 6448, 4032, 2468];

  pad(value: number, width = 6): string {
    return value.toString().padStart(width, '0');
  }
}
