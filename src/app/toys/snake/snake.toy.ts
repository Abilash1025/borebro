import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';
import { SwipeDirection, SwipeDirective, isTypingTarget, keyToDirection } from '../../shared/swipe.directive';

const TOY_ID = 'snake';
const GRID = 18;

type Phase = 'ready' | 'playing' | 'paused' | 'over';
type Speed = 'easy' | 'normal' | 'fast';

interface Point {
  x: number;
  y: number;
}

const SPEED_MS: Record<Speed, number> = { easy: 150, normal: 110, fast: 75 };
const VECTORS: Record<SwipeDirection, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

@Component({
  selector: 'app-snake-toy',
  standalone: true,
  imports: [GameOverlayComponent, SwipeDirective],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Score</span><strong>{{ score }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
        </div>
        <div class="toy-actions">
          @for (option of speeds; track option) {
            <button
              type="button"
              class="bb-chip"
              [class.bb-chip--active]="speed === option"
              [disabled]="phase === 'playing'"
              (click)="speed = option"
            >
              {{ option[0].toUpperCase() + option.slice(1) }}
            </button>
          }
        </div>
      </div>

      <div class="board" (appSwipe)="turn($event)">
        <canvas #canvas aria-label="Snake board"></canvas>

        @if (phase === 'ready') {
          <app-game-overlay eyebrow="Snake" title="Ready?" detail="Arrows, WASD, or swipe to steer. Space pauses.">
            <button type="button" class="bb-btn" (click)="start()">Start</button>
          </app-game-overlay>
        }
        @if (phase === 'paused') {
          <app-game-overlay title="Paused" [detail]="'Score ' + score">
            <button type="button" class="bb-btn" (click)="resume()">Resume</button>
            <button type="button" class="bb-btn bb-btn--ghost" (click)="start()">Restart</button>
          </app-game-overlay>
        }
        @if (phase === 'over') {
          <app-game-overlay eyebrow="Ouch" title="Game over" [detail]="'You scored ' + score" [record]="newRecord">
            <button type="button" class="bb-btn" (click)="start()">Play again</button>
          </app-game-overlay>
        }
      </div>

      <div class="pad" aria-label="Direction pad">
        <button type="button" class="bb-btn bb-btn--ghost up" aria-label="Up" (click)="turn('up')">▲</button>
        <button type="button" class="bb-btn bb-btn--ghost left" aria-label="Left" (click)="turn('left')">◀</button>
        <button type="button" class="bb-btn bb-btn--ghost mid" aria-label="Pause" (click)="togglePause()">{{ phase === 'playing' ? '❚❚' : '▶' }}</button>
        <button type="button" class="bb-btn bb-btn--ghost right" aria-label="Right" (click)="turn('right')">▶</button>
        <button type="button" class="bb-btn bb-btn--ghost down" aria-label="Down" (click)="turn('down')">▼</button>
      </div>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 520px;
        margin-inline: auto;
      }
      .scores {
        display: flex;
        gap: 1.25rem;
      }
      .board {
        position: relative;
        aspect-ratio: 1;
        border-radius: 20px;
        border: 1px solid var(--bb-line);
        overflow: hidden;
        background: var(--bb-panel);
        box-shadow: var(--bb-shadow-soft);
      }
      canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      .pad {
        display: grid;
        grid-template-columns: repeat(3, minmax(52px, 64px));
        grid-template-areas: '. up .' 'left mid right' '. down .';
        gap: 0.4rem;
        justify-content: center;
      }
      .pad .bb-btn {
        padding: 0;
        height: 54px;
        min-width: 52px;
        border-radius: 16px;
        border-color: var(--bb-line-strong);
        touch-action: manipulation;
      }
      .up { grid-area: up; }
      .down { grid-area: down; }
      .left { grid-area: left; }
      .right { grid-area: right; }
      .mid { grid-area: mid; font-size: 0.8rem; }
      @media (hover: hover) and (pointer: fine) {
        .pad {
          display: none;
        }
      }
    `,
  ],
})
export class SnakeToy implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  private readonly progress = inject(ProgressService);

  readonly speeds: Speed[] = ['easy', 'normal', 'fast'];
  speed: Speed = 'normal';
  phase: Phase = 'ready';
  score = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  newRecord = false;

  private snake: Point[] = [];
  private food: Point = { x: 0, y: 0 };
  private direction: Point = VECTORS.right;
  private queue: Point[] = [];
  private timer?: ReturnType<typeof setInterval>;
  private tickMs = SPEED_MS.normal;
  private ctx: CanvasRenderingContext2D | null = null;
  private resizeObserver?: ResizeObserver;
  private colors = { navy: '#0b1f3a', soft: '#d9e2ef', panel: '#fbf7ef', dot: 'rgba(11,31,58,0.08)' };

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) {
      console.error('[BoreBro] Snake: 2D canvas is not supported in this browser.');
      return;
    }
    const styles = getComputedStyle(document.documentElement);
    this.colors = {
      navy: styles.getPropertyValue('--bb-navy').trim() || this.colors.navy,
      soft: styles.getPropertyValue('--bb-navy-soft').trim() || this.colors.soft,
      panel: styles.getPropertyValue('--bb-panel').trim() || this.colors.panel,
      dot: this.colors.dot,
    };
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.reset();
    this.resize();
  }

  ngOnDestroy(): void {
    this.stopLoop();
    this.resizeObserver?.disconnect();
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event)) return;
    if (event.key === ' ') {
      event.preventDefault();
      if (this.phase === 'ready' || this.phase === 'over') this.start();
      else this.togglePause();
      return;
    }
    const direction = keyToDirection(event.key);
    if (!direction) return;
    event.preventDefault();
    if (this.phase === 'ready') this.start();
    this.turn(direction);
  }

  start(): void {
    this.reset();
    this.phase = 'playing';
    this.tickMs = SPEED_MS[this.speed];
    this.startLoop();
  }

  resume(): void {
    if (this.phase !== 'paused') return;
    this.phase = 'playing';
    this.startLoop();
  }

  togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.stopLoop();
    } else if (this.phase === 'paused') {
      this.resume();
    } else {
      this.start();
    }
  }

  turn(direction: SwipeDirection): void {
    if (this.phase !== 'playing') return;
    const next = VECTORS[direction];
    const last = this.queue[this.queue.length - 1] ?? this.direction;
    if (next.x === -last.x && next.y === -last.y) return;
    if (next.x === last.x && next.y === last.y) return;
    if (this.queue.length < 3) this.queue.push(next);
  }

  private reset(): void {
    const mid = Math.floor(GRID / 2);
    this.snake = [
      { x: mid, y: mid },
      { x: mid - 1, y: mid },
      { x: mid - 2, y: mid },
    ];
    this.direction = VECTORS.right;
    this.queue = [];
    this.score = 0;
    this.newRecord = false;
    this.placeFood();
    this.draw();
  }

  private startLoop(): void {
    this.stopLoop();
    this.timer = setInterval(() => this.tick(), this.tickMs);
  }

  private stopLoop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }

  private tick(): void {
    this.direction = this.queue.shift() ?? this.direction;
    const head = this.snake[0];
    const next = { x: head.x + this.direction.x, y: head.y + this.direction.y };
    const hitsWall = next.x < 0 || next.y < 0 || next.x >= GRID || next.y >= GRID;
    const eating = next.x === this.food.x && next.y === this.food.y;
    const body = eating ? this.snake : this.snake.slice(0, -1);
    const hitsSelf = body.some((part) => part.x === next.x && part.y === next.y);

    if (hitsWall || hitsSelf) {
      this.gameOver();
      return;
    }

    this.snake = [next, ...body];
    if (eating) {
      this.score += 10;
      this.placeFood();
      if (this.score % 50 === 0 && this.tickMs > 55) {
        this.tickMs -= 6;
        this.startLoop();
      }
    }
    this.draw();
  }

  private gameOver(): void {
    this.stopLoop();
    this.phase = 'over';
    if (this.progress.reportScore(TOY_ID, this.score, 'high')) {
      this.newRecord = this.score > 0;
      this.best = this.score;
    }
  }

  private placeFood(): void {
    const free: Point[] = [];
    for (let x = 0; x < GRID; x++) {
      for (let y = 0; y < GRID; y++) {
        if (!this.snake.some((part) => part.x === x && part.y === y)) free.push({ x, y });
      }
    }
    this.food = free[Math.floor(Math.random() * free.length)] ?? { x: 0, y: 0 };
  }

  private resize(): void {
    const canvas = this.canvasRef.nativeElement;
    const ratio = window.devicePixelRatio || 1;
    const size = Math.max(1, Math.round(canvas.clientWidth * ratio));
    canvas.width = size;
    canvas.height = size;
    this.draw();
  }

  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const size = ctx.canvas.width;
    const cell = size / GRID;
    ctx.fillStyle = this.colors.panel;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = this.colors.dot;
    for (let x = 0; x < GRID; x++) {
      for (let y = 0; y < GRID; y++) {
        ctx.beginPath();
        ctx.arc(x * cell + cell / 2, y * cell + cell / 2, Math.max(1, cell * 0.06), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = this.colors.soft;
    ctx.strokeStyle = this.colors.navy;
    ctx.lineWidth = Math.max(1.5, cell * 0.1);
    ctx.beginPath();
    ctx.arc(this.food.x * cell + cell / 2, this.food.y * cell + cell / 2, cell * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    this.snake.forEach((part, index) => {
      const inset = index === 0 ? cell * 0.06 : cell * 0.12;
      ctx.globalAlpha = index === 0 ? 1 : Math.max(0.55, 1 - index * 0.02);
      ctx.fillStyle = this.colors.navy;
      this.roundRect(ctx, part.x * cell + inset, part.y * cell + inset, cell - inset * 2, cell - inset * 2, cell * 0.28);
    });
    ctx.globalAlpha = 1;

    const head = this.snake[0];
    if (head) {
      ctx.fillStyle = this.colors.panel;
      const cx = head.x * cell + cell / 2;
      const cy = head.y * cell + cell / 2;
      const ox = this.direction.y !== 0 ? cell * 0.18 : 0;
      const oy = this.direction.x !== 0 ? cell * 0.18 : 0;
      const fx = this.direction.x * cell * 0.15;
      const fy = this.direction.y * cell * 0.15;
      for (const sign of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(cx + fx + ox * sign, cy + fy + oy * sign, cell * 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
  }
}
