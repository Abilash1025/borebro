import { Component, HostListener, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { isTypingTarget } from '../../shared/swipe.directive';

const TOY_ID = 'hangman';

interface Entry {
  word: string;
  topic: string;
}

const BANK: Entry[] = [
  { word: 'COFFEE', topic: 'Desk break' },
  { word: 'KEYBOARD', topic: 'Tech' },
  { word: 'NOTEBOOK', topic: 'Desk' },
  { word: 'BOREDOM', topic: 'Mood' },
  { word: 'COMPASS', topic: 'Travel' },
  { word: 'LANTERN', topic: 'Objects' },
  { word: 'GALAXY', topic: 'Space' },
  { word: 'NEBULA', topic: 'Space' },
  { word: 'ORBIT', topic: 'Space' },
  { word: 'METEOR', topic: 'Space' },
  { word: 'ECLIPSE', topic: 'Space' },
  { word: 'PLANET', topic: 'Space' },
  { word: 'GUITAR', topic: 'Music' },
  { word: 'RHYTHM', topic: 'Music' },
  { word: 'CHORUS', topic: 'Music' },
  { word: 'VINYL', topic: 'Music' },
  { word: 'TRUMPET', topic: 'Music' },
  { word: 'CANYON', topic: 'Nature' },
  { word: 'GLACIER', topic: 'Nature' },
  { word: 'MEADOW', topic: 'Nature' },
  { word: 'VOLCANO', topic: 'Nature' },
  { word: 'REDWOOD', topic: 'Nature' },
  { word: 'MONSOON', topic: 'Nature' },
  { word: 'CASCADE', topic: 'Nature' },
  { word: 'WALNUT', topic: 'Food' },
  { word: 'AVOCADO', topic: 'Food' },
  { word: 'PRETZEL', topic: 'Food' },
  { word: 'PANCAKE', topic: 'Food' },
  { word: 'ESPRESSO', topic: 'Food' },
  { word: 'BISCUIT', topic: 'Food' },
  { word: 'APRICOT', topic: 'Food' },
  { word: 'BROWSER', topic: 'Tech' },
  { word: 'PIXEL', topic: 'Tech' },
  { word: 'WIDGET', topic: 'Tech' },
  { word: 'ROUTER', topic: 'Tech' },
  { word: 'CURSOR', topic: 'Tech' },
  { word: 'SOCKET', topic: 'Tech' },
  { word: 'BINARY', topic: 'Tech' },
  { word: 'PUZZLE', topic: 'Games' },
  { word: 'CASTLE', topic: 'Places' },
  { word: 'HARBOR', topic: 'Places' },
  { word: 'MUSEUM', topic: 'Places' },
  { word: 'LIBRARY', topic: 'Places' },
  { word: 'BRIDGE', topic: 'Places' },
  { word: 'MIRROR', topic: 'Objects' },
  { word: 'HAMMOCK', topic: 'Objects' },
  { word: 'TEAPOT', topic: 'Objects' },
  { word: 'PENCIL', topic: 'Objects' },
  { word: 'BACKPACK', topic: 'Objects' },
  { word: 'UMBRELLA', topic: 'Objects' },
  { word: 'ORIGAMI', topic: 'Craft' },
  { word: 'MOSAIC', topic: 'Craft' },
  { word: 'SCULPT', topic: 'Craft' },
  { word: 'SKETCH', topic: 'Craft' },
  { word: 'QUARTZ', topic: 'Earth' },
  { word: 'DIAMOND', topic: 'Earth' },
  { word: 'AMBER', topic: 'Earth' },
  { word: 'FOSSIL', topic: 'Earth' },
  { word: 'FALCON', topic: 'Animals' },
  { word: 'OCTOPUS', topic: 'Animals' },
  { word: 'PENGUIN', topic: 'Animals' },
  { word: 'PANTHER', topic: 'Animals' },
  { word: 'DOLPHIN', topic: 'Animals' },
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
        <span class="topic">{{ entry.topic }}</span>
        <svg viewBox="0 0 160 124" class="svg" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">
          <line x1="20" y1="114" x2="100" y2="114" />
          <line x1="44" y1="114" x2="44" y2="14" />
          <line x1="44" y1="14" x2="108" y2="14" />
          <line x1="108" y1="14" x2="108" y2="28" />
          @if (misses >= 1) {
            <circle cx="108" cy="39" r="11" />
          }
          @if (misses >= 2) {
            <line x1="108" y1="50" x2="108" y2="82" />
          }
          @if (misses >= 3) {
            <line x1="108" y1="58" x2="90" y2="72" />
          }
          @if (misses >= 4) {
            <line x1="108" y1="58" x2="126" y2="72" />
          }
          @if (misses >= 5) {
            <line x1="108" y1="82" x2="93" y2="104" />
          }
          @if (misses >= 6) {
            <line x1="108" y1="82" x2="123" y2="104" />
          }
        </svg>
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
      @if (done) {
        <div class="toy-actions" style="justify-content: center">
          <button type="button" class="bb-btn" (click)="newRound()">Next word (Enter)</button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 460px;
        margin-inline: auto;
        text-align: center;
      }
      .scores {
        display: flex;
        gap: 1.1rem;
      }
      .gallows {
        position: relative;
        display: grid;
        gap: 0.65rem;
        justify-items: center;
        background:
          radial-gradient(circle at 50% 0%, rgba(11, 31, 58, 0.05), transparent 45%),
          var(--bb-bg-deep);
      }
      .topic {
        font-size: 0.72rem;
        text-transform: uppercase;
        letter-spacing: 0.12em;
        font-weight: 700;
        color: var(--bb-muted);
      }
      .svg {
        width: 150px;
        height: 116px;
        color: var(--bb-navy);
      }
      .meter {
        max-width: 200px;
        width: 100%;
      }
      .word {
        margin: 0;
        font-family: var(--bb-font-display);
        font-size: clamp(1.75rem, 5vw, 2.5rem);
        letter-spacing: 0.16em;
        color: var(--bb-navy);
        font-weight: 600;
      }
      .keys {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem;
        justify-content: center;
      }
      .key {
        width: 2.2rem;
        height: 2.2rem;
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
  private readonly sound = inject(SoundService);
  readonly letters = ALPHA;

  entry: Entry = BANK[0]!;
  secret = '';
  guessed = new Set<string>();
  misses = 0;
  wins = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  message = 'Type or tap a letter.';
  done = false;
  private lastWord = '';

  constructor() {
    this.newRound();
  }

  get display(): string {
    return this.secret
      .split('')
      .map((ch) => (this.guessed.has(ch) ? ch : '_'))
      .join(' ');
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Enter' && this.done) {
      event.preventDefault();
      this.newRound();
      return;
    }
    const ch = event.key.toUpperCase();
    if (/^[A-Z]$/.test(ch)) {
      event.preventDefault();
      this.guess(ch);
    }
  }

  guess(letter: string): void {
    if (this.done || this.guessed.has(letter)) return;
    this.guessed = new Set([...this.guessed, letter]);
    if (!this.secret.includes(letter)) {
      this.misses += 1;
      this.sound.bad();
      if (this.misses >= 6) {
        this.done = true;
        this.wins = 0;
        this.message = `Out of tries — it was ${this.secret}.`;
      } else {
        this.message = `Not in the word (${6 - this.misses} left).`;
      }
      return;
    }
    this.sound.click();
    if ([...this.secret].every((ch) => this.guessed.has(ch))) {
      this.done = true;
      this.wins += 1;
      this.message = 'Solved!';
      this.sound.chime();
      if (this.progress.reportScore(TOY_ID, this.wins, 'high')) {
        this.best = this.wins;
      }
    } else {
      this.message = 'Good letter.';
    }
  }

  newRound(): void {
    let pick = BANK[Math.floor(Math.random() * BANK.length)]!;
    while (pick.word === this.lastWord && BANK.length > 1) {
      pick = BANK[Math.floor(Math.random() * BANK.length)]!;
    }
    this.lastWord = pick.word;
    this.entry = pick;
    this.secret = pick.word;
    this.guessed = new Set();
    this.misses = 0;
    this.done = false;
    this.message = 'Type or tap a letter.';
  }
}
