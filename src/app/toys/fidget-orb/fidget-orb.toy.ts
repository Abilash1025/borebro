import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

interface Trail {
  id: number;
  x: number;
  y: number;
}

@Component({
  selector: 'app-fidget-orb-toy',
  standalone: true,
  template: `
    <div class="toy-shell">
      <div class="toy-hud">
        <p class="toy-hint">Drag or fling the orb around the tray.</p>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="recenter()">Center</button>
      </div>
      <div
        class="stage"
        #stage
        (pointerdown)="down($event)"
        (pointermove)="move($event)"
        (pointerup)="up()"
        (pointerleave)="up()"
        (pointercancel)="up()"
      >
        @for (dot of trail; track dot.id) {
          <span class="ghost" [style.left.px]="dot.x" [style.top.px]="dot.y"></span>
        }
        <div
          class="orb"
          [style.transform]="'translate(' + x + 'px,' + y + 'px) rotate(' + rot + 'deg) scale(' + scale + ')'"
        ></div>
      </div>
    </div>
  `,
  styles: [
    `
      .stage {
        position: relative;
        min-height: min(52vh, 420px);
        height: min(58vh, 480px);
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background:
          radial-gradient(circle at 50% 45%, rgba(11, 31, 58, 0.06), transparent 42%),
          var(--bb-white);
        overflow: hidden;
        touch-action: none;
        box-shadow: var(--bb-shadow-soft);
        cursor: grab;
      }
      .stage:active {
        cursor: grabbing;
      }
      .orb {
        position: absolute;
        width: 96px;
        height: 96px;
        border-radius: 50%;
        background: radial-gradient(circle at 30% 28%, #fff, #c9d5e6 46%, var(--bb-navy) 80%);
        box-shadow: 0 18px 40px rgba(11, 31, 58, 0.22);
        left: 0;
        top: 0;
        will-change: transform;
      }
      .ghost {
        position: absolute;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: rgba(11, 31, 58, 0.14);
        transform: translate(-50%, -50%);
        pointer-events: none;
      }
      @media (max-width: 640px) {
        .stage {
          min-height: min(46vh, 320px);
          height: min(50vh, 360px);
        }
      }
    `,
  ],
})
export class FidgetOrbToy implements AfterViewInit, OnDestroy {
  @ViewChild('stage') stageRef?: ElementRef<HTMLElement>;

  private readonly orbSize = 96;
  x = 160;
  y = 140;
  rot = 0;
  scale = 1;
  private active = false;
  private vx = 0;
  private vy = 0;
  private anchorX = 160;
  private anchorY = 140;
  private raf = 0;
  private nextId = 1;
  trail: Trail[] = [];

  ngAfterViewInit(): void {
    const loop = () => {
      const stage = this.stageRef?.nativeElement;
      const maxW = Math.max(this.orbSize, (stage?.clientWidth ?? 420) - this.orbSize);
      const maxH = Math.max(this.orbSize, (stage?.clientHeight ?? 360) - this.orbSize);
      if (!this.active) {
        this.vx += (this.anchorX - this.x) * 0.055;
        this.vy += (this.anchorY - this.y) * 0.055;
        this.vx *= 0.88;
        this.vy *= 0.88;
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > maxW) {
          this.x = Math.max(0, Math.min(maxW, this.x));
          this.vx *= -0.7;
        }
        if (this.y < 0 || this.y > maxH) {
          this.y = Math.max(0, Math.min(maxH, this.y));
          this.vy *= -0.7;
        }
      }
      this.rot = (this.x + this.y) * 0.25;
      this.scale = 0.94 + Math.min(0.22, Math.hypot(this.vx, this.vy) * 0.02);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(() => {
      this.recenter();
      this.raf = requestAnimationFrame(loop);
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
  }

  recenter(): void {
    const stage = this.stageRef?.nativeElement;
    const w = stage?.clientWidth ?? 420;
    const h = stage?.clientHeight ?? 360;
    this.anchorX = Math.max(0, (w - this.orbSize) / 2);
    this.anchorY = Math.max(0, (h - this.orbSize) / 2);
    this.x = this.anchorX;
    this.y = this.anchorY;
    this.vx = 0;
    this.vy = 0;
  }

  down(event: PointerEvent): void {
    this.active = true;
    this.point(event);
  }

  move(event: PointerEvent): void {
    if (!this.active) return;
    this.point(event);
  }

  up(): void {
    this.active = false;
  }

  private point(event: PointerEvent): void {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const nx = event.clientX - rect.left - this.orbSize / 2;
    const ny = event.clientY - rect.top - this.orbSize / 2;
    this.vx = (nx - this.x) * 0.65;
    this.vy = (ny - this.y) * 0.65;
    this.x = nx;
    this.y = ny;
    this.trail = [
      ...this.trail,
      { id: this.nextId++, x: event.clientX - rect.left, y: event.clientY - rect.top },
    ].slice(-18);
  }
}
