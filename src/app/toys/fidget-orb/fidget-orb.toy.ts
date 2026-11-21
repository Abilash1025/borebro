import { Component } from '@angular/core';

interface Trail {
  id: number;
  x: number;
  y: number;
}

@Component({
  selector: 'app-fidget-orb-toy',
  standalone: true,
  template: `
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
        [style.transform]="
          'translate(' + x + 'px,' + y + 'px) rotate(' + rot + 'deg) scale(' + scale + ')'
        "
      ></div>
      <p>Drag with spring physics. Orbit your thoughts away.</p>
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
          var(--bb-panel);
        overflow: hidden;
        touch-action: none;
      }
      .orb {
        position: absolute;
        width: min(108px, 28vw);
        height: min(108px, 28vw);
        border-radius: 50%;
        background: radial-gradient(circle at 30% 28%, #fff, #cfc6b4 46%, var(--bb-navy) 78%);
        box-shadow: 0 18px 40px rgba(11, 31, 58, 0.2);
        left: 0;
        top: 0;
        will-change: transform;
      }
      .ghost {
        position: absolute;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: rgba(20, 20, 20, 0.18);
        transform: translate(-50%, -50%);
        pointer-events: none;
      }
      p {
        position: absolute;
        left: 0.9rem;
        right: 0.9rem;
        bottom: 0.8rem;
        margin: 0;
        font-weight: 550;
        color: var(--bb-muted);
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
export class FidgetOrbToy {
  x = 160;
  y = 160;
  rot = 0;
  scale = 1;
  private active = false;
  private vx = 0;
  private vy = 0;
  private targetX = 160;
  private targetY = 160;
  private raf = 0;
  private nextId = 1;
  trail: Trail[] = [];

  constructor() {
    const loop = () => {
      if (!this.active) {
        this.vx += (this.targetX - this.x) * 0.05;
        this.vy += (this.targetY - this.y) * 0.05;
        this.vx *= 0.86;
        this.vy *= 0.86;
        this.x += this.vx;
        this.y += this.vy;
      }
      this.rot = (this.x + this.y) * 0.2;
      this.scale = 0.94 + Math.min(0.22, Math.hypot(this.vx, this.vy) * 0.02);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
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
    this.targetX = event.clientX - rect.left - 54;
    this.targetY = event.clientY - rect.top - 54;
    this.x = this.targetX;
    this.y = this.targetY;
    this.trail = [...this.trail, { id: this.nextId++, x: event.clientX - rect.left, y: event.clientY - rect.top }].slice(-18);
  }
}
