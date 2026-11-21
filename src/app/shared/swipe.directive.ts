import { Directive, EventEmitter, HostListener, Output } from '@angular/core';

export type SwipeDirection = 'up' | 'down' | 'left' | 'right';

const MIN_DISTANCE = 24;

/** Emits a direction when the user swipes across the host with a finger, pen, or mouse. */
@Directive({
  selector: '[appSwipe]',
  standalone: true,
  host: { style: 'touch-action: none' },
})
export class SwipeDirective {
  @Output() appSwipe = new EventEmitter<SwipeDirection>();
  private start: { x: number; y: number } | null = null;

  @HostListener('pointerdown', ['$event'])
  onDown(event: PointerEvent): void {
    this.start = { x: event.clientX, y: event.clientY };
  }

  @HostListener('pointerup', ['$event'])
  onUp(event: PointerEvent): void {
    if (!this.start) return;
    const dx = event.clientX - this.start.x;
    const dy = event.clientY - this.start.y;
    this.start = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < MIN_DISTANCE) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      this.appSwipe.emit(dx > 0 ? 'right' : 'left');
    } else {
      this.appSwipe.emit(dy > 0 ? 'down' : 'up');
    }
  }

  @HostListener('pointercancel')
  onCancel(): void {
    this.start = null;
  }
}

export function keyToDirection(key: string): SwipeDirection | null {
  switch (key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      return 'up';
    case 'ArrowDown':
    case 's':
    case 'S':
      return 'down';
    case 'ArrowLeft':
    case 'a':
    case 'A':
      return 'left';
    case 'ArrowRight':
    case 'd':
    case 'D':
      return 'right';
    default:
      return null;
  }
}

/** True when the keyboard event comes from a text field, so games should ignore it. */
export function isTypingTarget(event: KeyboardEvent): boolean {
  const target = event.target as HTMLElement | null;
  if (!target) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}
