import { Directive, ElementRef, HostListener, inject } from '@angular/core';

/** Scales child `app-toy-card` hosts by pointer distance (P06 field). */
@Directive({
  selector: '[appProximityField]',
  standalone: true,
})
export class ProximityFieldDirective {
  private readonly host = inject(ElementRef<HTMLElement>);

  @HostListener('pointermove', ['$event'])
  onMove(event: PointerEvent): void {
    if (this.reducedMotion()) return;
    const cards = Array.from(this.host.nativeElement.querySelectorAll('app-toy-card')) as HTMLElement[];
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(event.clientX - cx, event.clientY - cy);
      const t = Math.max(0, 1 - dist / 320);
      const scale = 0.94 + t * 0.1;
      card.style.transform = `scale(${scale})`;
      card.classList.toggle('near', t > 0.42);
    });
  }

  @HostListener('pointerleave')
  onLeave(): void {
    Array.from(this.host.nativeElement.querySelectorAll('app-toy-card')).forEach((node) => {
      const card = node as HTMLElement;
      card.style.transform = 'scale(0.97)';
      card.classList.remove('near');
    });
  }

  private reducedMotion(): boolean {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
