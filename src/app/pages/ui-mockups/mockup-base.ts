import { Directive, Input } from '@angular/core';
import {
  MOCK_2048,
  MOCK_GAME_STATS,
  MOCK_TIMER,
  MockupView,
  kindLabel,
  ringLength,
  ringOffset,
} from './mockup-data';

/** Shared inputs and sample data for every design-direction mockup. */
@Directive()
export abstract class MockupBase {
  @Input({ required: true }) view!: MockupView;

  readonly board = MOCK_2048;
  readonly stats = MOCK_GAME_STATS;
  readonly timer = MOCK_TIMER;
  readonly kindLabel = kindLabel;

  ringLength(radius: number): number {
    return ringLength(radius);
  }

  ringOffset(radius: number, fraction: number = this.timer.remaining): number {
    return ringOffset(radius, fraction);
  }
}
