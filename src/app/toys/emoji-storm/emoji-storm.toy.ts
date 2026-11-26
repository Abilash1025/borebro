import { Component, OnDestroy } from '@angular/core';

interface Drop {
  id: number;
  x: number;
  y: number;
  vy: number;
  glyph: string;
  size: number;
  rot: number;
}

const THEMES: Record<'geo' | 'celestial' | 'desk', string[]> = {
  geo: ['★', '●', '▲', '✦', '◌', '■', '✧', '◆'],
  celestial: ['✦', '☾', '☀', '★', '✧', '☄', '⋆'],
  desk: ['☕', '⌘', '✎', '★', '⚡', '♫'],
};

@Component({
  selector: 'app-emoji-storm-toy',
  standalone: true,
  template: `
    <div class="toy-shell">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Storm power</span><strong>{{ power }}</strong></div>
          <div class="toy-stat"><span>Active</span><strong>{{ drops.length }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-chip" [class.bb-chip--active]="theme === 'geo'" (click)="theme = 'geo'">Shapes</button>
          <button type="button" class="bb-chip" [class.bb-chip--active]="theme === 'celestial'" (click)="theme = 'celestial'">Sky</button>
          <button type="button" class="bb-chip" [class.bb-chip--active]="theme === 'desk'" (click)="theme = 'desk'">Desk</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="clear()">Clear</button>
        </div>
      </div>
      <div class="stage" (pointerdown)="rain($event)">
        <p class="hint">Tap anywhere to seed gravity glyphs</p>
        @for (drop of drops; track drop.id) {
          <span
            class="drop"
            [style.left.%]="drop.x"
            [style.top.%]="drop.y"
            [style.font-size.px]="drop.size"
            [style.transform]="'translate(-50%, -50%) rotate(' + drop.rot + 'deg)'"
            >{{ drop.glyph }}</span
          >
        }
      </div>
    </div>
  `,
  styles: [
    `
      .scores {
        display: flex;
        gap: 1.1rem;
      }
      .stage {
        position: relative;
        min-height: min(52vh, 420px);
        height: min(58vh, 480px);
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-panel);
        overflow: hidden;
        cursor: pointer;
        touch-action: manipulation;
        box-shadow: var(--bb-shadow-soft);
      }
      .hint {
        position: absolute;
        margin: 0.85rem;
        left: 0.85rem;
        right: 0.85rem;
        z-index: 1;
        color: var(--bb-muted);
        font-weight: 550;
        pointer-events: none;
      }
      @media (max-width: 640px) {
        .stage {
          min-height: min(46vh, 320px);
          height: min(50vh, 360px);
        }
      }
      .drop {
        position: absolute;
        color: var(--bb-navy);
        pointer-events: none;
        user-select: none;
      }
    `,
  ],
})
export class EmojiStormToy implements OnDestroy {
  private nextId = 1;
  private raf = 0;
  private last = performance.now();
  drops: Drop[] = [];
  power = 1;
  theme: 'geo' | 'celestial' | 'desk' = 'geo';

  constructor() {
    const loop = (now: number) => {
      const dt = Math.min(2.2, Math.max(0.25, (now - this.last) / 30));
      this.last = now;
      this.tick(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  rain(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const baseX = ((event.clientX - rect.left) / rect.width) * 100;
    const baseY = ((event.clientY - rect.top) / rect.height) * 100;
    const pool = THEMES[this.theme];
    const count = 6 + this.power;
    const burst = Array.from({ length: count }, () => ({
      id: this.nextId++,
      x: baseX + Math.random() * 16 - 8,
      y: baseY + Math.random() * 10 - 5,
      vy: 0.4 + Math.random() * 0.9,
      glyph: pool[Math.floor(Math.random() * pool.length)]!,
      size: 18 + Math.random() * 26,
      rot: Math.floor(Math.random() * 40 - 20),
    }));
    this.drops = [...this.drops, ...burst].slice(-90);
    this.power = Math.min(8, this.power + 1);
  }

  clear(): void {
    this.drops = [];
    this.power = 1;
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
  }

  private tick(dt: number): void {
    if (!this.drops.length) return;
    this.drops = this.drops
      .map((drop) => ({ ...drop, y: drop.y + drop.vy * dt, vy: drop.vy + 0.03 * dt, rot: drop.rot + 0.6 * dt }))
      .filter((drop) => drop.y < 110);
  }
}
