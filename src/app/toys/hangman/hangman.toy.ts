import { Component, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';

const TOY_ID = 'hangman';
const WORDS = [
  'BOREDOM', 'COFFEE', 'PUZZLE', 'BUTTON', 'WINDOW', 'PLANET', 'ORANGE', 'GUITAR',
  'CASTLE', 'RIBBON', 'LANTERN', 'MIRROR', 'FOREST', 'PENCIL', 'ROCKET', 'WALNUT',
  'CIRCUS', 'DRAGON', 'SILVER', 'MARKET', 'HAMMOCK', 'KITTEN', 'BOTTLE', 'SUNSET',
];
const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

@Component({
  selector: 'app-hangman-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Wins</span><strong>{{ wins }}</strong></div>
          <div class="toy-stat"><span>Misses</span><strong>{{ misses }}/6</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="newRound()">New word</button>
        </div>
      </div>

      <div class="gallows toy-panel" aria-hidden="true">
        <pre>{{ stages[misses] }}</pre>
        <div class="meter">
          <div class="toy-meter"><i [style.width.%]="(misses / 6) * 100"></i></div>
        </div>
      </div>

      <p class="word" aria-live="polite">{{ display }}</p>
      <p class="toy-hint">{{ message }}</p>

      <div class="keys" role="group" aria-label="Letters">
        @for (letter of letters; track letter) {
          <button
            type="button"
            class="key"
            [class.used]="guessed.has(letter)"
            [class.hit]="guessed.has(letter) && secret.includes(letter)"
            [class.miss]="guessed.has(letter) && !secret.includes(letter)"
            [disabled]="guessed.has(letter) || done"
            (click)="guess(letter)"
          >
            {{ letter }}
          </button>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 460px;
        margin-inline: auto;
        text-align: center;
      }
      .gallows {
        display: grid;
        gap: 0.7rem;
        justify-items: center;
        background:
          radial-gradient(circle at 50% 0%, rgba(11, 31, 58, 0.05), transparent 45%),
          var(--bb-bg-deep);
      }
      .gallows pre {
        margin: 0;
        font-family: ui-monospace, 'IBM Plex Mono', monospace;
        white-space: pre;
        line-height: 1.15;
        color: var(--bb-navy);
        font-size: 0.92rem;
      }
      .meter {
        max-width: 200px;
        width: 100%;
      }
      .word {
        margin: 0;
        font-family: var(--bb-font-display);
        font-size: clamp(1.9rem, 5vw, 2.7rem);
        letter-spacing: 0.18em;
        color: var(--bb-navy);
      }
      .keys {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem;
        justify-content: center;
      }
      .key {
        width: 2.15rem;
        height: 2.15rem;
        border-radius: 10px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        color: var(--bb-navy);
        font-weight: 700;
        cursor: pointer;
        transition: background 140ms var(--bb-ease), color 140ms var(--bb-ease), border-color 140ms var(--bb-ease);
        touch-action: manipulation;
      }
      .key:hover:not(:disabled) {
        background: var(--bb-navy-soft);
      }
      .key:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
      .key.hit {
        background: var(--bb-navy);
        color: var(--bb-white);
        border-color: var(--bb-navy);
      }
      .key.miss {
        opacity: 0.35;
        text-decoration: line-through;
      }
      .key:disabled {
        cursor: default;
      }
      @media (max-width: 420px) {
        .key {
          width: 1.95rem;
          height: 1.95rem;
          font-size: 0.85rem;
        }
      }
    `,
  ],
})
export class HangmanToy {
  private readonly progress = inject(ProgressService);
  readonly letters = ALPHA;
  readonly stages = [
    '  +---+\n  |   |\n      |\n      |\n      |\n=========',
    '  +---+\n  |   |\n  O   |\n      |\n      |\n=========',
    '  +---+\n  |   |\n  O   |\n  |   |\n      |\n=========',
    '  +---+\n  |   |\n  O   |\n /|   |\n      |\n=========',
    '  +---+\n  |   |\n  O   |\n /|\\  |\n      |\n=========',
    '  +---+\n  |   |\n  O   |\n /|\\  |\n /    |\n=========',
    '  +---+\n  |   |\n  O   |\n /|\\  |\n / \\  |\n=========',
  ];

  secret = '';
  guessed = new Set<string>();
  misses = 0;
  wins = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  message = 'Pick a letter.';
  done = false;

  constructor() {
    this.newRound();
  }

  get display(): string {
    return this.secret
      .split('')
      .map((ch) => (this.guessed.has(ch) ? ch : '_'))
      .join(' ');
  }

  guess(letter: string): void {
    if (this.done || this.guessed.has(letter)) return;
    this.guessed = new Set([...this.guessed, letter]);
    if (!this.secret.includes(letter)) {
      this.misses += 1;
      if (this.misses >= 6) {
        this.done = true;
        this.message = `Out of tries — it was ${this.secret}.`;
      } else {
        this.message = 'Not in the word.';
      }
      return;
    }
    if ([...this.secret].every((ch) => this.guessed.has(ch))) {
      this.done = true;
      this.wins += 1;
      this.message = 'Solved.';
      if (this.progress.reportScore(TOY_ID, this.wins, 'high')) {
        this.best = this.wins;
      }
    } else {
      this.message = 'Nice.';
    }
  }

  newRound(): void {
    this.secret = WORDS[Math.floor(Math.random() * WORDS.length)]!;
    this.guessed = new Set();
    this.misses = 0;
    this.done = false;
    this.message = 'Pick a letter.';
  }
}
