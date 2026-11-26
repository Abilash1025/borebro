import { Component, inject } from '@angular/core';
import { SoundService } from '../../core/sound.service';

interface Blob {
  id: number;
  x: number;
  y: number;
  size: number;
  tone: number;
  color: string;
}

const INK_SWATCHES = [
  { name: 'Navy', hex: '#0b1f3a' },
  { name: 'Cobalt', hex: '#1d4ed8' },
  { name: 'Forest', hex: '#15803d' },
  { name: 'Amber', hex: '#b45309' },
  { name: 'Crimson', hex: '#be123c' },
];

@Component({
  selector: 'app-color-spill-toy',
  standalone: true,
  template: `
    <div class="toy-shell">
      <div class="toy-hud">
        <div class="swatches" role="group" aria-label="Ink colors">
          @for (swatch of swatches; track swatch.hex) {
            <button
              type="button"
              class="swatch"
              [class.on]="color === swatch.hex"
              [style.background]="swatch.hex"
              [attr.aria-label]="swatch.name"
              (click)="color = swatch.hex"
            ></button>
          }
          <span class="toy-hint count">{{ blobs.length }} blots</span>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="undo()" [disabled]="!history.length">Undo</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="clear()">Clear</button>
        </div>
      </div>
      <div class="stage" (pointerdown)="spill($event)">
        @for (blob of blobs; track blob.id) {
          <span
            class="blob"
            [style.left.%]="blob.x"
            [style.top.%]="blob.y"
            [style.width.px]="blob.size"
            [style.height.px]="blob.size"
            [style.background]="blob.color"
            [style.opacity]="0.22 + blob.tone * 0.48"
          ></span>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .swatches {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.45rem;
      }
      .swatch {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.65);
      }
      .swatch.on {
        transform: scale(1.16);
        box-shadow: 0 0 0 2px var(--bb-navy);
      }
      .count {
        margin-left: 0.35rem;
      }
      .stage {
        position: relative;
        min-height: min(52vh, 420px);
        height: min(58vh, 480px);
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-white);
        overflow: hidden;
        cursor: crosshair;
        touch-action: manipulation;
        box-shadow: var(--bb-shadow-soft);
      }
      @media (max-width: 640px) {
        .stage {
          min-height: min(46vh, 320px);
          height: min(50vh, 360px);
        }
      }
      .blob {
        position: absolute;
        border-radius: 42% 58% 60% 40%;
        transform: translate(-50%, -50%);
        mix-blend-mode: multiply;
        pointer-events: none;
        animation: bb-pop-in 280ms var(--bb-ease) both;
      }
    `,
  ],
})
export class ColorSpillToy {
  private readonly sound = inject(SoundService);
  readonly swatches = INK_SWATCHES;
  color = INK_SWATCHES[0]!.hex;
  private nextId = 1;
  blobs: Blob[] = [];
  history: Blob[][] = [];

  spill(event: PointerEvent): void {
    this.history = [...this.history, this.blobs].slice(-25);
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const burst = Array.from({ length: 3 + Math.floor(Math.random() * 3) }, (_, i) => ({
      id: this.nextId++,
      x: x + (Math.random() * 10 - 5) + i,
      y: y + (Math.random() * 10 - 5),
      size: 36 + Math.random() * 110,
      tone: Math.random(),
      color: this.color,
    }));
    this.blobs = [...this.blobs, ...burst];
    this.sound.pop(360 + Math.random() * 140);
  }

  undo(): void {
    const prev = this.history.pop();
    if (prev) this.blobs = prev;
  }

  clear(): void {
    this.history = [...this.history, this.blobs].slice(-25);
    this.blobs = [];
  }
}
