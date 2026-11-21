import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';

const TOY_ID = 'desk-clicker';
const SAVE_KEY = 'bb-desk-clicker';

interface SaveState {
  crumbs: number;
  clickPower: number;
  helpers: number;
  best: number;
}

@Component({
  selector: 'app-desk-clicker-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid">
        <div class="toy-stat"><span>Crumbs</span><strong>{{ crumbsLabel }}</strong></div>
        <div class="toy-stat"><span>Per sec</span><strong>{{ helpers }}</strong></div>
        <div class="toy-stat"><span>Best</span><strong>{{ bestLabel }}</strong></div>
      </div>

      <button type="button" class="desk" (click)="tap()" aria-label="Tap desk for crumbs">
        <span class="desk__label">Tap the desk</span>
        <b>+{{ clickPower }}</b>
        <em>crumb{{ clickPower === 1 ? '' : 's' }} per tap</em>
      </button>

      <div class="toy-actions shop">
        <button type="button" class="bb-btn" [disabled]="crumbs < clickCost" (click)="buyClick()">
          Stronger tap · {{ clickCost }}
        </button>
        <button type="button" class="bb-btn bb-btn--ghost" [disabled]="crumbs < helperCost" (click)="buyHelper()">
          Hire helper · {{ helperCost }}
        </button>
      </div>
      <p class="toy-hint">Helpers keep earning while this tab is open.</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 440px;
        margin-inline: auto;
      }
      .desk {
        min-height: 188px;
        border-radius: 22px;
        border: 1px solid var(--bb-line);
        background:
          radial-gradient(circle at 28% 24%, rgba(11, 31, 58, 0.08), transparent 42%),
          linear-gradient(165deg, var(--bb-white), var(--bb-panel) 55%, var(--bb-bg-deep));
        color: var(--bb-navy);
        cursor: pointer;
        display: grid;
        place-content: center;
        gap: 0.2rem;
        transition: transform 120ms var(--bb-ease), box-shadow 160ms var(--bb-ease);
        touch-action: manipulation;
        box-shadow: var(--bb-shadow-soft);
      }
      .desk:hover {
        box-shadow: var(--bb-shadow);
      }
      .desk:active {
        transform: scale(0.985);
      }
      .desk:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
      .desk__label {
        font-size: 0.72rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        font-weight: 700;
        color: var(--bb-muted);
      }
      .desk b {
        font-family: var(--bb-font-display);
        font-size: clamp(2.2rem, 8vw, 2.8rem);
        font-weight: 600;
        line-height: 1;
      }
      .desk em {
        font-style: normal;
        font-size: 0.88rem;
        color: var(--bb-muted);
        font-weight: 550;
      }
      .shop {
        justify-content: stretch;
      }
      .shop .bb-btn {
        flex: 1 1 160px;
      }
    `,
  ],
})
export class DeskClickerToy implements OnInit, OnDestroy {
  private readonly progress = inject(ProgressService);
  crumbs = 0;
  clickPower = 1;
  helpers = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  private tick?: ReturnType<typeof setInterval>;

  get crumbsLabel(): string {
    return Math.floor(this.crumbs).toLocaleString();
  }

  get bestLabel(): string {
    return Math.floor(this.best).toLocaleString();
  }

  get clickCost(): number {
    return 15 * this.clickPower;
  }

  get helperCost(): number {
    return 40 + this.helpers * 35;
  }

  ngOnInit(): void {
    this.load();
    this.tick = setInterval(() => {
      if (this.helpers > 0) {
        this.crumbs += this.helpers;
        this.persist();
      }
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.tick) clearInterval(this.tick);
    this.persist();
  }

  tap(): void {
    this.crumbs += this.clickPower;
    this.persist();
  }

  buyClick(): void {
    if (this.crumbs < this.clickCost) return;
    this.crumbs -= this.clickCost;
    this.clickPower += 1;
    this.persist();
  }

  buyHelper(): void {
    if (this.crumbs < this.helperCost) return;
    this.crumbs -= this.helperCost;
    this.helpers += 1;
    this.persist();
  }

  private persist(): void {
    if (this.crumbs > this.best) {
      this.best = Math.floor(this.crumbs);
      this.progress.reportScore(TOY_ID, this.best, 'high');
    }
    const state: SaveState = {
      crumbs: this.crumbs,
      clickPower: this.clickPower,
      helpers: this.helpers,
      best: this.best,
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {
      /* ignore quota */
    }
  }

  private load(): void {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const state = JSON.parse(raw) as SaveState;
      this.crumbs = state.crumbs ?? 0;
      this.clickPower = state.clickPower ?? 1;
      this.helpers = state.helpers ?? 0;
      this.best = Math.max(this.best, state.best ?? 0);
    } catch {
      /* ignore */
    }
  }
}
