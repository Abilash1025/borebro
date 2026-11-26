import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';

const TOY_ID = 'bubble-pop';

interface Bubble {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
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
    <div class="toy-shell">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Score</span><strong>{{ score }}</strong></div>
          <div class="toy-stat"><span>Combo</span><strong>x{{ combo }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="reset()">Reset</button>
        </div>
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
        background:
          radial-gradient(circle at 20% 20%, rgba(11, 31, 58, 0.06), transparent 40%),
          var(--bb-white);
        overflow: hidden;
        cursor: crosshair;
        touch-action: manipulation;
        box-shadow: var(--bb-shadow-soft);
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
        pointer-events: none;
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
        background: radial-gradient(circle at 30% 28%, #ffffff, #d9e2ef 42%, var(--bb-navy) 78%);
        box-shadow: 0 10px 24px rgba(11, 31, 58, 0.16);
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
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  private nextId = 1;
  private raf = 0;
  private lastTick = 0;
  private comboTimer?: ReturnType<typeof setTimeout>;
  private burstTimers = new Set<ReturnType<typeof setTimeout>>();

  score = 0;
  combo = 1;
  best = this.progress.getBest(TOY_ID, { label: 'Best score', better: 'high', unit: 'pts', legacyKey: 'bb-bubble-best' }) ?? 0;
  bubbles: Bubble[] = [];
  bursts: Burst[] = [];

  ngOnInit(): void {
    for (let i = 0; i < 7; i++) this.bubbles.push(this.makeBubble());
    this.lastTick = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(2.2, Math.max(0.25, (now - this.lastTick) / 32));
      this.lastTick = now;
      this.tick(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
    if (this.comboTimer) clearTimeout(this.comboTimer);
    for (const timer of this.burstTimers) clearTimeout(timer);
    this.burstTimers.clear();
  }

  reset(): void {
    this.score = 0;
    this.combo = 1;
    this.bursts = [];
    this.bubbles = Array.from({ length: 7 }, () => this.makeBubble());
  }

  spawnAt(event: PointerEvent): void {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    this.bubbles = [...this.bubbles, this.makeBubble(x, y)].slice(-18);
    this.sound.click();
  }

  pop(event: PointerEvent, bubble: Bubble): void {
    event.stopPropagation();
    this.bubbles = this.bubbles.filter((item) => item.id !== bubble.id);
    const burstId = this.nextId++;
    this.bursts = [...this.bursts, { id: burstId, x: bubble.x, y: bubble.y }].slice(-10);
    const bt = setTimeout(() => {
      this.bursts = this.bursts.filter((b) => b.id !== burstId);
      this.burstTimers.delete(bt);
    }, 450);
    this.burstTimers.add(bt);

    this.sound.pop(420 + this.combo * 55);
    this.score += 10 * this.combo;
    this.combo = Math.min(8, this.combo + 1);
    if (this.comboTimer) clearTimeout(this.comboTimer);
    this.comboTimer = setTimeout(() => (this.combo = 1), 950);

    if (this.progress.reportScore(TOY_ID, this.score, 'high')) {
      this.best = this.score;
    }
    if (this.bubbles.length < 5) this.bubbles = [...this.bubbles, this.makeBubble()];
  }

  private tick(dt: number): void {
    this.bubbles = this.bubbles.map((bubble) => {
      let { x, y, vx, vy } = bubble;
      x += vx * dt;
      y += vy * dt;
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
      vx: (Math.random() * 0.52 + 0.14) * (Math.random() > 0.5 ? 1 : -1),
      vy: (Math.random() * 0.52 + 0.14) * (Math.random() > 0.5 ? 1 : -1),
      size: 36 + Math.random() * 40,
    };
  }
}
