import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

type BrushKind = 'sand' | 'water' | 'stone' | 'plant' | 'erase';

const W = 108;
const H = 64;
const EMPTY = 0;
const SAND = 1;
const WATER = 2;
const STONE = 3;
const PLANT = 4;

@Component({
  selector: 'app-zen-sand-toy',
  standalone: true,
  template: `
    <div class="toy-shell">
      <div class="toy-hud">
        <div class="toy-modes" role="group" aria-label="Material brush">
          <button type="button" class="bb-chip" [attr.aria-pressed]="brush === 'sand'" (click)="brush = 'sand'">Sand</button>
          <button type="button" class="bb-chip" [attr.aria-pressed]="brush === 'water'" (click)="brush = 'water'">Water</button>
          <button type="button" class="bb-chip" [attr.aria-pressed]="brush === 'stone'" (click)="brush = 'stone'">Stone</button>
          <button type="button" class="bb-chip" [attr.aria-pressed]="brush === 'plant'" (click)="brush = 'plant'">Moss</button>
          <button type="button" class="bb-chip" [attr.aria-pressed]="brush === 'erase'" (click)="brush = 'erase'">Erase</button>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="pourRain()">Sprinkle</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="clear()">Clear</button>
        </div>
      </div>

      <canvas
        #canvas
        class="sandbox"
        width="108"
        height="64"
        (pointerdown)="onDown($event)"
        (pointermove)="onMove($event)"
        (pointerup)="drawing = false"
        (pointerleave)="drawing = false"
        aria-label="Falling sand canvas"
      ></canvas>
      <p class="toy-hint">Drag to pour grains, build stone bowls, collect water, and sprout moss.</p>
    </div>
  `,
  styles: [
    `
      .sandbox {
        width: 100%;
        aspect-ratio: 108 / 64;
        border-radius: 20px;
        border: 1px solid var(--bb-line);
        background: #f8faff;
        image-rendering: pixelated;
        touch-action: none;
        cursor: crosshair;
        box-shadow: var(--bb-shadow-soft);
      }
    `,
  ],
})
export class ZenSandToy implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  brush: BrushKind = 'sand';
  drawing = false;

  private grid = new Uint8Array(W * H);
  private tone = new Uint8Array(W * H);
  private ctx!: CanvasRenderingContext2D;
  private imgData!: ImageData;
  private raf = 0;
  private pointerX = 0;
  private pointerY = 0;

  ngAfterViewInit(): void {
    const ctx = this.canvasRef.nativeElement.getContext('2d');
    if (!ctx) return;
    this.ctx = ctx;
    this.imgData = ctx.createImageData(W, H);
    this.seedBowl();
    this.raf = requestAnimationFrame(this.loop);
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
  }

  onDown(e: PointerEvent): void {
    this.drawing = true;
    this.updatePointer(e);
    this.paintAt(this.pointerX, this.pointerY);
  }

  onMove(e: PointerEvent): void {
    if (!this.drawing) return;
    this.updatePointer(e);
  }

  pourRain(): void {
    for (let x = 14; x < W - 14; x += 2) {
      if (Math.random() < 0.7) {
        const idx = 2 * W + x;
        this.grid[idx] = Math.random() < 0.6 ? SAND : WATER;
        this.tone[idx] = Math.floor(Math.random() * 4);
      }
    }
  }

  clear(): void {
    this.grid.fill(EMPTY);
    this.tone.fill(0);
  }

  private seedBowl(): void {
    for (let x = 30; x <= 78; x++) {
      const y = 48 + Math.round(Math.pow((x - 54) / 24, 2) * 8);
      if (y < H) this.grid[y * W + x] = STONE;
    }
    for (let x = 42; x <= 66; x += 2) {
      this.grid[14 * W + x] = SAND;
      this.tone[14 * W + x] = x % 4;
    }
  }

  private updatePointer(e: PointerEvent): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    this.pointerX = Math.max(0, Math.min(W - 1, Math.floor(((e.clientX - rect.left) / rect.width) * W)));
    this.pointerY = Math.max(0, Math.min(H - 1, Math.floor(((e.clientY - rect.top) / rect.height) * H)));
  }

  private paintAt(cx: number, cy: number): void {
    const val =
      this.brush === 'sand'
        ? SAND
        : this.brush === 'water'
          ? WATER
          : this.brush === 'stone'
            ? STONE
            : this.brush === 'plant'
              ? PLANT
              : EMPTY;
    const radius = val === STONE || val === EMPTY ? 2 : 2;
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy > radius * radius + 1) continue;
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || x >= W || y < 0 || y >= H) continue;
        if (val === EMPTY || val === STONE || Math.random() < 0.65) {
          const i = y * W + x;
          this.grid[i] = val;
          this.tone[i] = Math.floor(Math.random() * 4);
        }
      }
    }
  }

  private stepSimulation(): void {
    const g = this.grid;
    for (let y = H - 2; y >= 0; y--) {
      const leftFirst = Math.random() < 0.5;
      for (let i = 0; i < W; i++) {
        const x = leftFirst ? i : W - 1 - i;
        const idx = y * W + x;
        const kind = g[idx]!;
        if (kind === EMPTY || kind === STONE) continue;

        const below = (y + 1) * W + x;
        if (kind === SAND) {
          if (g[below] === EMPTY || g[below] === WATER) {
            this.swap(idx, below);
          } else {
            const dir = Math.random() < 0.5 ? -1 : 1;
            const d1 = x + dir >= 0 && x + dir < W ? below + dir : -1;
            const d2 = x - dir >= 0 && x - dir < W ? below - dir : -1;
            if (d1 >= 0 && (g[d1] === EMPTY || g[d1] === WATER)) this.swap(idx, d1);
            else if (d2 >= 0 && (g[d2] === EMPTY || g[d2] === WATER)) this.swap(idx, d2);
          }
        } else if (kind === WATER) {
          if (g[below] === EMPTY) {
            this.swap(idx, below);
          } else {
            const dir = Math.random() < 0.5 ? -1 : 1;
            const s1 = x + dir >= 0 && x + dir < W ? idx + dir : -1;
            const s2 = x - dir >= 0 && x - dir < W ? idx - dir : -1;
            if (s1 >= 0 && g[s1] === EMPTY) this.swap(idx, s1);
            else if (s2 >= 0 && g[s2] === EMPTY) this.swap(idx, s2);
          }
        } else if (kind === PLANT && Math.random() < 0.04) {
          const dirs = [-W, -1, 1, W];
          for (const d of dirs) {
            const ni = idx + d;
            if (ni >= 0 && ni < g.length && g[ni] === WATER) {
              g[ni] = PLANT;
              this.tone[ni] = Math.floor(Math.random() * 4);
              break;
            }
          }
        }
      }
    }
  }

  private swap(a: number, b: number): void {
    const tmp = this.grid[a]!;
    const tmpT = this.tone[a]!;
    this.grid[a] = this.grid[b]!;
    this.tone[a] = this.tone[b]!;
    this.grid[b] = tmp;
    this.tone[b] = tmpT;
  }

  private render(): void {
    const d = this.imgData.data;
    for (let i = 0; i < this.grid.length; i++) {
      const k = this.grid[i]!;
      const t = this.tone[i]!;
      const o = i * 4;
      if (k === EMPTY) {
        d[o] = 247;
        d[o + 1] = 249;
        d[o + 2] = 253;
      } else if (k === SAND) {
        d[o] = 217 + t * 8;
        d[o + 1] = 166 + t * 7;
        d[o + 2] = 78 + t * 6;
      } else if (k === WATER) {
        d[o] = 59;
        d[o + 1] = 130 + t * 8;
        d[o + 2] = 246;
      } else if (k === STONE) {
        d[o] = 15 + t * 8;
        d[o + 1] = 35 + t * 8;
        d[o + 2] = 64 + t * 6;
      } else {
        d[o] = 34;
        d[o + 1] = 139 + t * 12;
        d[o + 2] = 74;
      }
      d[o + 3] = 255;
    }
    this.ctx.putImageData(this.imgData, 0, 0);
  }

  private loop = (): void => {
    if (this.drawing) this.paintAt(this.pointerX, this.pointerY);
    this.stepSimulation();
    this.render();
    this.raf = requestAnimationFrame(this.loop);
  };
}
