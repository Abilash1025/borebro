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
    <div class="shell">
      <div class="hud">
        <div><span>Score</span><strong>{{ score }}</strong></div>
        <div><span>Streak</span><strong>{{ streak }}</strong></div>
        <div><span>Level</span><strong>{{ level }}</strong></div>
        <div><span>Timer</span><strong>{{ timeLeft }}s</strong></div>
      </div>
      <p class="msg">{{ message }}</p>
      <div class="grid" [style.grid-template-columns]="'repeat(' + cols + ', minmax(0, 1fr))'">
        @for (tile of tiles; track tile.id) {
          <button type="button" class="tile" (click)="pick(tile)">{{ tile.glyph }}</button>
        }
      </div>
      <button type="button" class="bb-btn" (click)="startRun()">{{ running ? 'Restart run' : 'Start 40s run' }}</button>
    </div>
  `,
  styles: [
    `
      .shell {
        display: grid;
        gap: 0.85rem;
      }
      .hud {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.75rem;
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
      .msg {
        margin: 0;
        min-height: 1.4em;
        font-weight: 550;
        color: var(--bb-muted);
      }
      .grid {
        display: grid;
        gap: 0.65rem;
      }
      .tile {
        aspect-ratio: 1;
        border: 1px solid var(--bb-line);
        border-radius: 14px;
        background: var(--bb-panel);
        font-size: clamp(1.4rem, 4vw, 2rem);
        cursor: pointer;
        transition: background 140ms var(--bb-ease), transform 140ms var(--bb-ease);
      }
      .tile:hover {
        background: var(--bb-white);
        transform: translateY(-2px);
      }
      @media (max-width: 640px) {
        .hud {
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
    this.message = 'Go. Trust your pattern brain.';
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
    const set = this.sets[Math.floor(Math.random() * this.sets.length)];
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
