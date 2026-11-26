import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';
import { isTypingTarget } from '../../shared/swipe.directive';

const TOY_ID = 'stack-tower';

interface Block {
  x: number;
  w: number;
  y: number;
  color: string;
}

interface Shard {
  x: number;
  y: number;
  w: number;
  vy: number;
  vx: number;
  alpha: number;
  color: string;
}

const PALETTE = ['#0b1f3a', '#1e3a5f', '#2563eb', '#0d9488', '#d97706', '#4f46e5', '#1f4d3a'];

@Component({
  selector: 'app-stack-tower-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Height</span><strong>{{ height }}</strong></div>
          <div class="toy-stat"><span>Perfect</span><strong>{{ perfectStreak }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="start()">Restart</button>
        </div>
      </div>

      <div class="board" (pointerdown)="onTap($event)">
        <canvas #canvas aria-label="Stack Tower canvas"></canvas>

        @if (phase === 'ready') {
          <app-game-overlay eyebrow="Stack Tower" title="Drop clean" detail="Tap or press Space when the moving block lines up.">
            <button type="button" class="bb-btn" (click)="start(); $event.stopPropagation()">Start tower</button>
          </app-game-overlay>
        }
        @if (phase === 'over') {
          <app-game-overlay
            eyebrow="Toppled"
            [title]="height + ' floors'"
            [detail]="maxPerfect > 1 ? 'Longest perfect streak: ' + maxPerfect : 'Line up edges to keep full width.'"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="start(); $event.stopPropagation()">Stack again</button>
          </app-game-overlay>
        }
      </div>
      <p class="toy-hint">Tap anywhere or press Space to drop. Exact drops keep 100% width.</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 440px;
        margin-inline: auto;
      }
      .scores {
        display: flex;
        gap: 1.1rem;
      }
      .board {
        position: relative;
        border-radius: 22px;
        border: 1px solid var(--bb-line);
        overflow: hidden;
        background: linear-gradient(180deg, #f8fafc, #e2e8f0);
        box-shadow: var(--bb-shadow-soft);
        cursor: pointer;
        touch-action: manipulation;
        user-select: none;
      }
      canvas {
        display: block;
        width: 100%;
        height: auto;
        aspect-ratio: 4 / 5;
      }
    `,
  ],
})
export class StackTowerToy implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  private ctx?: CanvasRenderingContext2D | null;
  private raf = 0;
  private lastNow = performance.now();
  private readonly cw = 400;
  private readonly ch = 500;
  private readonly bh = 24;

  phase: 'ready' | 'playing' | 'over' = 'ready';
  height = 0;
  perfectStreak = 0;
  maxPerfect = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  newRecord = false;

  private stack: Block[] = [];
  private mover = { x: 100, w: 180, dir: 1, speed: 3.1, color: PALETTE[0]! };
  private shards: Shard[] = [];
  private cameraY = 0;
  private targetCameraY = 0;
  private flashAlpha = 0;

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d');
    const ratio = window.devicePixelRatio || 1;
    canvas.width = this.cw * ratio;
    canvas.height = this.ch * ratio;
    this.ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.initTower();
    this.lastNow = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === ' ' || event.code === 'Space') {
      event.preventDefault();
      if (this.phase === 'ready' || this.phase === 'over') this.start();
      else this.drop();
    }
  }

  onTap(event: PointerEvent): void {
    if (this.phase === 'playing') {
      event.preventDefault();
      this.drop();
    }
  }

  start(): void {
    this.initTower();
    this.phase = 'playing';
  }

  private initTower(): void {
    this.height = 0;
    this.perfectStreak = 0;
    this.maxPerfect = 0;
    this.newRecord = false;
    this.shards = [];
    this.cameraY = 0;
    this.targetCameraY = 0;
    this.flashAlpha = 0;
    const baseW = 190;
    const baseX = (this.cw - baseW) / 2;
    this.stack = [{ x: baseX, w: baseW, y: this.ch - 60, color: PALETTE[0]! }];
    this.spawnMover();
  }

  private spawnMover(): void {
    const top = this.stack[this.stack.length - 1]!;
    const speed = Math.min(7.2, 3.0 + this.height * 0.14);
    const fromLeft = this.height % 2 === 0;
    this.mover = {
      x: fromLeft ? 10 : this.cw - top.w - 10,
      w: top.w,
      dir: fromLeft ? 1 : -1,
      speed,
      color: PALETTE[(this.height + 1) % PALETTE.length]!,
    };
  }

  private drop(): void {
    if (this.phase !== 'playing') return;
    const top = this.stack[this.stack.length - 1]!;
    const delta = this.mover.x - top.x;

    // Tolerance snap for crisp feel
    if (Math.abs(delta) <= 5) {
      this.mover.x = top.x;
      this.perfectStreak += 1;
      if (this.perfectStreak > this.maxPerfect) this.maxPerfect = this.perfectStreak;
      this.flashAlpha = 0.85;
      this.sound.note(440 + Math.min(10, this.perfectStreak) * 45, 'triangle', 0.12, 0.045);
      this.stack.push({
        x: top.x,
        w: top.w,
        y: top.y - this.bh,
        color: this.mover.color,
      });
    } else {
      const overlapLeft = Math.max(top.x, this.mover.x);
      const overlapRight = Math.min(top.x + top.w, this.mover.x + this.mover.w);
      const overlapW = overlapRight - overlapLeft;

      if (overlapW <= 4) {
        this.shards.push({
          x: this.mover.x,
          y: top.y - this.bh,
          w: this.mover.w,
          vx: this.mover.dir * 1.4,
          vy: 1,
          alpha: 1,
          color: this.mover.color,
        });
        this.phase = 'over';
        this.sound.bad();
        this.recordBest();
        return;
      }

      this.perfectStreak = 0;
      const cutX = delta > 0 ? overlapRight : this.mover.x;
      const cutW = this.mover.w - overlapW;
      this.shards.push({
        x: cutX,
        y: top.y - this.bh,
        w: cutW,
        vx: delta > 0 ? 1.8 : -1.8,
        vy: 0.8,
        alpha: 1,
        color: this.mover.color,
      });
      this.stack.push({
        x: overlapLeft,
        w: overlapW,
        y: top.y - this.bh,
        color: this.mover.color,
      });
      this.sound.pop(360 + Math.min(14, this.height) * 20);
    }

    this.height += 1;
    this.recordBest();
    const placedY = this.stack[this.stack.length - 1]!.y;
    if (placedY - this.targetCameraY < this.ch * 0.45) {
      this.targetCameraY = placedY - this.ch * 0.45;
    }
    this.spawnMover();
  }

  private recordBest(): void {
    if (this.progress.reportScore(TOY_ID, this.height, 'high')) {
      this.best = this.height;
      this.newRecord = true;
    }
  }

  private loop = (now: number): void => {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(2.2, Math.max(0.25, (now - this.lastNow) / 16.667));
    this.lastNow = now;
    this.tick(dt);
    this.draw();
  };

  private tick(dt: number): void {
    this.cameraY += (this.targetCameraY - this.cameraY) * Math.min(1, 0.14 * dt);
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - 0.05 * dt);

    if (this.phase === 'playing') {
      this.mover.x += this.mover.speed * this.mover.dir * dt;
      if (this.mover.x <= 8) {
        this.mover.x = 8;
        this.mover.dir = 1;
      } else if (this.mover.x + this.mover.w >= this.cw - 8) {
        this.mover.x = this.cw - 8 - this.mover.w;
        this.mover.dir = -1;
      }
    }

    this.shards = this.shards
      .map((s) => ({
        ...s,
        x: s.x + s.vx * dt,
        y: s.y + s.vy * dt,
        vy: s.vy + 0.35 * dt,
        alpha: s.alpha - 0.025 * dt,
      }))
      .filter((s) => s.alpha > 0.02);
  }

  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.cw, this.ch);

    const grad = ctx.createLinearGradient(0, 0, 0, this.ch);
    grad.addColorStop(0, '#f8fafc');
    grad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.cw, this.ch);

    ctx.save();
    ctx.translate(0, -this.cameraY);

    for (const block of this.stack) {
      ctx.fillStyle = block.color;
      ctx.beginPath();
      ctx.roundRect(block.x, block.y, block.w, this.bh - 1, 5);
      ctx.fill();
    }

    if (this.phase === 'playing') {
      const top = this.stack[this.stack.length - 1]!;
      ctx.fillStyle = this.mover.color;
      ctx.beginPath();
      ctx.roundRect(this.mover.x, top.y - this.bh, this.mover.w, this.bh - 1, 5);
      ctx.fill();
    }

    if (this.flashAlpha > 0 && this.stack.length > 1) {
      const top = this.stack[this.stack.length - 1]!;
      ctx.strokeStyle = `rgba(37, 99, 235, ${this.flashAlpha})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(top.x - 2, top.y - 2, top.w + 4, this.bh + 3);
    }

    for (const s of this.shards) {
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x, s.y, s.w, this.bh - 1);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }
}
