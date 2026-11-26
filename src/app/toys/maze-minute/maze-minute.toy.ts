import { Component, HostListener, OnDestroy, OnInit, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';
import { SwipeDirection, SwipeDirective, isTypingTarget } from '../../shared/swipe.directive';

const TOY_ID = 'maze-minute';

type MazeSize = 11 | 13 | 17;

@Component({
  selector: 'app-maze-minute-toy',
  standalone: true,
  imports: [GameOverlayComponent, SwipeDirective],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid">
        <div class="toy-stat"><span>Time</span><strong>{{ timeLeft }}s</strong></div>
        <div class="toy-stat"><span>Moves</span><strong>{{ moves }}</strong></div>
        <div class="toy-stat"><span>Best</span><strong>{{ best === null ? '—' : best + 's' }}</strong></div>
      </div>

      <div class="controls-bar">
        <div class="size-tabs" role="group" aria-label="Maze size">
          <button type="button" class="bb-chip" [class.bb-chip--active]="size === 11" (click)="setSize(11)">Quick 11</button>
          <button type="button" class="bb-chip" [class.bb-chip--active]="size === 13" (click)="setSize(13)">Classic 13</button>
          <button type="button" class="bb-chip" [class.bb-chip--active]="size === 17" (click)="setSize(17)">Deep 17</button>
        </div>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="fogEnabled = !fogEnabled; refreshVision()">
          {{ fogEnabled ? 'Fog on' : 'Fog off' }}
        </button>
      </div>

      <div class="maze-wrap">
        <div
          class="maze"
          appSwipe
          (appSwipe)="onSwipe($event)"
          [style.grid-template-columns]="'repeat(' + size + ', 1fr)'"
          role="img"
          aria-label="Maze"
        >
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

        @if (won || timeLeft <= 0) {
          <app-game-overlay
            [eyebrow]="won ? 'Escaped' : 'Time up'"
            [title]="won ? elapsed + 's' : 'Trapped'"
            [detail]="won ? 'Reached exit in ' + moves + ' moves.' : 'The maze stays undefeated.'"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="reset()">New maze</button>
          </app-game-overlay>
        }
      </div>

      <div class="toolbar">
        <div class="pad" aria-label="Direction pad">
          <button type="button" class="bb-btn bb-btn--ghost up" aria-label="Up" (click)="move(0, -1)">▲</button>
          <button type="button" class="bb-btn bb-btn--ghost left" aria-label="Left" (click)="move(-1, 0)">◀</button>
          <button type="button" class="bb-btn bb-btn--ghost right" aria-label="Right" (click)="move(1, 0)">▶</button>
          <button type="button" class="bb-btn bb-btn--ghost down" aria-label="Down" (click)="move(0, 1)">▼</button>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn" (click)="reset()">New maze</button>
        </div>
      </div>
      <p class="toy-hint" aria-live="polite">{{ status }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 480px;
        margin-inline: auto;
      }
      .controls-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        align-items: center;
        justify-content: space-between;
      }
      .size-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem;
      }
      .maze-wrap {
        position: relative;
        width: 100%;
        max-width: min(460px, 100%);
        margin-inline: auto;
        border-radius: 20px;
      }
      .maze {
        display: grid;
        gap: 2px;
        padding: 0.5rem;
        border: 1px solid var(--bb-line);
        border-radius: 20px;
        background: var(--bb-bg-deep);
        box-shadow: var(--bb-shadow-soft);
        touch-action: none;
      }
      .cell {
        aspect-ratio: 1;
        background: var(--bb-white);
        border-radius: 3px;
      }
      .wall {
        background: var(--bb-navy);
      }
      .goal {
        background: #e5eee8;
        box-shadow: inset 0 0 0 2px var(--bb-success);
      }
      .player {
        background: var(--bb-accent);
        box-shadow: inset 0 0 0 2px var(--bb-navy);
      }
      .trail {
        background: var(--bb-navy-soft);
      }
      .fog {
        background: var(--bb-ink-soft);
        opacity: 0.88;
      }
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
        align-items: end;
        justify-content: space-between;
      }
      .pad {
        display: grid;
        grid-template-columns: repeat(3, 56px);
        grid-template-areas: '. up .' 'left . right' '. down .';
        gap: 0.35rem;
        justify-content: center;
      }
      .pad .bb-btn {
        padding: 0;
        height: 48px;
        border-radius: 14px;
        border-color: var(--bb-line-strong);
        touch-action: manipulation;
      }
      .up { grid-area: up; }
      .down { grid-area: down; }
      .left { grid-area: left; }
      .right { grid-area: right; }
      @media (max-width: 420px) {
        .toolbar {
          flex-direction: column;
          align-items: stretch;
        }
        .pad {
          justify-content: center;
          margin-inline: auto;
        }
        .toy-actions {
          justify-content: center;
        }
      }
    `,
  ],
})
export class MazeMinuteToy implements OnInit, OnDestroy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  size: MazeSize = 13;
  cells: number[] = [];
  player = 0;
  goal = 0;
  timeLeft = 60;
  elapsed = 0;
  moves = 0;
  won = false;
  newRecord = false;
  fogEnabled = true;
  status = 'Reach the green exit square using arrows, WASD, or swipe.';
  trail = new Set<number>();
  visible = new Set<number>();
  best: number | null = this.progress.getBest(TOY_ID, { label: 'Best time', better: 'low', unit: 's', legacyKey: 'bb-maze-best' });
  private timer?: ReturnType<typeof setInterval>;
  private startedAt = 0;

  ngOnInit(): void {
    this.reset();
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  setSize(next: MazeSize): void {
    if (this.size === next) return;
    this.size = next;
    this.best =
      next === 13
        ? this.progress.getBest(TOY_ID, { label: 'Best time', better: 'low', unit: 's', legacyKey: 'bb-maze-best' })
        : this.progress.getBest(`${TOY_ID}:${next}`);
    this.reset();
  }

  reset(): void {
    this.clearTimer();
    this.won = false;
    this.newRecord = false;
    this.timeLeft = this.size === 17 ? 75 : 60;
    this.elapsed = 0;
    this.moves = 0;
    this.trail = new Set();
    this.status = 'Reach the green exit square.';
    this.buildMaze();
    this.refreshVision();
    this.startedAt = Date.now();
    this.timer = setInterval(() => {
      if (this.won) return;
      this.timeLeft -= 1;
      if (this.timeLeft <= 0) {
        this.status = 'Time. The maze remains unimpressed.';
        this.sound.bad();
        this.clearTimer();
      }
    }, 1000);
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    const map: Record<string, [number, number]> = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      w: [0, -1],
      s: [0, 1],
      a: [-1, 0],
      d: [1, 0],
      W: [0, -1],
      S: [0, 1],
      A: [-1, 0],
      D: [1, 0],
    };
    const delta = map[event.key];
    if (delta) {
      event.preventDefault();
      this.move(delta[0], delta[1]);
    }
  }

  onSwipe(dir: SwipeDirection): void {
    const map: Record<SwipeDirection, [number, number]> = {
      up: [0, -1],
      down: [0, 1],
      left: [-1, 0],
      right: [1, 0],
    };
    const [dx, dy] = map[dir];
    this.move(dx, dy);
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
      this.elapsed = Math.max(1, Math.round((Date.now() - this.startedAt) / 1000));
      this.status = `Escaped in ${this.elapsed}s.`;
      const key = this.size === 13 ? TOY_ID : `${TOY_ID}:${this.size}`;
      this.newRecord = this.progress.reportScore(key, this.elapsed, 'low');
      if (this.newRecord) this.best = this.elapsed;
      this.sound.chime();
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
      const dirs: Array<[number, number]> = [
        [0, -2],
        [0, 2],
        [-2, 0],
        [2, 0],
      ];
      for (let i = dirs.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [dirs[i], dirs[j]] = [dirs[j]!, dirs[i]!];
      }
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
