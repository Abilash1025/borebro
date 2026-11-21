import { Component } from '@angular/core';

interface Card {
  id: number;
  value: string;
  flipped: boolean;
  matched: boolean;
}

@Component({
  selector: 'app-memory-grid-toy',
  standalone: true,
  template: `
    <div class="toy-shell">
      <div class="toy-hud">
        <div class="toy-stat"><span>Moves</span><strong>{{ moves }}</strong></div>
        <div class="toy-stat"><span>Matched</span><strong>{{ matchedPairs }}/8</strong></div>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="newGame()">New game</button>
      </div>
      <div class="board">
        @for (card of cards; track card.id) {
          <button
            type="button"
            class="card"
            [class.on]="card.flipped || card.matched"
            [disabled]="card.matched || lock"
            (click)="flip(card)"
          >
            {{ card.flipped || card.matched ? card.value : '?' }}
          </button>
        }
      </div>
      <p class="toy-hint">{{ status }}</p>
    </div>
  `,
  styles: [
    `
      .board {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.65rem;
      }
      .card {
        aspect-ratio: 1;
        border: 1px solid var(--bb-line);
        border-radius: 14px;
        background: var(--bb-panel);
        color: var(--bb-navy);
        font-size: clamp(1.1rem, 4vw, 1.5rem);
        font-weight: 700;
        cursor: pointer;
      }
      .card.on {
        background: var(--bb-navy);
        color: var(--bb-white);
        border-color: var(--bb-navy);
      }
      @media (max-width: 520px) {
        .board {
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 0.45rem;
        }
      }
    `,
  ],
})
export class MemoryGridToy {
  cards: Card[] = [];
  moves = 0;
  status = 'Find all pairs.';
  lock = false;
  private open: Card[] = [];
  private nextId = 1;

  constructor() {
    this.newGame();
  }

  get matchedPairs(): number {
    return this.cards.filter((card) => card.matched).length / 2;
  }

  newGame(): void {
    const values = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    this.cards = [...values, ...values]
      .map((value) => ({ id: this.nextId++, value, flipped: false, matched: false }))
      .sort(() => Math.random() - 0.5);
    this.moves = 0;
    this.open = [];
    this.lock = false;
    this.status = 'Find all pairs.';
  }

  flip(card: Card): void {
    if (card.flipped || card.matched || this.lock) return;
    card.flipped = true;
    this.open.push(card);
    if (this.open.length < 2) return;
    this.moves += 1;
    const [a, b] = this.open;
    if (a.value === b.value) {
      a.matched = true;
      b.matched = true;
      this.open = [];
      this.status = this.matchedPairs === 8 ? `Done in ${this.moves} moves.` : 'Match.';
      return;
    }
    this.lock = true;
    this.status = 'No match.';
    window.setTimeout(() => {
      a.flipped = false;
      b.flipped = false;
      this.open = [];
      this.lock = false;
    }, 650);
  }
}
