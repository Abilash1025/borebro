import { Component, OnDestroy, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'odd-one';

interface Tile {
  id: number;
  glyph: string;
  bg: string;
  fg: string;
  odd: boolean;
}

const GLYPH_SETS = [
  { normal: '■', odd: '●' },
  { normal: '▲', odd: '△' },
  { normal: '○', odd: '◌' },
  { normal: '✦', odd: '✧' },
  { normal: '▣', odd: '▢' },
  { normal: '◐', odd: '◑' },
  { normal: '◆', odd: '◇' },
  { normal: '★', odd: '☆' },
  { normal: 'O', odd: 'Q' },
  { normal: 'E', odd: 'F' },
  { normal: '8', odd: 'B' },
  { normal: 'M', odd: 'W' },
];

@Component({
  selector: 'app-odd-one-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid stats">
        <div class="toy-stat"><span>Score</span><strong>{{ score }}</strong></div>
        <div class="toy-stat"><span>Streak</span><strong>{{ streak }}</strong></div>
        <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
        <div class="toy-stat"><span>Timer</span><strong>{{ timeLeft }}s</strong></div>
      </div>

      <div class="stage">
        <div class="grid" [style.grid-template-columns]="'repeat(' + cols + ', minmax(0, 1fr))'" role="group" aria-label="Find the odd tile">
          @for (tile of tiles; track tile.id) {
            <button
              type="button"
              class="tile"
              [style.background]="tile.bg"
              [style.color]="tile.fg"
              [class.shade]="!tile.glyph"
              (click)="pick(tile)"
              [attr.aria-label]="tile.glyph ? 'Glyph ' + tile.glyph : 'Color tile'"
            >
              {{ tile.glyph }}
            </button>
          }
        </div>

        @if (ended) {
          <app-game-overlay
            eyebrow="40s vision sprint"
            [title]="score + ' pts'"
            [detail]="'Reached level ' + level + ' (' + cols + '×' + cols + ' grid).'"
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="startRun()">Play again</button>
          </app-game-overlay>
        }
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
        position: relative;
        padding: 0.55rem;
        border-radius: 20px;
        background: var(--bb-bg-deep);
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow-soft);
      }
      .grid {
        display: grid;
        gap: 0.45rem;
      }
      .tile {
        aspect-ratio: 1;
        border: 0;
        border-radius: 12px;
        background: var(--bb-white);
        color: var(--bb-navy);
        font-size: clamp(1.2rem, 4.5vw, 1.85rem);
        font-weight: 700;
        cursor: pointer;
        transition: transform 120ms var(--bb-ease);
        touch-action: manipulation;
        box-shadow: inset 0 0 0 1px var(--bb-line);
      }
      .tile.shade {
        box-shadow: inset 0 0 0 1px rgba(11, 31, 58, 0.14);
      }
      .tile:hover {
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
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  score = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  streak = 0;
  level = 1;
  timeLeft = 40;
  running = false;
  ended = false;
  newRecord = false;
  message = 'Press start and tap the tile with a different shade or glyph.';
  tiles: Tile[] = [];
  cols = 3;
  private nextId = 1;
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    this.nextRound();
  }

  startRun(): void {
    this.score = 0;
    this.streak = 0;
    this.level = 1;
    this.timeLeft = 40;
    this.running = true;
    this.ended = false;
    this.newRecord = false;
    this.message = 'Go — trust your eyes.';
    this.clearTimer();
    this.timer = setInterval(() => {
      this.timeLeft -= 1;
      if (this.timeLeft <= 0) {
        this.running = false;
        this.ended = true;
        this.clearTimer();
        this.newRecord = this.progress.reportScore(TOY_ID, this.score, 'high');
        if (this.newRecord) this.best = this.score;
        this.message = `Run over. Score ${this.score}.`;
        this.sound.chime();
      }
    }, 1000);
    this.nextRound();
  }

  nextRound(): void {
    this.cols = this.level >= 10 ? 6 : this.level >= 6 ? 5 : this.level >= 3 ? 4 : 3;
    const count = this.cols * this.cols;
    const oddIndex = Math.floor(Math.random() * count);
    const useShade = this.level % 2 === 1;

    if (useShade) {
      const hue = Math.floor(Math.random() * 360);
      const sat = 46 + Math.floor(Math.random() * 28);
      const light = 46 + Math.floor(Math.random() * 14);
      const delta = Math.max(4, 22 - this.level * 1.4);
      const oddLight = light > 52 ? light - delta : light + delta;
      const normalBg = `hsl(${hue} ${sat}% ${light}%)`;
      const oddBg = `hsl(${hue} ${sat}% ${oddLight}%)`;
      this.tiles = Array.from({ length: count }, (_, index) => ({
        id: this.nextId++,
        glyph: '',
        bg: index === oddIndex ? oddBg : normalBg,
        fg: '#0b1f3a',
        odd: index === oddIndex,
      }));
      return;
    }

    const set = GLYPH_SETS[Math.floor(Math.random() * GLYPH_SETS.length)]!;
    this.tiles = Array.from({ length: count }, (_, index) => ({
      id: this.nextId++,
      glyph: index === oddIndex ? set.odd : set.normal,
      bg: '#ffffff',
      fg: '#0b1f3a',
      odd: index === oddIndex,
    }));
  }

  pick(tile: Tile): void {
    if (!this.running) {
      this.startRun();
      return;
    }
    if (tile.odd) {
      this.streak += 1;
      this.score += 10 + this.streak * 2;
      this.level = 1 + Math.floor(this.score / 45);
      this.sound.good();
      this.message = this.streak > 4 ? 'Eagle eyes.' : 'Spot on.';
      this.nextRound();
    } else {
      this.streak = 0;
      this.score = Math.max(0, this.score - 5);
      this.sound.bad();
      this.message = 'Not that one (-5).';
    }
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  private clearTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }
}
