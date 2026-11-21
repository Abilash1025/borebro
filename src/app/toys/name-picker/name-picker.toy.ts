import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-name-picker-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="layout">
        <label class="toy-field">
          One option per line
          <textarea [(ngModel)]="raw" placeholder="Alex&#10;Sam&#10;Jordan"></textarea>
        </label>

        <div class="stage">
          <p class="eyebrow">Winner</p>
          <h2 [class.spin]="spinning">{{ winner || '—' }}</h2>
          <p class="toy-hint">{{ options.length }} options loaded</p>
          <div class="toy-actions">
            <button type="button" class="bb-btn" [disabled]="spinning || options.length < 1" (click)="pick()">
              Pick one
            </button>
            <button type="button" class="bb-btn bb-btn--ghost" [disabled]="spinning" (click)="shuffle()">Shuffle</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .layout {
        display: grid;
        grid-template-columns: 1.1fr 0.9fr;
        gap: 1rem;
        align-items: stretch;
      }
      textarea {
        width: 100%;
        min-height: 240px;
        border: 1px solid var(--bb-line);
        border-radius: 18px;
        background: var(--bb-white);
        padding: 0.95rem 1rem;
        color: var(--bb-ink);
        box-shadow: var(--bb-shadow-soft);
        resize: vertical;
        box-sizing: border-box;
      }
      .stage {
        border: 1px solid var(--bb-line);
        border-radius: 22px;
        background:
          radial-gradient(circle at 80% 10%, rgba(11, 31, 58, 0.08), transparent 40%),
          var(--bb-panel);
        padding: 1.25rem 1.2rem;
        display: grid;
        align-content: center;
        gap: 0.45rem;
        box-shadow: var(--bb-shadow-soft);
      }
      .eyebrow {
        margin: 0;
        font-size: 0.7rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 700;
      }
      h2 {
        margin: 0;
        min-height: 2.4rem;
        font-size: clamp(1.8rem, 5vw, 2.4rem);
        color: var(--bb-navy);
      }
      h2.spin {
        animation: pulse 480ms var(--bb-ease);
      }
      @keyframes pulse {
        0%,
        100% {
          transform: scale(1);
        }
        40% {
          transform: scale(1.04);
        }
      }
      @media (max-width: 720px) {
        .layout {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class NamePickerToy {
  raw = 'Alex\nSam\nJordan\nRiley';
  winner = '';
  spinning = false;

  get options(): string[] {
    return this.raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }

  pick(): void {
    const list = this.options;
    if (!list.length) {
      this.winner = 'Add at least one option';
      return;
    }
    this.spinning = true;
    let ticks = 0;
    const timer = setInterval(() => {
      this.winner = list[Math.floor(Math.random() * list.length)]!;
      ticks += 1;
      if (ticks >= 10) {
        clearInterval(timer);
        this.winner = list[Math.floor(Math.random() * list.length)]!;
        this.spinning = false;
      }
    }, 70);
  }

  shuffle(): void {
    const list = [...this.options];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j]!, list[i]!];
    }
    this.raw = list.join('\n');
  }
}
