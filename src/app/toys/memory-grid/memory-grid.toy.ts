import { Component, OnDestroy, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'memory-grid';

type GridSize = '4x4' | '4x5';

interface Card {
  id: number;
  glyph: string;
  label: string;
  tone: string;
  flipped: boolean;
  matched: boolean;
}

const SYMBOLS: Array<{ glyph: string; label: string; tone: string }> = [
  { glyph: '★', label: 'Star', tone: '#1d4ed8' },
  { glyph: '▲', label: 'Triangle', tone: '#0f766e' },
  { glyph: '◆', label: 'Diamond', tone: '#7c3aed' },
  { glyph: '●', label: 'Circle', tone: '#c2410c' },
  { glyph: '✦', label: 'Spark', tone: '#0b1f3a' },
  { glyph: '✚', label: 'Plus', tone: '#b91c1c' },
  { glyph: '✿', label: 'Bloom', tone: '#be185d' },
  { glyph: '♫', label: 'Note', tone: '#0369a1' },
  { glyph: '⚡', label: 'Bolt', tone: '#a16207' },
  { glyph: '☂', label: 'Umbrella', tone: '#4338ca' },
];

@Component({
  selector: 'app-memory-grid-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Moves</span><strong>{{ moves }}</strong></div>
          <div class="toy-stat"><span>Pairs</span><strong>{{ matchedPairs }}/{{ totalPairs }}</strong></div>
          <div class="toy-stat"><span>Time</span><strong>{{ elapsed }}s</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best === null ? '—' : best }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-chip" [class.bb-chip--active]="mode === '4x4'" (click)="setMode('4x4')">4×4</button>
          <button type="button" class="bb-chip" [class.bb-chip--active]="mode === '4x5'" (click)="setMode('4x5')">4×5</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="newGame()">New</button>
        </div>
      </div>

      <div class="board-wrap">
        <div class="board" role="grid" aria-label="Memory cards">
          @for (card of cards; track card.id) {
            <button
              type="button"
              class="card"
              role="gridcell"
              [class.on]="card.flipped || card.matched"
              [class.matched]="card.matched"
              [disabled]="card.matched || lock || card.flipped"
              [attr.aria-label]="card.flipped || card.matched ? card.label : 'Hidden card'"
              (click)="flip(card)"
            >
              @if (card.flipped || card.matched) {
                <span class="card__face" [style.color]="card.matched ? '#ffffff' : card.tone" aria-hidden="true">{{ card.glyph }}</span>
              } @else {
                <span class="card__back" aria-hidden="true">·</span>
              }
            </button>
          }
        </div>

        @if (won) {
          <app-game-overlay
            eyebrow="Memory cleared"
            [title]="moves + ' moves'"
            [detail]="'Finished ' + totalPairs + ' pairs in ' + elapsed + 's.'"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="newGame()">Play again</button>
          </app-game-overlay>
        }
      </div>
      <p class="toy-hint" aria-live="polite">{{ status }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 460px;
        margin-inline: auto;
      }
      .scores {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
      }
      .board-wrap {
        position: relative;
        border-radius: 20px;
      }
      .board {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.55rem;
        padding: 0.55rem;
        border-radius: 20px;
        background: var(--bb-bg-deep);
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow-soft);
      }
      .card {
        aspect-ratio: 1;
        border: 0;
        border-radius: 14px;
        background: var(--bb-white);
        color: var(--bb-navy);
        font-size: clamp(1.35rem, 5vw, 1.9rem);
        font-weight: 700;
        cursor: pointer;
        transition: background 160ms var(--bb-ease), transform 140ms var(--bb-ease), box-shadow 160ms var(--bb-ease);
        touch-action: manipulation;
        box-shadow: inset 0 0 0 1px var(--bb-line);
      }
      .card:hover:not(:disabled) {
        background: var(--bb-navy-soft);
        transform: translateY(-1px);
      }
      .card:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
      .card:disabled {
        cursor: default;
      }
      .card.on {
        background: var(--bb-white);
        box-shadow: inset 0 0 0 2px var(--bb-navy);
      }
      .card.matched {
        background: var(--bb-navy);
        box-shadow: none;
      }
      .card__face {
        display: grid;
        place-items: center;
      }
      .card__back {
        color: var(--bb-muted);
        opacity: 0.45;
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
export class MemoryGridToy implements OnDestroy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  mode: GridSize = '4x4';
  cards: Card[] = [];
  moves = 0;
  elapsed = 0;
  best: number | null = this.progress.getBest(TOY_ID);
  status = 'Find all pairs.';
  lock = false;
  won = false;
  newRecord = false;
  private open: Card[] = [];
  private nextId = 1;
  private flipTimer?: ReturnType<typeof setTimeout>;
  private clockTimer?: ReturnType<typeof setInterval>;
  private started = false;

  constructor() {
    this.newGame();
  }

  get totalPairs(): number {
    return this.mode === '4x4' ? 8 : 10;
  }

  get matchedPairs(): number {
    return this.cards.filter((card) => card.matched).length / 2;
  }

  setMode(mode: GridSize): void {
    if (this.mode === mode) return;
    this.mode = mode;
    this.best = this.progress.getBest(mode === '4x4' ? TOY_ID : `${TOY_ID}:${mode}`);
    this.newGame();
  }

  newGame(): void {
    this.clearTimers();
    const pairCount = this.totalPairs;
    const picked = SYMBOLS.slice(0, pairCount);
    const deck = [...picked, ...picked].map((item) => ({
      id: this.nextId++,
      glyph: item.glyph,
      label: item.label,
      tone: item.tone,
      flipped: false,
      matched: false,
    }));
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j]!, deck[i]!];
    }
    this.cards = deck;
    this.moves = 0;
    this.elapsed = 0;
    this.started = false;
    this.won = false;
    this.newRecord = false;
    this.open = [];
    this.lock = false;
    this.status = `Find all ${pairCount} pairs.`;
  }

  flip(card: Card): void {
    if (card.flipped || card.matched || this.lock || this.won) return;
    if (!this.started) {
      this.started = true;
      this.clockTimer = setInterval(() => {
        if (!this.won) this.elapsed += 1;
      }, 1000);
    }
    this.sound.click();
    card.flipped = true;
    this.open.push(card);
    if (this.open.length < 2) return;
    this.moves += 1;
    const [a, b] = this.open;
    if (a.glyph === b.glyph) {
      a.matched = true;
      b.matched = true;
      this.open = [];
      this.sound.good();
      if (this.matchedPairs === this.totalPairs) {
        this.won = true;
        this.clearClock();
        this.status = `Cleared in ${this.moves} moves (${this.elapsed}s).`;
        const scoreKey = this.mode === '4x4' ? TOY_ID : `${TOY_ID}:${this.mode}`;
        this.newRecord = this.progress.reportScore(scoreKey, this.moves, 'low');
        if (this.newRecord) this.best = this.moves;
        this.sound.chime();
      } else {
        this.status = 'Pair matched.';
      }
      return;
    }
    this.lock = true;
    this.status = 'No match — remember those spots.';
    this.flipTimer = setTimeout(() => {
      a.flipped = false;
      b.flipped = false;
      this.open = [];
      this.lock = false;
      this.status = `Find all ${this.totalPairs} pairs.`;
    }, 620);
  }

  ngOnDestroy(): void {
    this.clearTimers();
  }

  private clearClock(): void {
    if (this.clockTimer) {
      clearInterval(this.clockTimer);
      this.clockTimer = undefined;
    }
  }

  private clearTimers(): void {
    this.clearClock();
    if (this.flipTimer) {
      clearTimeout(this.flipTimer);
      this.flipTimer = undefined;
    }
  }
}
