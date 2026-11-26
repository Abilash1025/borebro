import { Component, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';

const TOY_ID = 'bubble-wrap';
const COLS = 8;
const ROWS = 6;

interface Bubble {
  id: number;
  firm: boolean;
  hits: number;
  popped: boolean;
}

@Component({
  selector: 'app-bubble-wrap-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Popped</span><strong>{{ popped }}</strong></div>
          <div class="toy-stat"><span>Left</span><strong>{{ left }}</strong></div>
          <div class="toy-stat"><span>Sheets cleared</span><strong>{{ sheets }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="reset()">Fresh sheet</button>
        </div>
      </div>

      <div class="sheet" role="group" aria-label="Bubble wrap">
        @for (b of bubbles; track b.id) {
          <button
            type="button"
            class="bubble"
            [class.firm]="b.firm"
            [class.half]="b.firm && b.hits === 1 && !b.popped"
            [class.popped]="b.popped"
            [disabled]="b.popped"
            (pointerdown)="pop(b)"
            [attr.aria-label]="b.popped ? 'Popped' : b.firm ? 'Firm bubble' : 'Bubble'"
          ></button>
        }
      </div>
      <p class="toy-hint" aria-live="polite">
        {{ left === 0 ? 'Sheet cleared! Tap Fresh sheet for more.' : 'Firm bubbles need two taps. Unmute above for crisp pops.' }}
      </p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 480px;
        margin-inline: auto;
      }
      .scores {
        display: flex;
        flex-wrap: wrap;
        gap: 1.1rem;
      }
      .sheet {
        display: grid;
        grid-template-columns: repeat(8, minmax(0, 1fr));
        gap: 0.4rem;
        padding: 0.95rem;
        border-radius: 20px;
        background: linear-gradient(165deg, var(--bb-navy-soft), var(--bb-panel) 55%, var(--bb-bg));
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow-soft);
      }
      .bubble {
        aspect-ratio: 1;
        border-radius: 50%;
        border: 1px solid rgba(11, 31, 58, 0.16);
        background:
          radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.98), rgba(217, 226, 239, 0.88) 52%, rgba(11, 31, 58, 0.16));
        cursor: pointer;
        box-shadow:
          inset 0 -2px 5px rgba(11, 31, 58, 0.12),
          0 1px 0 rgba(255, 255, 255, 0.7);
        transition: transform 120ms var(--bb-ease), opacity 160ms var(--bb-ease);
        touch-action: manipulation;
      }
      .bubble:hover:not(:disabled) {
        transform: scale(1.04);
      }
      .bubble:active:not(:disabled) {
        transform: scale(0.92);
      }
      .bubble:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
      .bubble.firm {
        border-color: rgba(11, 31, 58, 0.32);
        background:
          radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.95), #c5d2e4 55%, rgba(11, 31, 58, 0.28));
      }
      .bubble.half {
        filter: saturate(0.7) brightness(0.92);
      }
      .bubble.popped {
        background: transparent;
        border-style: dashed;
        border-color: rgba(11, 31, 58, 0.18);
        box-shadow: none;
        cursor: default;
        opacity: 0.4;
      }
      @media (max-width: 520px) {
        .sheet {
          grid-template-columns: repeat(6, minmax(0, 1fr));
        }
      }
    `,
  ],
})
export class BubbleWrapToy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);
  private nextId = 1;
  bubbles: Bubble[] = [];
  sheets = 0;

  constructor() {
    this.reset();
  }

  get popped(): number {
    return this.bubbles.filter((b) => b.popped).length;
  }

  get left(): number {
    return this.bubbles.length - this.popped;
  }

  pop(bubble: Bubble): void {
    if (bubble.popped) return;
    bubble.hits += 1;
    if (!bubble.firm || bubble.hits >= 2) {
      bubble.popped = true;
      this.sound.pop(540 + (bubble.id % 5) * 45);
      if (this.left === 0) {
        this.sheets += 1;
        this.progress.reportScore(TOY_ID, this.bubbles.length, 'high');
        this.sound.chime();
      }
    } else {
      this.sound.note(300, 'triangle', 0.04, 0.03);
    }
    this.bubbles = [...this.bubbles];
  }

  reset(): void {
    const total = COLS * ROWS;
    this.bubbles = Array.from({ length: total }, (_, i) => ({
      id: this.nextId++,
      firm: i % 7 === 0,
      hits: 0,
      popped: false,
    }));
  }
}
