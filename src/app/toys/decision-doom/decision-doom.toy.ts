import { Component, inject } from '@angular/core';
import { SoundService } from '../../core/sound.service';

interface Dilemma {
  left: string;
  right: string;
  leftFate: string;
  rightFate: string;
}

const POOL: Dilemma[] = [
  { left: 'Reply to that email', right: 'Pretend you never saw it', leftFate: 'You reply. They reply in 11 seconds. Infinite thread unlocked.', rightFate: 'Silence becomes your brand. Powerful. Mildly suspicious.' },
  { left: 'Cook a real meal', right: 'Cereal diplomacy', leftFate: 'Dishes pile up. Character development unlocked.', rightFate: 'Crunch diplomacy succeeds. Nutrition files a polite complaint.' },
  { left: 'Go for a walk', right: 'Become one with the chair', leftFate: 'Sunlight hits. Brief main-character soundtrack plays.', rightFate: 'The chair formally adopts you as upholstery.' },
  { left: 'Start a side project', right: 'Reorganize desktop icons', leftFate: 'Twelve new folders, zero shipped features.', rightFate: 'Icons aligned by vibe. Soul temporarily soothed.' },
  { left: 'Close 42 browser tabs', right: 'Open 3 more to feel alive', leftFate: 'Your laptop fan finally takes a deep breath.', rightFate: 'RAM enters meditative stillness. One tab plays mystery audio.' },
  { left: 'Join camera-on meeting', right: 'Blame unstable Wi-Fi', leftFate: 'Everyone compliments the plant behind you. You win.', rightFate: 'Peaceful audio-only existence. Nobody notices either way.' },
  { left: 'Drink water', right: 'Iced coffee number three', leftFate: 'Hydration achieved. Body checks calendar in shock.', rightFate: 'Heart rate joins Formula 1 qualifiers.' },
  { left: 'Fix that tiny bug now', right: 'Leave a polite TODO comment', leftFate: 'It takes 90 seconds. You feel like a wizard.', rightFate: 'Your future self shakes a tiny fist from December.' },
  { left: 'Stretch for 2 minutes', right: 'Read patch notes from 2019', leftFate: 'Your spine makes an ancient temple sound, then thanks you.', rightFate: 'Fascinating changelog trivia acquired. Zero posture gained.' },
  { left: 'Write a 2-line summary', right: 'Send a 14-slide deck', leftFate: 'Read in 8 seconds. Approved immediately.', rightFate: 'Meeting scheduled to discuss slide 11.' },
  { left: 'Clear your inbox to zero', right: 'Mark everything read boldly', leftFate: 'Heroic patience unlocked. Two newsletters return anyway.', rightFate: 'Fearless fresh start. Pure chaos energy.' },
  { left: 'Take a real lunch away from screen', right: 'Eat noodles over the keyboard', leftFate: 'Food tastes 40% better without Slack pings.', rightFate: 'Crumbs become permanent tactile keycap switches.' },
  { left: 'Test in production vibes', right: 'Write three careful unit tests', leftFate: 'Adrenaline spikes. Miraculously nothing burns.', rightFate: 'Quiet green checkmarks bring deep inner serenity.' },
  { left: 'Decline the unnecessary sync', right: 'Smile and stay muted', leftFate: 'Thirty minutes reclaimed. You stare lovingly at the clock.', rightFate: 'You nod at three screens and solve a crossword.' },
  { left: 'Clean your coffee mug', right: 'Call it seasoning', leftFate: 'Sparkling ceramic. Fresh chapter begins.', rightFate: 'The mug gains rich historical depth.' },
  { left: 'Sleep before midnight', right: 'One more short video', leftFate: 'Morning you weeps tears of gratitude.', rightFate: 'It is suddenly 2:14 AM and you know how bridges are built.' },
  { left: 'Mute notifications for an hour', right: 'Keep checking for vibes', leftFate: 'Deep work achieved in record time.', rightFate: 'Phantom buzz felt in pocket twice.' },
  { left: 'Ask the obvious question', right: 'Nods knowingly and Google later', leftFate: 'Three people privately thank you for asking.', rightFate: 'Fourteen tabs of acronym definitions await.' },
];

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
        animation: bb-pop-in 380ms var(--bb-ease) both;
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
  private readonly sound = inject(SoundService);
  private currentIdx = 0;

  round = 1;
  dilemma = POOL[0]!;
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
    this.sound.pop(480);
  }

  next(): void {
    this.round += 1;
    this.revealing = false;
    this.shuffle();
  }

  private shuffle(): void {
    let idx = Math.floor(Math.random() * POOL.length);
    if (idx === this.currentIdx && POOL.length > 1) {
      idx = (idx + 1 + Math.floor(Math.random() * (POOL.length - 1))) % POOL.length;
    }
    this.currentIdx = idx;
    this.dilemma = POOL[idx]!;
  }
}
