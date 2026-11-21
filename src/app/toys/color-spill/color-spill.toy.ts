import { Component } from '@angular/core';

interface Blob {
  id: number;
  x: number;
  y: number;
  size: number;
  tone: number;
}

@Component({
  selector: 'app-color-spill-toy',
  standalone: true,
  template: `
    <div class="shell">
      <div class="toolbar">
        <button type="button" class="bb-btn bb-btn--ghost" (click)="undo()" [disabled]="!history.length">Undo</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="clear()">Clear</button>
        <span>{{ blobs.length }} ink blots · seed {{ seed }}</span>
      </div>
      <div class="stage" (pointerdown)="spill($event)">
        @for (blob of blobs; track blob.id) {
          <span
            class="blob"
            [style.left.%]="blob.x"
            [style.top.%]="blob.y"
            [style.width.px]="blob.size"
            [style.height.px]="blob.size"
            [style.opacity]="0.18 + blob.tone * 0.55"
          ></span>
        }
      </div>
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
        gap: 0.55rem;
        align-items: center;
        font-weight: 550;
        color: var(--bb-muted);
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
        background: #141414;
        mix-blend-mode: multiply;
        pointer-events: none;
        animation: bb-pop-in 280ms var(--bb-ease) both;
      }
    `,
  ],
})
export class ColorSpillToy {
  private nextId = 1;
  blobs: Blob[] = [];
  history: Blob[][] = [];
  seed = Math.floor(Math.random() * 90) + 10;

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
    }));
    this.blobs = [...this.blobs, ...burst];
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
