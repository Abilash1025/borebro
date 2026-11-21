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
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Moves</span><strong>{{ moves }}</strong></div>
          <div class="toy-stat"><span>Matched</span><strong>{{ matchedPairs }}/8</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="newGame()">New game</button>
        </div>
      </div>

      <div class="board" role="grid" aria-label="Memory cards">
        @for (card of cards; track card.id) {
          <button
            type="button"
            class="card"
            role="gridcell"
            [class.on]="card.flipped || card.matched"
            [class.matched]="card.matched"
            [disabled]="card.matched || lock || card.flipped"
            [attr.aria-label]="card.flipped || card.matched ? 'Card ' + card.value : 'Hidden card'"
            (click)="flip(card)"
          >
            <span class="card__face" aria-hidden="true">
              {{ card.flipped || card.matched ? card.value : '?' }}
            </span>
          </button>
        }
      </div>
      <p class="toy-hint" aria-live="polite">{{ status }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 440px;
        margin-inline: auto;
      }
      .scores {
        display: flex;
        gap: 1.25rem;
      }
      .board {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.55rem;
        padding: 0.55rem;
        border-radius: 20px;
        background: var(--bb-bg-deep);
      }
      .card {
        aspect-ratio: 1;
        border: 0;
        border-radius: 14px;
        background: var(--bb-white);
        color: var(--bb-navy);
        font-family: var(--bb-font-display);
        font-size: clamp(1.25rem, 5vw, 1.75rem);
        font-weight: 700;
        cursor: pointer;
        transition: background 160ms var(--bb-ease), color 160ms var(--bb-ease), transform 140ms var(--bb-ease);
        touch-action: manipulation;
        box-shadow: inset 0 0 0 1px var(--bb-line);
      }
      .card:hover:not(:disabled) {
        background: var(--bb-navy-soft);
        transform: translateY(-1px);
      }
      .card:disabled {
        cursor: default;
      }
      .card.on {
        background: var(--bb-navy);
        color: var(--bb-white);
        box-shadow: none;
      }
      .card.matched {
        background: var(--bb-ink-soft);
      }
      .card__face {
        display: grid;
        place-items: center;
      }
      @media (max-width: 420px) {
        .board {
          gap: 0.4rem;
          padding: 0.4rem;
        }
      }
    `,
  ],
})
export class MemoryGridToy {
  cards: Card[] = [];
  moves = 0;
  status = 'Find all eight pairs.';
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
    this.status = 'Find all eight pairs.';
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
      this.status = this.matchedPairs === 8 ? `Cleared in ${this.moves} moves.` : 'Match.';
      return;
    }
    this.lock = true;
    this.status = 'No match — try again.';
    window.setTimeout(() => {
      a.flipped = false;
      b.flipped = false;
      this.open = [];
      this.lock = false;
      this.status = 'Find all eight pairs.';
    }, 650);
  }
}
