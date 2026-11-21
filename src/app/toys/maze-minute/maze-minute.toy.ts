import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';

@Component({
  selector: 'app-maze-minute-toy',
  standalone: true,
  template: `
    <div class="shell">
      <div class="hud">
        <div><span>Time</span><strong>{{ timeLeft }}s</strong></div>
        <div><span>Moves</span><strong>{{ moves }}</strong></div>
        <div><span>Best</span><strong>{{ best === null ? '—' : best + 's' }}</strong></div>
        <div class="status">{{ status }}</div>
      </div>

      <div class="maze" [style.grid-template-columns]="'repeat(' + size + ', 1fr)'">
        @for (cell of cells; track $index; let i = $index) {
          <div
            class="cell"
            [class.wall]="cell === 1"
            [class.goal]="i === goal"
            [class.player]="i === player"
            [class.trail]="trail.has(i) && i !== player"
            [class.fog]="fogEnabled && !visible.has(i) && cell !== 1"
          ></div>
        }
      </div>

      <div class="toolbar">
        <div class="controls">
          <button type="button" class="bb-btn" (click)="move(0, -1)">↑</button>
          <div>
            <button type="button" class="bb-btn" (click)="move(-1, 0)">←</button>
            <button type="button" class="bb-btn" (click)="move(1, 0)">→</button>
          </div>
          <button type="button" class="bb-btn" (click)="move(0, 1)">↓</button>
        </div>
        <div class="ops">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="fogEnabled = !fogEnabled; refreshVision()">
            {{ fogEnabled ? 'Fog on' : 'Fog off' }}
          </button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="reset()">New maze</button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .shell {
        display: grid;
        gap: 0.85rem;
      }
      .hud {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.75rem;
        align-items: end;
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
        font-size: 1.4rem;
      }
      .status {
        font-weight: 600;
        color: var(--bb-muted);
      }
      .maze {
        display: grid;
        gap: 2px;
        padding: 0.45rem;
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius-sm);
        background: var(--bb-ink);
        max-width: min(460px, 100%);
        width: 100%;
      }
      .cell {
        aspect-ratio: 1;
        background: #f4f0e6;
        border-radius: 3px;
      }
      .wall {
        background: #2a2a2a;
      }
      .goal {
        background: #cfc6b4;
        box-shadow: inset 0 0 0 2px #141414;
      }
      .player {
        background: #141414;
      }
      .trail {
        background: #ddd5c5;
      }
      .fog {
        background: #1d1d1d;
      }
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
        align-items: end;
        justify-content: space-between;
      }
      .controls {
        display: grid;
        justify-items: center;
        gap: 0.35rem;
      }
      .controls > div {
        display: flex;
        gap: 0.35rem;
      }
      .ops {
        display: flex;
        gap: 0.45rem;
        flex-wrap: wrap;
      }
      @media (max-width: 640px) {
        .hud {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    `,
  ],
})
export class MazeMinuteToy implements OnInit, OnDestroy {
  readonly size = 13;
  cells: number[] = [];
  player = 0;
  goal = 0;
  timeLeft = 60;
  moves = 0;
  won = false;
  fogEnabled = true;
  status = 'Reach the marked square.';
  trail = new Set<number>();
  visible = new Set<number>();
  best: number | null = Number(localStorage.getItem('bb-maze-best') || '') || null;
  private timer?: ReturnType<typeof setInterval>;
  private startedAt = 0;

  ngOnInit(): void {
    this.reset();
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  reset(): void {
    this.clearTimer();
    this.won = false;
    this.timeLeft = 60;
    this.moves = 0;
    this.trail = new Set();
    this.status = 'Reach the marked square.';
    this.buildMaze();
    this.refreshVision();
    this.startedAt = Date.now();
    this.timer = setInterval(() => {
      if (this.won) return;
      this.timeLeft -= 1;
      if (this.timeLeft <= 0) {
        this.status = 'Time. The maze remains unimpressed.';
        this.clearTimer();
      }
    }, 1000);
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    const map: Record<string, [number, number]> = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      w: [0, -1],
      s: [0, 1],
      a: [-1, 0],
      d: [1, 0],
    };
    const delta = map[event.key];
    if (delta) {
      event.preventDefault();
      this.move(delta[0], delta[1]);
    }
  }

  move(dx: number, dy: number): void {
    if (this.won || this.timeLeft <= 0) return;
    const x = (this.player % this.size) + dx;
    const y = Math.floor(this.player / this.size) + dy;
    if (x < 0 || y < 0 || x >= this.size || y >= this.size) return;
    const next = y * this.size + x;
    if (this.cells[next] === 1) return;
    this.trail.add(this.player);
    this.player = next;
    this.moves += 1;
    this.refreshVision();
    if (this.player === this.goal) {
      this.won = true;
      const elapsed = Math.max(1, Math.round((Date.now() - this.startedAt) / 1000));
      this.status = `Escaped in ${elapsed}s.`;
      if (this.best === null || elapsed < this.best) {
        this.best = elapsed;
        localStorage.setItem('bb-maze-best', String(elapsed));
      }
      this.clearTimer();
    }
  }

  refreshVision(): void {
    const visible = new Set<number>();
    const px = this.player % this.size;
    const py = Math.floor(this.player / this.size);
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        const i = y * this.size + x;
        if (!this.fogEnabled || Math.abs(px - x) + Math.abs(py - y) <= 2 || i === this.goal) {
          visible.add(i);
        }
      }
    }
    this.visible = visible;
  }

  private buildMaze(): void {
    const size = this.size;
    const cells = Array.from({ length: size * size }, () => 1);
    const carve = (x: number, y: number) => {
      cells[y * size + x] = 0;
      const dirs = [
        [0, -2],
        [0, 2],
        [-2, 0],
        [2, 0],
      ].sort(() => Math.random() - 0.5);
      for (const [dx, dy] of dirs) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx > 0 && ny > 0 && nx < size - 1 && ny < size - 1 && cells[ny * size + nx] === 1) {
          cells[(y + dy / 2) * size + (x + dx / 2)] = 0;
          carve(nx, ny);
        }
      }
    };
    carve(1, 1);
    this.cells = cells;
    this.player = 1 * size + 1;
    this.goal = (size - 2) * size + (size - 2);
    this.cells[this.goal] = 0;
  }

  private clearTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }
}
