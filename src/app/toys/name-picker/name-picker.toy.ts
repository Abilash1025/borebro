import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-name-picker-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell">
      <label>
        One option per line
        <textarea [(ngModel)]="raw" placeholder="Alex&#10;Sam&#10;Jordan"></textarea>
      </label>
      <div class="toy-actions">
        <button type="button" class="bb-btn" (click)="pick()">Pick one</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="shuffle()">Shuffle</button>
      </div>
      <div class="result">
        <p class="eyebrow">Winner</p>
        <h2>{{ winner || '—' }}</h2>
        <p class="toy-hint">{{ options.length }} options loaded</p>
      </div>
    </div>
  `,
  styles: [
    `
      label {
        display: grid;
        gap: 0.4rem;
        font-weight: 650;
        color: var(--bb-navy);
      }
      textarea {
        min-height: 180px;
        border: 1px solid var(--bb-line);
        border-radius: 14px;
        background: var(--bb-white);
        padding: 0.9rem 1rem;
        color: var(--bb-ink);
      }
      .result {
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-panel);
        padding: 1rem;
      }
      .eyebrow {
        margin: 0 0 0.25rem;
        font-size: 0.7rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 700;
      }
      h2 {
        margin: 0 0 0.3rem;
        font-size: clamp(1.6rem, 5vw, 2rem);
        color: var(--bb-navy);
      }
    `,
  ],
})
export class NamePickerToy {
  raw = 'Alex\nSam\nJordan\nRiley';
  winner = '';

  get options(): string[] {
    return this.raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }

  pick(): void {
    const list = this.options;
    this.winner = list.length ? list[Math.floor(Math.random() * list.length)] : 'Add at least one option';
  }

  shuffle(): void {
    const list = [...this.options];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    this.raw = list.join('\n');
  }
}
