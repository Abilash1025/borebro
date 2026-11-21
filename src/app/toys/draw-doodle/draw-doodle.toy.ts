import { AfterViewInit, Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-draw-doodle-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="shell">
      <div class="toolbar">
        <label>
          Ink
          <input type="range" min="2" max="28" [(ngModel)]="size" />
        </label>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="undo()" [disabled]="!history.length">Undo</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="clear()">Clear</button>
        <span>{{ modeLabel }}</span>
      </div>
      <canvas
        #canvas
        class="canvas"
        width="1000"
        height="520"
        (pointerdown)="start($event)"
        (pointermove)="draw($event)"
        (pointerup)="stop()"
        (pointerleave)="stop()"
      ></canvas>
      <p class="hint">Hold Shift for perfect ink lines. Release for soft pressure strokes.</p>
    </div>
  `,
  styles: [
    `
      .shell {
        display: grid;
        gap: 0.75rem;
      }
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        align-items: center;
        font-weight: 550;
      }
      label {
        display: inline-flex;
        gap: 0.55rem;
        align-items: center;
        flex: 1 1 180px;
      }
      label input {
        width: min(180px, 100%);
        accent-color: var(--bb-navy);
      }
      .canvas {
        width: 100%;
        max-width: 100%;
        height: auto;
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-white);
        touch-action: none;
        cursor: crosshair;
      }
      .hint {
        margin: 0;
        color: var(--bb-muted);
        font-size: 0.88rem;
      }
      @media (max-width: 640px) {
        .toolbar {
          gap: 0.55rem;
        }
        label {
          width: 100%;
        }
        label input {
          width: 100%;
        }
      }
    `,
  ],
})
export class DrawDoodleToy implements AfterViewInit {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx?: CanvasRenderingContext2D | null;
  private drawing = false;
  private last: { x: number; y: number } | null = null;
  size = 6;
  history: ImageData[] = [];
  private shift = false;

  get modeLabel(): string {
    return this.shift ? 'Straight ink' : 'Freehand ink';
  }

  ngAfterViewInit(): void {
    this.ctx = this.canvasRef.nativeElement.getContext('2d');
    if (this.ctx) {
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
      this.ctx.strokeStyle = '#0b1f3a';
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Shift') this.shift = true;
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent): void {
    if (event.key === 'Shift') this.shift = false;
  }

  start(event: PointerEvent): void {
    this.snapshot();
    this.drawing = true;
    this.last = this.point(event);
    if (!this.ctx || !this.last) return;
    this.ctx.lineWidth = this.size;
    this.ctx.beginPath();
    this.ctx.moveTo(this.last.x, this.last.y);
  }

  draw(event: PointerEvent): void {
    if (!this.drawing || !this.ctx || !this.last) return;
    const next = this.point(event);
    if (this.shift) {
      this.ctx.clearRect(0, 0, this.canvasRef.nativeElement.width, this.canvasRef.nativeElement.height);
      if (this.history.length) this.ctx.putImageData(this.history[this.history.length - 1], 0, 0);
      this.ctx.beginPath();
      this.ctx.moveTo(this.last.x, this.last.y);
      this.ctx.lineTo(next.x, next.y);
      this.ctx.stroke();
      return;
    }
    this.ctx.lineTo(next.x, next.y);
    this.ctx.stroke();
    this.last = next;
  }

  stop(): void {
    this.drawing = false;
    this.last = null;
  }

  undo(): void {
    const canvas = this.canvasRef.nativeElement;
    const prev = this.history.pop();
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (prev) this.ctx.putImageData(prev, 0, 0);
  }

  clear(): void {
    this.snapshot();
    const canvas = this.canvasRef.nativeElement;
    this.ctx?.clearRect(0, 0, canvas.width, canvas.height);
  }

  private snapshot(): void {
    if (!this.ctx) return;
    const canvas = this.canvasRef.nativeElement;
    this.history = [...this.history, this.ctx.getImageData(0, 0, canvas.width, canvas.height)].slice(-20);
  }

  private point(event: PointerEvent): { x: number; y: number } {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }
}
