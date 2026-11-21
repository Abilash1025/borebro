import { Component, OnDestroy } from '@angular/core';

interface Drop {
  id: number;
  x: number;
  y: number;
  vy: number;
  glyph: string;
  size: number;
}

@Component({
  selector: 'app-emoji-storm-toy',
  standalone: true,
  template: `
    <div class="shell">
      <div class="hud">
        <div><span>Storm power</span><strong>{{ power }}</strong></div>
        <div><span>Active</span><strong>{{ drops.length }}</strong></div>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="clear()">Clear sky</button>
      </div>
      <div class="stage" (pointerdown)="rain($event)">
        <p class="hint">Tap to seed gravity glyphs</p>
        @for (drop of drops; track drop.id) {
          <span
            class="drop"
            [style.left.%]="drop.x"
            [style.top.%]="drop.y"
            [style.font-size.px]="drop.size"
            >{{ drop.glyph }}</span
          >
        }
      </div>
    </div>
  `,
  styles: [
    `
      .shell {
        display: grid;
        gap: 0.75rem;
      }
      .hud {
        display: flex;
        gap: 1rem;
        align-items: end;
        flex-wrap: wrap;
      }
      .hud span {
        display: block;
        font-size: 0.68rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 650;
      }
      .hud strong {
        font-family: var(--bb-font-display);
        font-size: 1.35rem;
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
      }
      .hint {
        position: absolute;
        margin: 0.85rem;
        right: 0.85rem;
        z-index: 1;
        color: var(--bb-muted);
        font-weight: 550;
      }
      @media (max-width: 640px) {
        .stage {
          min-height: min(46vh, 320px);
          height: min(50vh, 360px);
        }
      }
      .drop {
        position: absolute;
        transform: translate(-50%, -50%);
        pointer-events: none;
        user-select: none;
      }
    `,
  ],
})
export class EmojiStormToy implements OnDestroy {
  private nextId = 1;
  private timer?: number;
  drops: Drop[] = [];
  power = 1;
  private readonly glyphs = ['★', '●', '▲', '✦', '◌', '■', '✧', '◆'];

  constructor() {
    this.timer = window.setInterval(() => this.tick(), 32);
  }

  rain(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const baseX = ((event.clientX - rect.left) / rect.width) * 100;
    const baseY = ((event.clientY - rect.top) / rect.height) * 100;
    const count = 6 + this.power;
    const burst = Array.from({ length: count }, () => ({
      id: this.nextId++,
      x: baseX + Math.random() * 16 - 8,
      y: baseY + Math.random() * 10 - 5,
      vy: 0.4 + Math.random() * 0.9,
      glyph: this.glyphs[Math.floor(Math.random() * this.glyphs.length)],
      size: 18 + Math.random() * 26,
    }));
    this.drops = [...this.drops, ...burst].slice(-90);
    this.power = Math.min(8, this.power + 1);
  }

  clear(): void {
    this.drops = [];
    this.power = 1;
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  private tick(): void {
    this.drops = this.drops
      .map((drop) => ({ ...drop, y: drop.y + drop.vy, vy: drop.vy + 0.03 }))
      .filter((drop) => drop.y < 110);
  }
}
