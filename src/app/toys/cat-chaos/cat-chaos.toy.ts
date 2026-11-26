import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { SoundService } from '../../core/sound.service';

interface Cat {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  mood: number;
}

@Component({
  selector: 'app-cat-chaos-toy',
  standalone: true,
  template: `
    <div class="toy-shell">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Cats</span><strong>{{ cats.length }}</strong></div>
          <div class="toy-stat"><span>Pets</span><strong>{{ pets }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn" (click)="spawn()">Spawn</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="treatAll()" [disabled]="!cats.length">Give treats</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="clear()">Clear</button>
        </div>
      </div>
      <div class="stage">
        @for (cat of cats; track cat.id) {
          <button
            type="button"
            class="cat"
            [style.left.%]="cat.x"
            [style.top.%]="cat.y"
            [style.transform]="'translate(-50%, -50%) scale(' + (0.9 + cat.mood / 200) + ')'"
            (pointerdown)="pet(cat.id)"
            aria-label="Pet cat"
          >
            {{ cat.mood > 70 ? '😺' : cat.mood < 30 ? '🙀' : '🐈' }}
          </button>
        }
        <p>Tap cats to pet. Treats hype the whole room.</p>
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
        min-height: min(52vh, 400px);
        height: min(58vh, 460px);
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-panel);
        overflow: hidden;
        touch-action: manipulation;
        box-shadow: var(--bb-shadow-soft);
      }
      .cat {
        position: absolute;
        border: 0;
        background: transparent;
        font-size: 2rem;
        cursor: pointer;
        min-width: 44px;
        min-height: 44px;
      }
      p {
        position: absolute;
        left: 0.85rem;
        right: 0.85rem;
        bottom: 0.75rem;
        margin: 0;
        color: var(--bb-muted);
        font-weight: 550;
        pointer-events: none;
      }
      @media (max-width: 640px) {
        .stage {
          min-height: min(46vh, 300px);
          height: min(50vh, 340px);
        }
        .cat {
          font-size: 1.75rem;
        }
      }
    `,
  ],
})
export class CatChaosToy implements OnInit, OnDestroy {
  private readonly sound = inject(SoundService);
  private nextId = 1;
  private raf = 0;
  private last = performance.now();
  cats: Cat[] = [];
  pets = 0;

  ngOnInit(): void {
    this.spawn();
    this.spawn();
    this.last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(2.2, Math.max(0.25, (now - this.last) / 32));
      this.last = now;
      this.tick(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
  }

  spawn(): void {
    this.cats = [
      ...this.cats,
      {
        id: this.nextId++,
        x: 20 + Math.random() * 60,
        y: 20 + Math.random() * 60,
        dx: (Math.random() * 1.1 + 0.35) * (Math.random() > 0.5 ? 1 : -1),
        dy: (Math.random() * 1.1 + 0.35) * (Math.random() > 0.5 ? 1 : -1),
        mood: 50,
      },
    ].slice(0, 16);
    this.sound.note(680, 'sine', 0.08, 0.035);
  }

  treatAll(): void {
    this.pets += this.cats.length;
    this.cats = this.cats.map((cat) => ({
      ...cat,
      mood: Math.min(100, cat.mood + 24),
    }));
    this.sound.good();
  }

  clear(): void {
    this.cats = [];
  }

  pet(id: number): void {
    this.pets += 1;
    this.sound.pop(580);
    this.cats = this.cats.map((cat) =>
      cat.id === id
        ? {
            ...cat,
            mood: Math.min(100, cat.mood + 18),
            dx: cat.dx * 1.08,
            dy: cat.dy * 1.08,
          }
        : cat
    );
  }

  private tick(dt: number): void {
    this.cats = this.cats.map((cat) => {
      let { x, y, dx, dy, mood } = cat;
      const speed = (0.85 + mood / 180) * dt;
      x += dx * speed;
      y += dy * speed;
      if (x < 5 || x > 95) dx *= -1;
      if (y < 8 || y > 92) dy *= -1;
      mood = Math.max(10, mood - 0.05 * dt);
      return { ...cat, x: Math.min(95, Math.max(5, x)), y: Math.min(92, Math.max(8, y)), dx, dy, mood };
    });
  }
}
