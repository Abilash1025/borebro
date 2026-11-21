import { Component, OnDestroy } from '@angular/core';

interface Tile {
  id: number;
  glyph: string;
  odd: boolean;
}

@Component({
  selector: 'app-odd-one-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid stats">
        <div class="toy-stat"><span>Score</span><strong>{{ score }}</strong></div>
        <div class="toy-stat"><span>Streak</span><strong>{{ streak }}</strong></div>
        <div class="toy-stat"><span>Level</span><strong>{{ level }}</strong></div>
        <div class="toy-stat"><span>Timer</span><strong>{{ timeLeft }}s</strong></div>
      </div>

      <div class="stage">
        <div class="grid" [style.grid-template-columns]="'repeat(' + cols + ', minmax(0, 1fr))'" role="group" aria-label="Find the odd glyph">
          @for (tile of tiles; track tile.id) {
            <button type="button" class="tile" (click)="pick(tile)" [attr.aria-label]="'Glyph ' + tile.glyph">
              {{ tile.glyph }}
            </button>
          }
        </div>
      </div>

      <div class="toy-actions">
        <button type="button" class="bb-btn" (click)="startRun()">
          {{ running ? 'Restart 40s run' : 'Start 40s run' }}
        </button>
      </div>
      <p class="toy-hint" aria-live="polite">{{ message }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 460px;
        margin-inline: auto;
      }
      .stats {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
      .stage {
        padding: 0.55rem;
        border-radius: 20px;
        background: var(--bb-bg-deep);
      }
      .grid {
        display: grid;
        gap: 0.5rem;
      }
      .tile {
        aspect-ratio: 1;
        border: 0;
        border-radius: 14px;
        background: var(--bb-white);
        color: var(--bb-navy);
        font-size: clamp(1.4rem, 5vw, 2rem);
        cursor: pointer;
        transition: background 140ms var(--bb-ease), transform 140ms var(--bb-ease);
        touch-action: manipulation;
        box-shadow: inset 0 0 0 1px var(--bb-line);
      }
      .tile:hover {
        background: var(--bb-navy-soft);
        transform: translateY(-2px);
      }
      .tile:active {
        transform: scale(0.96);
      }
      @media (max-width: 640px) {
        .stats {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    `,
  ],
})
export class OddOneToy implements OnDestroy {
  score = 0;
  streak = 0;
  level = 1;
  timeLeft = 40;
  running = false;
  message = 'Find the glyph that does not belong.';
  tiles: Tile[] = [];
  cols = 3;
  private nextId = 1;
  private timer?: ReturnType<typeof setInterval>;
  private readonly sets = [
    { normal: '■', odd: '●' },
    { normal: '▲', odd: '△' },
    { normal: '○', odd: '◌' },
    { normal: '✦', odd: '✧' },
    { normal: '▣', odd: '▢' },
    { normal: '◐', odd: '◑' },
  ];

  constructor() {
    this.nextRound();
  }

  startRun(): void {
    this.score = 0;
    this.streak = 0;
    this.level = 1;
    this.timeLeft = 40;
    this.running = true;
    this.message = 'Go — trust your pattern brain.';
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.timeLeft -= 1;
      if (this.timeLeft <= 0) {
        this.running = false;
        this.message = `Run over. Score ${this.score}.`;
        if (this.timer) clearInterval(this.timer);
      }
    }, 1000);
    this.nextRound();
  }

  nextRound(): void {
    const set = this.sets[Math.floor(Math.random() * this.sets.length)]!;
    this.cols = this.level >= 4 ? 4 : 3;
    const count = this.cols * this.cols;
    const oddIndex = Math.floor(Math.random() * count);
    this.tiles = Array.from({ length: count }, (_, index) => ({
      id: this.nextId++,
      glyph: index === oddIndex ? set.odd : set.normal,
      odd: index === oddIndex,
    }));
  }

  pick(tile: Tile): void {
    if (!this.running) {
      this.message = 'Start a run first.';
      return;
    }
    if (tile.odd) {
      this.streak += 1;
      this.score += 10 + this.streak * 2;
      this.level = 1 + Math.floor(this.score / 50);
      this.message = this.streak > 3 ? 'Unfairly good eyes.' : 'Correct.';
      this.nextRound();
    } else {
      this.streak = 0;
      this.score = Math.max(0, this.score - 4);
      this.message = 'Not that one.';
    }
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
