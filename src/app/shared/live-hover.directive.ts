import { Directive, ElementRef, HostListener, OnDestroy, inject, input } from '@angular/core';
import { animate } from 'motion';

/** Springy lift / settle on pointer enter-leave. Powered by Motion. */
@Directive({
  selector: '[appLiveHover]',
  standalone: true,
})
export class LiveHoverDirective implements OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);
  private active?: { cancel?: () => void; stop?: () => void };

  /** Extra lift in px while hovered. */
  readonly lift = input(8);
  /** Scale while hovered. */
  readonly grow = input(1.02);

  @HostListener('pointerenter')
  onEnter(): void {
    this.play(-this.lift(), this.grow(), 0.38);
  }

  @HostListener('pointerleave')
  onLeave(): void {
    this.play(0, 1, 0.42);
  }

  ngOnDestroy(): void {
    this.active?.stop?.();
    this.active?.cancel?.();
  }

  private play(y: number, scale: number, duration: number): void {
    this.active?.stop?.();
    this.active?.cancel?.();
    this.active = animate(
      this.el.nativeElement,
      { y, scale },
      { duration, ease: [0.22, 1, 0.36, 1] }
    ) as { cancel?: () => void; stop?: () => void };
  }
}
