import { Component, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';

const TOY_ID = 'trivia-bite';

interface Q {
  q: string;
  choices: string[];
  answer: number;
}

const BANK: Q[] = [
  { q: 'How many minutes are in a day?', choices: ['1,440', '1,240', '2,400', '860'], answer: 0 },
  { q: 'What color do you get mixing blue and yellow?', choices: ['Purple', 'Green', 'Orange', 'Brown'], answer: 1 },
  { q: 'Which planet is known as the Red Planet?', choices: ['Venus', 'Mars', 'Jupiter', 'Mercury'], answer: 1 },
  { q: 'A hexagon has how many sides?', choices: ['5', '6', '7', '8'], answer: 1 },
  { q: 'What does CPU stand for?', choices: ['Central Processing Unit', 'Computer Power Utility', 'Core Program Unit', 'Control Panel Utility'], answer: 0 },
  { q: 'Which animal is a mammal?', choices: ['Shark', 'Penguin', 'Dolphin', 'Octopus'], answer: 2 },
  { q: 'How many letters are in the English alphabet?', choices: ['24', '25', '26', '27'], answer: 2 },
  { q: 'What is 9 × 7?', choices: ['56', '63', '72', '81'], answer: 1 },
  { q: 'Which instrument has keys?', choices: ['Flute', 'Drum', 'Piano', 'Violin'], answer: 2 },
  { q: 'Water freezes at what Celsius temperature?', choices: ['0°', '32°', '100°', '−10°'], answer: 0 },
  { q: 'Which shape has three sides?', choices: ['Square', 'Triangle', 'Circle', 'Pentagon'], answer: 1 },
  { q: 'What do bees make?', choices: ['Silk', 'Honey', 'Butter', 'Syrup'], answer: 1 },
];

@Component({
  selector: 'app-trivia-bite-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid">
        <div class="toy-stat"><span>Question</span><strong>{{ index + 1 }}/{{ deck.length }}</strong></div>
        <div class="toy-stat"><span>Score</span><strong>{{ score }}</strong></div>
        <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
      </div>

      @if (!finished) {
        <div class="card toy-panel toy-panel--flat">
          <p class="eyebrow">Trivia bite</p>
          <h3>{{ current.q }}</h3>
        </div>
        <div class="choices" role="group" aria-label="Answers">
          @for (choice of current.choices; track choice; let i = $index) {
            <button
              type="button"
              class="choice"
              [class.ok]="revealed && i === current.answer"
              [class.bad]="revealed && picked === i && i !== current.answer"
              [disabled]="revealed"
              (click)="answer(i)"
            >
              <span class="choice__index">{{ letters[i] }}</span>
              <span>{{ choice }}</span>
            </button>
          }
        </div>
        @if (revealed) {
          <div class="toy-actions">
            <button type="button" class="bb-btn" (click)="next()">
              {{ index + 1 >= deck.length ? 'See score' : 'Next question' }}
            </button>
          </div>
        }
      } @else {
        <div class="card toy-panel toy-panel--flat done">
          <p class="eyebrow">Round complete</p>
          <h3>{{ score }} / {{ deck.length }}</h3>
          <p class="toy-hint">{{ score >= 8 ? 'Sharp.' : score >= 5 ? 'Solid run.' : 'Warm-up round — try again.' }}</p>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn" (click)="reshuffle()">Play again</button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 480px;
        margin-inline: auto;
      }
      .eyebrow {
        margin: 0 0 0.35rem;
        font-size: 0.7rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        font-weight: 700;
        color: var(--bb-muted);
      }
      h3 {
        margin: 0;
        font-size: clamp(1.45rem, 3.4vw, 1.9rem);
        color: var(--bb-navy);
      }
      .choices {
        display: grid;
        gap: 0.5rem;
      }
      .choice {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        text-align: left;
        padding: 0.85rem 1rem;
        border-radius: 14px;
        border: 1px solid var(--bb-line);
        background: var(--bb-panel);
        color: var(--bb-navy);
        cursor: pointer;
        font-weight: 550;
        transition: background 140ms var(--bb-ease), border-color 140ms var(--bb-ease);
        touch-action: manipulation;
      }
      .choice:hover:not(:disabled) {
        background: var(--bb-navy-soft);
      }
      .choice:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
      .choice__index {
        flex: 0 0 auto;
        width: 1.7rem;
        height: 1.7rem;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: var(--bb-bg-deep);
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.04em;
      }
      .choice.ok {
        border-color: var(--bb-success);
        background: #e5eee8;
      }
      .choice.ok .choice__index {
        background: var(--bb-success);
        color: var(--bb-white);
      }
      .choice.bad {
        border-color: #8a4a3a;
        background: #f3e4de;
      }
      .done {
        text-align: center;
      }
      .done .toy-hint {
        margin-top: 0.5rem;
      }
    `,
  ],
})
export class TriviaBiteToy {
  private readonly progress = inject(ProgressService);
  readonly letters = ['A', 'B', 'C', 'D'];
  deck: Q[] = [];
  index = 0;
  score = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  revealed = false;
  picked: number | null = null;
  finished = false;

  constructor() {
    this.reshuffle();
  }

  get current(): Q {
    return this.deck[this.index]!;
  }

  answer(i: number): void {
    if (this.revealed) return;
    this.picked = i;
    this.revealed = true;
    if (i === this.current.answer) this.score += 1;
  }

  next(): void {
    if (this.index + 1 >= this.deck.length) {
      this.finished = true;
      if (this.progress.reportScore(TOY_ID, this.score, 'high')) {
        this.best = this.score;
      }
      return;
    }
    this.index += 1;
    this.revealed = false;
    this.picked = null;
  }

  reshuffle(): void {
    this.deck = [...BANK].sort(() => Math.random() - 0.5).slice(0, 10);
    this.index = 0;
    this.score = 0;
    this.revealed = false;
    this.picked = null;
    this.finished = false;
  }
}
