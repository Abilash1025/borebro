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
    <div class="shell">
      <div class="hud">
        <div><span>Moves</span><strong>{{ moves }}</strong></div>
        <div><span>Matched</span><strong>{{ matchedPairs }}/8</strong></div>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="newGame()">New game</button>
      </div>
      <div class="grid">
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
      <p>{{ status }}</p>
    </div>
  `,
  styles: [
    `
      .shell {
        display: grid;
        gap: 0.85rem;
      }
      .hud {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
        align-items: end;
        justify-content: space-between;
      }
      .hud span {
        display: block;
        font-size: 0.68rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 650;
      }
      .hud strong {
        font-family: var(--bb-font-display);
        font-size: 1.35rem;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.65rem;
      }
      .card {
        aspect-ratio: 1;
        border: 1px solid var(--bb-line);
        border-radius: 14px;
        background: var(--bb-panel);
        font-size: 1.4rem;
        cursor: pointer;
      }
      .card.on {
        background: var(--bb-ink);
        color: var(--bb-bg);
      }
      p {
        margin: 0;
        color: var(--bb-muted);
        font-weight: 500;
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
    const deck = [...values, ...values]
      .map((value) => ({ id: this.nextId++, value, flipped: false, matched: false }))
      .sort(() => Math.random() - 0.5);
    this.cards = deck;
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
      this.status = this.matchedPairs === 8 ? `Clean sweep in ${this.moves} moves.` : 'Match.';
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
