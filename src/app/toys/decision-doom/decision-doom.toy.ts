import { Component } from '@angular/core';

interface Dilemma {
  left: string;
  right: string;
  leftFate: string;
  rightFate: string;
}

@Component({
  selector: 'app-decision-doom-toy',
  standalone: true,
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="top">
        <p class="eyebrow">Round {{ round }}</p>
        <h2>{{ revealing ? 'Consequence unlocked' : 'Pick your doom' }}</h2>
      </div>

      @if (!revealing) {
        <div class="choices">
          <button type="button" class="choice" (click)="choose('left')">{{ dilemma.left }}</button>
          <button type="button" class="choice" (click)="choose('right')">{{ dilemma.right }}</button>
        </div>
      } @else {
        <div class="fate toy-panel toy-panel--flat">
          <p>{{ fate }}</p>
          <div class="trail">
            @for (item of history; track $index) {
              <span>{{ item }}</span>
            }
          </div>
        </div>
      }

      <div class="toy-actions">
        <button type="button" class="bb-btn" (click)="next()">
          {{ revealing ? 'Next terrible choice' : 'Skip this doom' }}
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .eyebrow {
        margin: 0 0 0.35rem;
        font-size: 0.7rem;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 650;
      }
      h2 {
        margin: 0;
        font-size: clamp(1.6rem, 3vw, 2.1rem);
        color: var(--bb-navy);
      }
      .choices {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.75rem;
      }
      .choice {
        min-height: 130px;
        border: 1px solid var(--bb-line);
        border-radius: 16px;
        background: var(--bb-white);
        color: var(--bb-navy);
        padding: 1rem;
        font-weight: 650;
        font-size: 1.05rem;
        cursor: pointer;
        transition: background 160ms var(--bb-ease), transform 160ms var(--bb-ease);
        box-shadow: var(--bb-shadow-soft);
      }
      .choice:hover {
        background: var(--bb-bg-deep);
        transform: translateY(-2px);
      }
      .choice:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
      .fate {
        border-color: var(--bb-navy);
        animation: bb-pop-in 420ms var(--bb-ease) both;
      }
      .fate p {
        margin: 0 0 0.85rem;
        font-family: var(--bb-font-display);
        font-size: 1.45rem;
        color: var(--bb-navy);
      }
      .trail {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
      }
      .trail span {
        font-size: 0.75rem;
        letter-spacing: 0.04em;
        padding: 0.3rem 0.55rem;
        border: 1px solid var(--bb-line);
        border-radius: 8px;
        color: var(--bb-muted);
        background: var(--bb-bg-deep);
      }
      @media (max-width: 640px) {
        .choices {
          grid-template-columns: 1fr;
        }
        .toy-actions .bb-btn {
          width: 100%;
        }
      }
    `,
  ],
})
export class DecisionDoomToy {
  private readonly pool: Dilemma[] = [
    {
      left: 'Reply to that email',
      right: 'Pretend you never saw it',
      leftFate: 'You reply. They reply. Infinite thread unlocked.',
      rightFate: 'Silence becomes your brand. Powerful. Suspicious.',
    },
    {
      left: 'Cook a real meal',
      right: 'Cereal diplomacy',
      leftFate: 'Dishes appear. Character development unlocked.',
      rightFate: 'Crunch diplomacy succeeds. Nutrition files a complaint.',
    },
    {
      left: 'Go outside',
      right: 'Become one with the couch',
      leftFate: 'Sunlight hits. Main character music plays briefly.',
      rightFate: 'Couch accepts you as a permanent resident.',
    },
    {
      left: 'Start a side project',
      right: 'Reorganize desktop icons',
      leftFate: 'Twelve new folders, zero shipped features.',
      rightFate: 'Icons aligned. Soul temporarily soothed.',
    },
  ];

  round = 1;
  dilemma = this.pool[0];
  revealing = false;
  fate = '';
  history: string[] = [];

  constructor() {
    this.shuffle();
  }

  choose(side: 'left' | 'right'): void {
    this.revealing = true;
    this.fate = side === 'left' ? this.dilemma.leftFate : this.dilemma.rightFate;
    const label = side === 'left' ? this.dilemma.left : this.dilemma.right;
    this.history = [label, ...this.history].slice(0, 6);
  }

  next(): void {
    this.round += 1;
    this.revealing = false;
    this.shuffle();
  }

  private shuffle(): void {
    this.dilemma = this.pool[Math.floor(Math.random() * this.pool.length)];
  }
}
