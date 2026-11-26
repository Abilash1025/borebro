import { AfterViewInit, Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { isTypingTarget } from '../../shared/swipe.directive';

const INK_COLORS = [
  { name: 'Navy ink', hex: '#0b1f3a' },
  { name: 'Cobalt', hex: '#1d4ed8' },
  { name: 'Forest', hex: '#15803d' },
  { name: 'Amber', hex: '#b45309' },
  { name: 'Crimson', hex: '#be123c' },
  { name: 'Paper eraser', hex: '#ffffff' },
];

@Component({
  selector: 'app-draw-doodle-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell">
      <div class="toy-hud">
        <div class="tools">
          <div class="swatches" role="group" aria-label="Ink colors">
            @for (swatch of swatches; track swatch.hex) {
              <button
                type="button"
                class="swatch"
                [class.on]="color === swatch.hex"
                [class.eraser]="swatch.hex === '#ffffff'"
                [style.background]="swatch.hex"
                [attr.aria-label]="swatch.name"
                (click)="color = swatch.hex"
              ></button>
            }
          </div>
          <label class="ink">
            Size {{ size }}
            <input type="range" min="2" max="32" [(ngModel)]="size" />
          </label>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="undo()" [disabled]="!history.length">Undo</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="download()">Save PNG</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="clear()">Clear</button>
        </div>
      </div>
      <p class="toy-hint">{{ modeLabel }}</p>
      <canvas
        #canvas
        class="canvas"
        width="1000"
        height="520"
        (pointerdown)="start($event)"
        (pointermove)="draw($event)"
        (pointerup)="stop()"
        (pointerleave)="stop()"
        (pointercancel)="stop()"
      ></canvas>
      <p class="toy-hint">Hold Shift for straight lines. Pick white swatch to erase.</p>
    </div>
  `,
  styles: [
    `
      .tools {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem 1rem;
        align-items: center;
      }
      .swatches {
        display: flex;
        align-items: center;
        gap: 0.4rem;
      }
      .swatch {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.7);
      }
      .swatch.eraser {
        border-color: var(--bb-line-strong);
      }
      .swatch.on {
        transform: scale(1.16);
        box-shadow: 0 0 0 2px var(--bb-navy);
      }
      .ink {
        display: inline-flex;
        gap: 0.55rem;
        align-items: center;
        font-weight: 650;
        color: var(--bb-navy);
        font-size: 0.85rem;
      }
      .ink input {
        width: 120px;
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
        box-shadow: var(--bb-shadow-soft);
      }
    `,
  ],
})
export class DrawDoodleToy implements AfterViewInit {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  readonly swatches = INK_COLORS;
  color = INK_COLORS[0]!.hex;
  private ctx?: CanvasRenderingContext2D | null;
  private drawing = false;
  private last: { x: number; y: number } | null = null;
  size = 6;
  history: ImageData[] = [];
  private shift = false;

  get modeLabel(): string {
    if (this.color === '#ffffff') return 'Eraser active';
    return this.shift ? 'Straight line mode (Shift held)' : 'Freehand ink';
  }

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d');
    if (this.ctx) {
      this.ctx.fillStyle = '#ffffff';
      this.ctx.fillRect(0, 0, canvas.width, canvas.height);
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
      this.ctx.strokeStyle = this.color;
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (isTypingTarget(event)) return;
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
    this.ctx.strokeStyle = this.color;
    this.ctx.lineWidth = this.size;
    this.ctx.beginPath();
    this.ctx.moveTo(this.last.x, this.last.y);
    this.ctx.lineTo(this.last.x + 0.01, this.last.y + 0.01);
    this.ctx.stroke();
  }

  draw(event: PointerEvent): void {
    if (!this.drawing || !this.ctx || !this.last) return;
    const next = this.point(event);
    this.ctx.strokeStyle = this.color;
    this.ctx.lineWidth = this.size;
    if (this.shift) {
      if (this.history.length) this.ctx.putImageData(this.history[this.history.length - 1]!, 0, 0);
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
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (prev) this.ctx.putImageData(prev, 0, 0);
  }

  clear(): void {
    this.snapshot();
    const canvas = this.canvasRef.nativeElement;
    if (!this.ctx) return;
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  download(): void {
    try {
      const url = this.canvasRef.nativeElement.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'borebro-sketch.png';
      a.click();
    } catch (error) {
      console.warn('[BoreBro] Canvas export failed.', error);
    }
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
