import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';
import { isTypingTarget } from '../../shared/swipe.directive';

const TOY_ID = 'brick-breaker';
const COLS = 10;
const ROWS = 5;
const LIVES_START = 3;

type Phase = 'ready' | 'playing' | 'paused' | 'won' | 'over';

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  alive: boolean;
}

@Component({
  selector: 'app-brick-breaker-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Score</span><strong>{{ score }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
          <div class="toy-stat"><span>Lives</span><strong>{{ lives }}</strong></div>
          <div class="toy-stat"><span>Level</span><strong>{{ level }}</strong></div>
        </div>
        <div class="toy-actions">
          @if (phase === 'playing') {
            <button type="button" class="bb-btn bb-btn--ghost" (click)="pause()">Pause</button>
          }
          <button type="button" class="bb-btn bb-btn--ghost" (click)="reset()">Restart</button>
        </div>
      </div>

      <div
        class="board"
        (pointerdown)="onPointer($event)"
        (pointermove)="onPointer($event)"
        (pointerup)="launch()"
      >
        <canvas #canvas aria-label="Brick Breaker board"></canvas>

        @if (phase === 'ready') {
          <app-game-overlay eyebrow="Brick Breaker" title="Ready?" detail="Move the paddle, then click or press Space to launch.">
            <button type="button" class="bb-btn" (click)="start()">Start</button>
          </app-game-overlay>
        }
        @if (phase === 'paused') {
          <app-game-overlay title="Paused" [detail]="'Score ' + score">
            <button type="button" class="bb-btn" (click)="resume()">Resume</button>
            <button type="button" class="bb-btn bb-btn--ghost" (click)="reset()">Restart</button>
          </app-game-overlay>
        }
        @if (phase === 'won') {
          <app-game-overlay eyebrow="Cleared" title="Level up" [detail]="'Score ' + score" [record]="newRecord">
            <button type="button" class="bb-btn" (click)="nextLevel()">Next level</button>
          </app-game-overlay>
        }
        @if (phase === 'over') {
          <app-game-overlay eyebrow="Out of lives" title="Game over" [detail]="'Final score ' + score" [record]="newRecord">
            <button type="button" class="bb-btn" (click)="reset()">Play again</button>
          </app-game-overlay>
        }
      </div>

      <p class="toy-hint">Mouse, finger, or ← → to move. Space launches / pauses.</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 560px;
        margin-inline: auto;
      }
      .scores {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem 1.25rem;
      }
      .board {
        position: relative;
        border-radius: 20px;
        border: 1px solid var(--bb-line);
        overflow: hidden;
        background: var(--bb-navy);
        box-shadow: var(--bb-shadow-soft);
        touch-action: none;
        user-select: none;
      }
      canvas {
        display: block;
        width: 100%;
        height: auto;
        aspect-ratio: 4 / 3;
      }
    `,
  ],
})
export class BrickBreakerToy implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly progress = inject(ProgressService);
  private ctx?: CanvasRenderingContext2D | null;
  private raf = 0;
  private width = 800;
  private height = 600;
  private paddle = { x: 340, y: 560, w: 120, h: 14 };
  private ball = { x: 400, y: 540, r: 8, vx: 0, vy: 0, stuck: true };
  private bricks: Brick[] = [];
  private keys = new Set<string>();

  phase: Phase = 'ready';
  score = 0;
  lives = LIVES_START;
  level = 1;
  best = this.progress.getBest(TOY_ID) ?? 0;
  newRecord = false;

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d');
    this.resize();
    this.buildBricks();
    this.draw();
    this.loop();
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
  }

  start(): void {
    this.phase = 'playing';
    this.ball.stuck = true;
    this.stickBall();
  }

  pause(): void {
    if (this.phase === 'playing') this.phase = 'paused';
  }

  resume(): void {
    if (this.phase === 'paused') this.phase = 'playing';
  }

  reset(): void {
    this.score = 0;
    this.lives = LIVES_START;
    this.level = 1;
    this.newRecord = false;
    this.buildBricks();
    this.phase = 'ready';
    this.ball.stuck = true;
    this.stickBall();
  }

  nextLevel(): void {
    this.level += 1;
    this.buildBricks();
    this.phase = 'playing';
    this.ball.stuck = true;
    this.stickBall();
  }

  launch(): void {
    if (this.phase !== 'playing' || !this.ball.stuck) return;
    this.ball.stuck = false;
    const speed = 5.2 + Math.min(this.level - 1, 4) * 0.35;
    this.ball.vx = (Math.random() > 0.5 ? 1 : -1) * speed * 0.75;
    this.ball.vy = -speed;
  }

  onPointer(event: PointerEvent): void {
    if (this.phase === 'ready') return;
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * this.width;
    this.movePaddle(x - this.paddle.w / 2);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (isTypingTarget(event)) return;
    if (event.key === ' ' || event.code === 'Space') {
      event.preventDefault();
      if (this.phase === 'ready') this.start();
      else if (this.phase === 'playing' && this.ball.stuck) this.launch();
      else if (this.phase === 'playing') this.pause();
      else if (this.phase === 'paused') this.resume();
      return;
    }
    if (['ArrowLeft', 'a', 'A', 'ArrowRight', 'd', 'D'].includes(event.key)) {
      event.preventDefault();
      this.keys.add(event.key);
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent): void {
    this.keys.delete(event.key);
  }

  @HostListener('window:resize')
  onResize(): void {
    this.resize();
  }

  private loop = (): void => {
    this.raf = requestAnimationFrame(this.loop);
    this.tick();
    this.draw();
  };

  private tick(): void {
    if (this.phase !== 'playing') return;

    const step = 8;
    if (this.keys.has('ArrowLeft') || this.keys.has('a') || this.keys.has('A')) {
      this.movePaddle(this.paddle.x - step);
    }
    if (this.keys.has('ArrowRight') || this.keys.has('d') || this.keys.has('D')) {
      this.movePaddle(this.paddle.x + step);
    }

    if (this.ball.stuck) {
      this.stickBall();
      return;
    }

    this.ball.x += this.ball.vx;
    this.ball.y += this.ball.vy;

    if (this.ball.x - this.ball.r <= 0) {
      this.ball.x = this.ball.r;
      this.ball.vx = Math.abs(this.ball.vx);
    } else if (this.ball.x + this.ball.r >= this.width) {
      this.ball.x = this.width - this.ball.r;
      this.ball.vx = -Math.abs(this.ball.vx);
    }
    if (this.ball.y - this.ball.r <= 0) {
      this.ball.y = this.ball.r;
      this.ball.vy = Math.abs(this.ball.vy);
    }

    if (
      this.ball.vy > 0 &&
      this.ball.y + this.ball.r >= this.paddle.y &&
      this.ball.y - this.ball.r <= this.paddle.y + this.paddle.h &&
      this.ball.x >= this.paddle.x &&
      this.ball.x <= this.paddle.x + this.paddle.w
    ) {
      const hit = (this.ball.x - (this.paddle.x + this.paddle.w / 2)) / (this.paddle.w / 2);
      this.ball.vy = -Math.abs(this.ball.vy);
      this.ball.vx = hit * (5.5 + this.level * 0.2);
      this.ball.y = this.paddle.y - this.ball.r;
    }

    for (const brick of this.bricks) {
      if (!brick.alive) continue;
      if (
        this.ball.x + this.ball.r > brick.x &&
        this.ball.x - this.ball.r < brick.x + brick.w &&
        this.ball.y + this.ball.r > brick.y &&
        this.ball.y - this.ball.r < brick.y + brick.h
      ) {
        brick.hp -= 1;
        if (brick.hp <= 0) {
          brick.alive = false;
          this.score += 10 * this.level;
          this.saveBest();
        } else {
          this.score += 4;
        }
        const overlapX = Math.min(this.ball.x + this.ball.r - brick.x, brick.x + brick.w - (this.ball.x - this.ball.r));
        const overlapY = Math.min(this.ball.y + this.ball.r - brick.y, brick.y + brick.h - (this.ball.y - this.ball.r));
        if (overlapX < overlapY) this.ball.vx *= -1;
        else this.ball.vy *= -1;
        break;
      }
    }

    if (this.bricks.every((brick) => !brick.alive)) {
      this.phase = 'won';
      this.saveBest();
      return;
    }

    if (this.ball.y - this.ball.r > this.height) {
      this.lives -= 1;
      if (this.lives <= 0) {
        this.phase = 'over';
        this.saveBest();
      } else {
        this.ball.stuck = true;
        this.stickBall();
      }
    }
  }

  private saveBest(): void {
    if (this.progress.reportScore(TOY_ID, this.score, 'high')) {
      this.best = this.score;
      this.newRecord = true;
    }
  }

  private movePaddle(x: number): void {
    this.paddle.x = Math.max(8, Math.min(this.width - this.paddle.w - 8, x));
    if (this.ball.stuck) this.stickBall();
  }

  private stickBall(): void {
    this.ball.x = this.paddle.x + this.paddle.w / 2;
    this.ball.y = this.paddle.y - this.ball.r - 2;
    this.ball.vx = 0;
    this.ball.vy = 0;
  }

  private buildBricks(): void {
    const gap = 8;
    const top = 48;
    const side = 24;
    const w = (this.width - side * 2 - gap * (COLS - 1)) / COLS;
    const h = 22;
    this.bricks = [];
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        this.bricks.push({
          x: side + col * (w + gap),
          y: top + row * (h + gap),
          w,
          h,
          hp: row < 2 ? 2 : 1,
          alive: true,
        });
      }
    }
  }

  private resize(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = this.width * ratio;
    canvas.height = this.height * ratio;
    this.ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);

    ctx.fillStyle = '#0b1f3a';
    ctx.fillRect(0, 0, this.width, this.height);

    for (const brick of this.bricks) {
      if (!brick.alive) continue;
      ctx.fillStyle = brick.hp > 1 ? '#fffcf6' : '#d9e2ef';
      ctx.beginPath();
      ctx.roundRect(brick.x, brick.y, brick.w, brick.h, 6);
      ctx.fill();
      if (brick.hp > 1) {
        ctx.strokeStyle = 'rgba(11, 31, 58, 0.25)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#fbf7ef';
    ctx.beginPath();
    ctx.roundRect(this.paddle.x, this.paddle.y, this.paddle.w, this.paddle.h, 8);
    ctx.fill();

    ctx.fillStyle = '#efe9dc';
    ctx.beginPath();
    ctx.arc(this.ball.x, this.ball.y, this.ball.r, 0, Math.PI * 2);
    ctx.fill();
  }
}
