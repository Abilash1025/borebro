import { Component, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';
import { GameOverlayComponent } from '../../shared/game-overlay/game-overlay.component';

const TOY_ID = 'pipe-link';
const N = 5;

// Bitmask openings: 1=N, 2=E, 4=S, 8=W
export type PipeKind = 'straight' | 'corner' | 'tee' | 'cross';

export interface PipeTile {
  kind: PipeKind;
  rot: number; // 0, 1, 2, 3 (90 deg clockwise steps)
  wet: boolean;
}

const BASE_MASK: Record<PipeKind, number> = {
  straight: 1 | 4, // N-S
  corner: 1 | 2, // N-E
  tee: 1 | 2 | 4, // N-E-S
  cross: 1 | 2 | 4 | 8,
};

export function pipeMask(kind: PipeKind, rot: number): number {
  let m = BASE_MASK[kind];
  const steps = ((rot % 4) + 4) % 4;
  for (let i = 0; i < steps; i++) {
    let next = 0;
    if (m & 1) next |= 2;
    if (m & 2) next |= 4;
    if (m & 4) next |= 8;
    if (m & 8) next |= 1;
    m = next;
  }
  return m;
}

function maskForConnections(n: boolean, e: boolean, s: boolean, w: boolean): { kind: PipeKind; rot: number } {
  const target = (n ? 1 : 0) | (e ? 2 : 0) | (s ? 4 : 0) | (w ? 8 : 0);
  const kinds: PipeKind[] = ['straight', 'corner', 'tee', 'cross'];
  for (const kind of kinds) {
    for (let rot = 0; rot < 4; rot++) {
      if (pipeMask(kind, rot) === target) return { kind, rot };
    }
  }
  if (target === 1 || target === 4) return { kind: 'straight', rot: 0 };
  if (target === 2 || target === 8) return { kind: 'straight', rot: 1 };
  return { kind: 'corner', rot: 0 };
}

@Component({
  selector: 'app-pipe-link-toy',
  standalone: true,
  imports: [GameOverlayComponent],
  template: `
    <div class="toy-shell game">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat"><span>Moves</span><strong>{{ moves }}</strong></div>
          <div class="toy-stat"><span>Wins</span><strong>{{ wins }}</strong></div>
          <div class="toy-stat"><span>Best</span><strong>{{ best }}</strong></div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="newPuzzle()">New network</button>
        </div>
      </div>

      <div class="board-wrap">
        <div class="board" role="grid" aria-label="5 by 5 Pipe Link board">
          @for (tile of grid; track $index; let i = $index) {
            <button
              type="button"
              class="pipe"
              role="gridcell"
              [class.wet]="tile.wet"
              [class.source]="i === 0"
              [class.drain]="i === 24"
              [disabled]="won"
              (click)="rotate(i)"
              [attr.aria-label]="i === 0 ? 'Source pipe' : i === 24 ? 'Drain pipe' : 'Rotate pipe'"
            >
              <svg viewBox="0 0 64 64" [style.transform]="'rotate(' + tile.rot * 90 + 'deg)'" aria-hidden="true">
                @switch (tile.kind) {
                  @case ('straight') {
                    <path d="M32 0v64" />
                  }
                  @case ('corner') {
                    <path d="M32 0v32h32" />
                  }
                  @case ('tee') {
                    <path d="M32 0v64M32 32h32" />
                  }
                  @case ('cross') {
                    <path d="M32 0v64M0 32h64" />
                  }
                }
              </svg>
              @if (i === 0) {
                <span class="badge">IN</span>
              } @else if (i === 24) {
                <span class="badge">OUT</span>
              }
            </button>
          }
        </div>

        @if (won) {
          <app-game-overlay
            eyebrow="Flow connected"
            [title]="moves + ' rotations'"
            detail="Water reached the bottom-right drain."
            [record]="newRecord"
          >
            <button type="button" class="bb-btn" (click)="newPuzzle()">Next network</button>
          </app-game-overlay>
        }
      </div>
      <p class="toy-hint">Tap pipes to rotate 90°. Connect IN (top-left) to OUT (bottom-right).</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 400px;
        margin-inline: auto;
      }
      .scores {
        display: flex;
        gap: 1.1rem;
      }
      .board-wrap {
        position: relative;
        border-radius: 22px;
      }
      .board {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 6px;
        padding: 0.65rem;
        border-radius: 22px;
        background: var(--bb-bg-deep);
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow-soft);
      }
      .pipe {
        position: relative;
        aspect-ratio: 1;
        padding: 0;
        border: 0;
        border-radius: 12px;
        background: var(--bb-white);
        color: #94a3b8;
        cursor: pointer;
        box-shadow: inset 0 0 0 1px var(--bb-line);
        transition: background 140ms var(--bb-ease), color 140ms var(--bb-ease);
        overflow: hidden;
      }
      .pipe:hover:not(:disabled) {
        background: var(--bb-navy-soft);
      }
      .pipe.wet {
        color: #2563eb;
        background: #eff6ff;
      }
      .pipe.source {
        box-shadow: inset 0 0 0 2px #2563eb;
      }
      .pipe.drain.wet {
        box-shadow: inset 0 0 0 2px #15803d;
        color: #15803d;
        background: #ecfdf5;
      }
      .pipe svg {
        width: 100%;
        height: 100%;
        display: block;
        transition: transform 160ms var(--bb-ease);
      }
      .pipe path {
        fill: none;
        stroke: currentColor;
        stroke-width: 14;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .badge {
        position: absolute;
        bottom: 3px;
        right: 4px;
        font-size: 0.56rem;
        font-weight: 800;
        color: var(--bb-navy);
        background: rgba(255, 255, 255, 0.9);
        padding: 1px 4px;
        border-radius: 4px;
      }
    `,
  ],
})
export class PipeLinkToy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  grid: PipeTile[] = [];
  moves = 0;
  wins = 0;
  won = false;
  newRecord = false;
  best = this.progress.getBest(TOY_ID) ?? 0;

  constructor() {
    this.newPuzzle();
  }

  rotate(idx: number): void {
    if (this.won) return;
    const tile = this.grid[idx]!;
    this.grid[idx] = { ...tile, rot: tile.rot + 1 };
    this.moves += 1;
    this.sound.click();
    this.evaluateFlow();
  }

  newPuzzle(): void {
    // Carve a guaranteed random monotonic/winding path from (0,0) to (4,4)
    const path: Array<[number, number]> = [[0, 0]];
    let r = 0;
    let c = 0;
    while (r < N - 1 || c < N - 1) {
      const canDown = r < N - 1;
      const canRight = c < N - 1;
      if (canDown && canRight) {
        if (Math.random() < 0.5) r += 1;
        else c += 1;
      } else if (canDown) r += 1;
      else c += 1;
      path.push([r, c]);
    }

    const conn = Array.from({ length: N * N }, () => ({ n: false, e: false, s: false, w: false }));
    // Source enters from West (w: true), Drain exits East (e: true)
    conn[0]!.w = true;
    conn[N * N - 1]!.e = true;
    for (let i = 0; i < path.length - 1; i++) {
      const [r1, c1] = path[i]!;
      const [r2, c2] = path[i + 1]!;
      const a = r1 * N + c1;
      const b = r2 * N + c2;
      if (r2 === r1 + 1) {
        conn[a]!.s = true;
        conn[b]!.n = true;
      } else if (c2 === c1 + 1) {
        conn[a]!.e = true;
        conn[b]!.w = true;
      }
    }

    const fillerKinds: PipeKind[] = ['straight', 'corner', 'tee'];
    this.grid = conn.map((cn, idx) => {
      const onPath = path.some(([pr, pc]) => pr * N + pc === idx);
      const spec = onPath
        ? maskForConnections(cn.n, cn.e, cn.s, cn.w)
        : { kind: fillerKinds[Math.floor(Math.random() * fillerKinds.length)]!, rot: Math.floor(Math.random() * 4) };
      // Scramble path tiles randomly (at least 1 turn off if straight/corner on most tiles)
      const scramble = onPath ? 1 + Math.floor(Math.random() * 3) : spec.rot;
      return {
        kind: spec.kind,
        rot: spec.rot + scramble,
        wet: false,
      };
    });

    this.moves = 0;
    this.won = false;
    this.newRecord = false;
    this.evaluateFlow();
  }

  private evaluateFlow(): void {
    const wet = Array(N * N).fill(false) as boolean[];
    const q: number[] = [];
    // Source accepts flow from West (bit 8) or North (bit 1)
    if (pipeMask(this.grid[0]!.kind, this.grid[0]!.rot) & (8 | 1)) {
      wet[0] = true;
      q.push(0);
    }

    while (q.length) {
      const idx = q.shift()!;
      const r = Math.floor(idx / N);
      const c = idx % N;
      const m = pipeMask(this.grid[idx]!.kind, this.grid[idx]!.rot);
      const checks: Array<[boolean, number, number, number]> = [
        [r > 0 && Boolean(m & 1), (r - 1) * N + c, 4, 0],
        [c < N - 1 && Boolean(m & 2), r * N + (c + 1), 8, 0],
        [r < N - 1 && Boolean(m & 4), (r + 1) * N + c, 1, 0],
        [c > 0 && Boolean(m & 8), r * N + (c - 1), 2, 0],
      ];
      for (const [can, nextIdx, needMask] of checks) {
        if (!can || wet[nextIdx]) continue;
        const nm = pipeMask(this.grid[nextIdx]!.kind, this.grid[nextIdx]!.rot);
        if (nm & needMask) {
          wet[nextIdx] = true;
          q.push(nextIdx);
        }
      }
    }

    this.grid = this.grid.map((tile, i) => ({ ...tile, wet: wet[i]! }));
    const drainMask = pipeMask(this.grid[24]!.kind, this.grid[24]!.rot);
    if (wet[24] && Boolean(drainMask & (2 | 4))) {
      this.won = true;
      this.wins += 1;
      this.newRecord = this.progress.reportScore(TOY_ID, this.wins, 'high');
      if (this.newRecord) this.best = this.wins;
      this.sound.chime();
    }
  }
}
