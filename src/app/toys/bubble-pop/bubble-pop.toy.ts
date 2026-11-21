import { Component, OnDestroy, OnInit } from '@angular/core';

interface Bubble {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
}

interface Burst {
  id: number;
  x: number;
  y: number;
}

@Component({
  selector: 'app-bubble-pop-toy',
  standalone: true,
  template: `
    <div class="shell">
      <div class="hud">
        <div><span>Score</span><strong>{{ score }}</strong></div>
        <div><span>Combo</span><strong>x{{ combo }}</strong></div>
        <div><span>Best</span><strong>{{ best }}</strong></div>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="reset()">Reset</button>
      </div>
      <div class="stage" (pointerdown)="spawnAt($event)">
        <p class="hint">Tap empty space to spawn · tap bubbles to chain combos</p>
        @for (bubble of bubbles; track bubble.id) {
          <button
            type="button"
            class="bubble"
            [style.left.%]="bubble.x"
            [style.top.%]="bubble.y"
            [style.width.px]="bubble.size"
            [style.height.px]="bubble.size"
            (pointerdown)="pop($event, bubble)"
            aria-label="Pop bubble"
          ></button>
        }
        @for (burst of bursts; track burst.id) {
          <span class="burst" [style.left.%]="burst.x" [style.top.%]="burst.y"></span>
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
        flex-wrap: wrap;
        gap: 0.85rem;
        align-items: end;
        font-size: 0.8rem;
      }
      .hud div {
        display: grid;
        gap: 0.15rem;
        min-width: 64px;
      }
      .hud span {
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--bb-muted);
        font-weight: 650;
        font-size: 0.68rem;
      }
      .hud strong {
        font-family: var(--bb-font-display);
        font-size: 1.4rem;
      }
      .stage {
        position: relative;
        min-height: min(52vh, 420px);
        height: min(58vh, 480px);
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background:
          radial-gradient(circle at 20% 20%, rgba(20, 20, 20, 0.04), transparent 40%),
          var(--bb-panel);
        overflow: hidden;
        cursor: crosshair;
        touch-action: manipulation;
      }
      .hint {
        position: absolute;
        top: 0.85rem;
        left: 0.9rem;
        right: 0.9rem;
        margin: 0;
        z-index: 2;
        color: var(--bb-muted);
        font-weight: 550;
        font-size: 0.85rem;
      }
      @media (max-width: 640px) {
        .stage {
          min-height: min(46vh, 320px);
          height: min(50vh, 360px);
        }
        .hint {
          font-size: 0.78rem;
        }
      }
      .bubble {
        position: absolute;
        border: 0;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        background: radial-gradient(circle at 30% 28%, #fff, #d9d2c3 42%, #1a1a1a 70%);
        box-shadow: 0 10px 24px rgba(20, 20, 20, 0.18);
        cursor: pointer;
      }
      .burst {
        position: absolute;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 2px solid var(--bb-ink);
        transform: translate(-50%, -50%);
        animation: popburst 420ms ease forwards;
        pointer-events: none;
      }
      @keyframes popburst {
        to {
          transform: translate(-50%, -50%) scale(4);
          opacity: 0;
        }
      }
    `,
  ],
})
export class BubblePopToy implements OnInit, OnDestroy {
  private nextId = 1;
  private timer?: number;
  private comboTimer?: number;
  score = 0;
  combo = 1;
  best = Number(localStorage.getItem('bb-bubble-best') ?? 0);
  bubbles: Bubble[] = [];
  bursts: Burst[] = [];

  ngOnInit(): void {
    for (let i = 0; i < 7; i++) this.bubbles.push(this.makeBubble());
    this.timer = window.setInterval(() => this.tick(), 32);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
    if (this.comboTimer) clearTimeout(this.comboTimer);
  }

  reset(): void {
    this.score = 0;
    this.combo = 1;
    this.bubbles = Array.from({ length: 7 }, () => this.makeBubble());
  }

  spawnAt(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    this.bubbles = [...this.bubbles, this.makeBubble(x, y)].slice(-18);
  }

  pop(event: PointerEvent, bubble: Bubble): void {
    event.stopPropagation();
    this.bubbles = this.bubbles.filter((item) => item.id !== bubble.id);
    this.bursts = [...this.bursts, { id: this.nextId++, x: bubble.x, y: bubble.y }].slice(-10);
    this.score += 10 * this.combo;
    this.combo = Math.min(8, this.combo + 1);
    if (this.comboTimer) clearTimeout(this.comboTimer);
    this.comboTimer = window.setTimeout(() => (this.combo = 1), 900);
    if (this.score > this.best) {
      this.best = this.score;
      localStorage.setItem('bb-bubble-best', String(this.best));
    }
    if (this.bubbles.length < 5) this.bubbles = [...this.bubbles, this.makeBubble()];
  }

  private tick(): void {
    this.bubbles = this.bubbles.map((bubble) => {
      let { x, y, vx, vy } = bubble;
      x += vx;
      y += vy;
      if (x < 6 || x > 94) vx *= -1;
      if (y < 10 || y > 92) vy *= -1;
      return { ...bubble, x: Math.min(94, Math.max(6, x)), y: Math.min(92, Math.max(10, y)), vx, vy };
    });
  }

  private makeBubble(x = 12 + Math.random() * 76, y = 16 + Math.random() * 68): Bubble {
    return {
      id: this.nextId++,
      x,
      y,
      vx: (Math.random() * 0.55 + 0.15) * (Math.random() > 0.5 ? 1 : -1),
      vy: (Math.random() * 0.55 + 0.15) * (Math.random() > 0.5 ? 1 : -1),
      size: 34 + Math.random() * 42,
      life: 1,
    };
  }
}
