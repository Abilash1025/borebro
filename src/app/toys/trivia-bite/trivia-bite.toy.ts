import { Component, HostListener, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { isTypingTarget } from '../../shared/swipe.directive';

const TOY_ID = 'trivia-bite';

interface Q {
  topic: string;
  q: string;
  choices: string[];
  answer: number;
  note: string;
}

const BANK: Q[] = [
  { topic: 'Time', q: 'How many minutes are in a full 24-hour day?', choices: ['1,440', '1,240', '2,400', '860'], answer: 0, note: '24 × 60 = 1,440 minutes.' },
  { topic: 'Color', q: 'Which secondary color do blue and yellow pigments produce?', choices: ['Purple', 'Green', 'Orange', 'Brown'], answer: 1, note: 'Substractive mixing of blue + yellow gives green.' },
  { topic: 'Space', q: 'Which planet is nicknamed the Red Planet?', choices: ['Venus', 'Mars', 'Jupiter', 'Mercury'], answer: 1, note: 'Iron oxide dust gives Mars its rust tint.' },
  { topic: 'Geometry', q: 'A hexagon has how many sides?', choices: ['5', '6', '7', '8'], answer: 1, note: 'Hexa = six in Greek.' },
  { topic: 'Tech', q: 'What does CPU stand for?', choices: ['Central Processing Unit', 'Computer Power Utility', 'Core Program Unit', 'Control Panel Utility'], answer: 0, note: 'The primary instruction processor.' },
  { topic: 'Nature', q: 'Which marine creature is a mammal?', choices: ['Shark', 'Penguin', 'Dolphin', 'Octopus'], answer: 2, note: 'Dolphins breathe air and nurse young.' },
  { topic: 'Math', q: 'What is 9 × 7?', choices: ['56', '63', '72', '81'], answer: 1, note: '9 × 7 = 63.' },
  { topic: 'Science', q: 'At what Celsius temperature does pure water freeze at sea level?', choices: ['0°C', '32°C', '100°C', '−10°C'], answer: 0, note: '0°C equals 32°F.' },
  { topic: 'Tech', q: 'How many bits make one byte?', choices: ['4', '8', '16', '32'], answer: 1, note: '8 bits = 1 byte.' },
  { topic: 'Geography', q: 'Which ocean is the largest on Earth?', choices: ['Atlantic', 'Indian', 'Pacific', 'Arctic'], answer: 2, note: 'Covers nearly a third of Earth.' },
  { topic: 'Science', q: 'Which gas makes up roughly 78% of Earth’s atmosphere?', choices: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Argon'], answer: 2, note: 'Nitrogen is ~78%, oxygen is ~21%.' },
  { topic: 'Tech', q: 'What does HTTP stand for?', choices: ['HyperText Transfer Protocol', 'High Transmission Text Path', 'Host Transfer Tool Process', 'Hyperlink Transport Terminal'], answer: 0, note: 'The foundation protocol of the web.' },
  { topic: 'Music', q: 'How many strings does a standard concert guitar have?', choices: ['4', '5', '6', '8'], answer: 2, note: 'Standard tuning is E-A-D-G-B-E.' },
  { topic: 'Space', q: 'Which is the closest star to Earth?', choices: ['Sirius', 'Alpha Centauri', 'The Sun', 'Polaris'], answer: 2, note: 'Our own Sun is ~8 light-minutes away.' },
  { topic: 'Animals', q: 'How many hearts does an octopus have?', choices: ['1', '2', '3', '4'], answer: 2, note: 'Two pump to gills, one to the body.' },
  { topic: 'History', q: 'In which city did the Titanic depart on its maiden voyage?', choices: ['Liverpool', 'Southampton', 'Belfast', 'London'], answer: 1, note: 'It sailed from Southampton in April 1912.' },
  { topic: 'Food', q: 'Which fruit is botanically considered a berry?', choices: ['Strawberry', 'Raspberry', 'Banana', 'Blackberry'], answer: 2, note: 'Bananas develop from a single ovary with seeds inside.' },
  { topic: 'Math', q: 'What is the only even prime number?', choices: ['0', '2', '4', '6'], answer: 1, note: '2 is divisible only by 1 and itself.' },
  { topic: 'Geography', q: 'Which country spans the most time zones (including territories)?', choices: ['Russia', 'United States', 'France', 'Canada'], answer: 2, note: 'France covers 12 time zones worldwide.' },
  { topic: 'Science', q: 'What chemical symbol stands for Gold?', choices: ['Gd', 'Ag', 'Au', 'Go'], answer: 2, note: 'From Latin "aurum".' },
  { topic: 'Tech', q: 'In CSS, what does "em" originally refer to?', choices: ['Screen height', 'Width of uppercase M', 'Pixel density', 'Font weight'], answer: 1, note: 'From traditional metal type printing.' },
  { topic: 'Nature', q: 'Which tree produces acorns?', choices: ['Maple', 'Birch', 'Oak', 'Cedar'], answer: 2, note: 'Oak trees produce acorns.' },
  { topic: 'Space', q: 'Which planet has the most prominent ring system?', choices: ['Uranus', 'Saturn', 'Neptune', 'Mars'], answer: 1, note: 'Saturn’s icy rings span 282,000 km.' },
  { topic: 'Games', q: 'How many squares are on a standard chessboard?', choices: ['48', '54', '64', '81'], answer: 2, note: '8 × 8 = 64 squares.' },
  { topic: 'Body', q: 'Which is the hardest natural substance in the human body?', choices: ['Femur bone', 'Tooth enamel', 'Kneecap', 'Fingernail'], answer: 1, note: 'Tooth enamel is ~96% mineral.' },
  { topic: 'Words', q: 'What is the dot above a lowercase "i" called?', choices: ['Glyph', 'Tittle', 'Caret', 'Serifs'], answer: 1, note: 'Derived from Latin "titulus".' },
  { topic: 'Science', q: 'Roughly how long does sunlight take to reach Earth?', choices: ['8 seconds', '8 minutes', '8 hours', '8 days'], answer: 1, note: 'About 8 minutes and 20 seconds.' },
  { topic: 'Tech', q: 'Which company first built the Python programming language creator’s project (Van Rossum)?', choices: ['CWI Amsterdam', 'Bell Labs', 'MIT AI Lab', 'Xerox PARC'], answer: 0, note: 'Created at CWI in the Netherlands.' },
  { topic: 'Geography', q: 'What is the capital city of Australia?', choices: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], answer: 2, note: 'Chosen in 1908 as a compromise between Sydney and Melbourne.' },
  { topic: 'Math', q: 'How many degrees are inside every flat triangle?', choices: ['90°', '180°', '270°', '360°'], answer: 1, note: 'Interior angles of a Euclidean triangle sum to 180°.' },
  { topic: 'Sports', q: 'In bowling, what is three strikes in a row called?', choices: ['Spare', 'Turkey', 'Hat trick', 'Eagle'], answer: 1, note: 'Originates from Thanksgiving prize turkeys in the 1800s.' },
  { topic: 'Music', q: 'Which clef is also known as the G clef?', choices: ['Bass', 'Alto', 'Treble', 'Tenor'], answer: 2, note: 'Its curl wraps around the G line.' },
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
          <p class="eyebrow">{{ current.topic }}</p>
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
          <p class="note" aria-live="polite">{{ current.note }}</p>
          <div class="toy-actions">
            <button type="button" class="bb-btn" (click)="next()">
              {{ index + 1 >= deck.length ? 'See score' : 'Next question (Enter)' }}
            </button>
          </div>
        } @else {
          <p class="toy-hint">Click an option or press A–D / 1–4.</p>
        }
      } @else {
        <div class="card toy-panel toy-panel--flat done">
          <p class="eyebrow">Round complete</p>
          <h3>{{ score }} / {{ deck.length }}</h3>
          <p class="toy-hint">{{ score >= 8 ? 'Sharp mind.' : score >= 5 ? 'Solid run.' : 'Warm-up round — shuffle a new 10!' }}</p>
        </div>
        <div class="toy-actions" style="justify-content: center">
          <button type="button" class="bb-btn" (click)="reshuffle()">Play fresh set</button>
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
        font-size: clamp(1.35rem, 3.2vw, 1.8rem);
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
      .note {
        margin: 0;
        padding: 0.65rem 0.9rem;
        border-radius: 12px;
        background: var(--bb-soft);
        color: var(--bb-ink);
        font-size: 0.88rem;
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
  private readonly sound = inject(SoundService);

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

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (this.finished) {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.reshuffle();
      }
      return;
    }
    if (this.revealed) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this.next();
      }
      return;
    }
    const map: Record<string, number> = { '1': 0, a: 0, A: 0, '2': 1, b: 1, B: 1, '3': 2, c: 2, C: 2, '4': 3, d: 3, D: 3 };
    const idx = map[event.key];
    if (idx !== undefined && idx < this.current.choices.length) {
      event.preventDefault();
      this.answer(idx);
    }
  }

  answer(i: number): void {
    if (this.revealed) return;
    this.picked = i;
    this.revealed = true;
    if (i === this.current.answer) {
      this.score += 1;
      this.sound.good();
    } else {
      this.sound.bad();
    }
  }

  next(): void {
    if (this.index + 1 >= this.deck.length) {
      this.finished = true;
      if (this.progress.reportScore(TOY_ID, this.score, 'high')) {
        this.best = this.score;
      }
      this.sound.chime();
      return;
    }
    this.index += 1;
    this.revealed = false;
    this.picked = null;
  }

  reshuffle(): void {
    const copy = [...BANK];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j]!, copy[i]!];
    }
    this.deck = copy.slice(0, 10);
    this.index = 0;
    this.score = 0;
    this.revealed = false;
    this.picked = null;
    this.finished = false;
  }
}
