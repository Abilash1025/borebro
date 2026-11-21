import { Component, OnDestroy, OnInit } from '@angular/core';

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
    <div class="shell">
      <div class="hud">
        <div><span>Cats</span><strong>{{ cats.length }}</strong></div>
        <div><span>Pets</span><strong>{{ pets }}</strong></div>
        <div class="actions">
          <button type="button" class="bb-btn" (click)="spawn()">Spawn</button>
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
            (click)="pet(cat.id)"
            aria-label="Pet cat"
          >
            {{ cat.mood > 70 ? '😺' : cat.mood < 30 ? '🙀' : '🐈' }}
          </button>
        }
        <p>Click cats to pet. They bounce harder when loved.</p>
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
        gap: 1rem;
        align-items: end;
        justify-content: space-between;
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
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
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
  private nextId = 1;
  private timer?: ReturnType<typeof setInterval>;
  cats: Cat[] = [];
  pets = 0;

  ngOnInit(): void {
    this.spawn();
    this.spawn();
    this.timer = setInterval(() => this.tick(), 32);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  spawn(): void {
    this.cats = [
      ...this.cats,
      {
        id: this.nextId++,
        x: 20 + Math.random() * 60,
        y: 20 + Math.random() * 60,
        dx: (Math.random() * 1.2 + 0.35) * (Math.random() > 0.5 ? 1 : -1),
        dy: (Math.random() * 1.2 + 0.35) * (Math.random() > 0.5 ? 1 : -1),
        mood: 50,
      },
    ].slice(0, 16);
  }

  clear(): void {
    this.cats = [];
  }

  pet(id: number): void {
    this.pets += 1;
    this.cats = this.cats.map((cat) =>
      cat.id === id
        ? {
            ...cat,
            mood: Math.min(100, cat.mood + 18),
            dx: cat.dx * 1.15,
            dy: cat.dy * 1.15,
          }
        : cat
    );
  }

  private tick(): void {
    this.cats = this.cats.map((cat) => {
      let { x, y, dx, dy, mood } = cat;
      const speed = 0.85 + mood / 180;
      x += dx * speed;
      y += dy * speed;
      if (x < 5 || x > 95) dx *= -1;
      if (y < 8 || y > 92) dy *= -1;
      mood = Math.max(10, mood - 0.05);
      return { ...cat, x: Math.min(95, Math.max(5, x)), y: Math.min(92, Math.max(8, y)), dx, dy, mood };
    });
  }
}
