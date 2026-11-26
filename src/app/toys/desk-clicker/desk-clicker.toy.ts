import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';

const TOY_ID = 'desk-clicker';
const SAVE_KEY = 'bb-desk-clicker';

interface SaveState {
  crumbs: number;
  clickPower: number;
  helpers: number;
  espressos: number;
  printers: number;
  best: number;
}

interface Floater {
  id: number;
  text: string;
  x: number;
  y: number;
}

@Component({
  selector: 'app-desk-clicker-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid">
        <div class="toy-stat"><span>Crumbs</span><strong>{{ crumbsLabel }}</strong></div>
        <div class="toy-stat"><span>Per sec</span><strong>+{{ perSec }}</strong></div>
        <div class="toy-stat"><span>Best</span><strong>{{ bestLabel }}</strong></div>
      </div>

      <button type="button" class="desk" (pointerdown)="tap($event)" aria-label="Tap desk for crumbs">
        <span class="desk__label">Tap the desk</span>
        <b>+{{ clickPower }}</b>
        <em>crumb{{ clickPower === 1 ? '' : 's' }} per tap</em>
        @for (f of floaters; track f.id) {
          <span class="floater" [style.left.%]="f.x" [style.top.%]="f.y">{{ f.text }}</span>
        }
      </button>

      <div class="upgrades">
        <button type="button" class="upg" [disabled]="crumbs < clickCost" (click)="buyClick()">
          <span><strong>Stronger tap</strong><small>+1 per tap (lvl {{ clickPower }})</small></span>
          <b class="bb-mono">{{ clickCost }}</b>
        </button>
        <button type="button" class="upg" [disabled]="crumbs < helperCost" (click)="buyHelper()">
          <span><strong>Desk duck</strong><small>+1 / sec ({{ helpers }} owned)</small></span>
          <b class="bb-mono">{{ helperCost }}</b>
        </button>
        <button type="button" class="upg" [disabled]="crumbs < espressoCost" (click)="buyEspresso()">
          <span><strong>Espresso sip</strong><small>+5 / sec ({{ espressos }} owned)</small></span>
          <b class="bb-mono">{{ espressoCost }}</b>
        </button>
        <button type="button" class="upg" [disabled]="crumbs < printerCost" (click)="buyPrinter()">
          <span><strong>Snack printer</strong><small>+18 / sec ({{ printers }} owned)</small></span>
          <b class="bb-mono">{{ printerCost }}</b>
        </button>
      </div>

      <div class="toy-actions" style="justify-content: space-between; align-items: center;">
        <p class="toy-hint">Helpers keep earning while open. Progress saves locally.</p>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="resetRun()">Reset</button>
      </div>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 480px;
        margin-inline: auto;
      }
      .desk {
        position: relative;
        overflow: hidden;
        min-height: 184px;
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
      .floater {
        position: absolute;
        font-weight: 700;
        color: var(--bb-navy);
        pointer-events: none;
        animation: float-up 520ms ease-out forwards;
      }
      @keyframes float-up {
        from { transform: translate(-50%, 0); opacity: 1; }
        to { transform: translate(-50%, -28px); opacity: 0; }
      }
      .upgrades {
        display: grid;
        gap: 0.45rem;
      }
      .upg {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.7rem 0.9rem;
        border-radius: 14px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        color: var(--bb-navy);
        text-align: left;
        cursor: pointer;
        transition: background 140ms var(--bb-ease), border-color 140ms var(--bb-ease);
      }
      .upg:hover:not(:disabled) {
        background: var(--bb-soft);
        border-color: var(--bb-line-strong);
      }
      .upg:disabled {
        opacity: 0.48;
        cursor: not-allowed;
      }
      .upg span {
        display: grid;
        gap: 0.1rem;
      }
      .upg strong {
        font-size: 0.92rem;
      }
      .upg small {
        font-size: 0.76rem;
        color: var(--bb-muted);
      }
      .upg b {
        padding: 0.25rem 0.6rem;
        border-radius: 999px;
        background: var(--bb-bg-deep);
        font-size: 0.82rem;
      }
    `,
  ],
})
export class DeskClickerToy implements OnInit, OnDestroy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);

  crumbs = 0;
  clickPower = 1;
  helpers = 0;
  espressos = 0;
  printers = 0;
  best = this.progress.getBest(TOY_ID) ?? 0;
  floaters: Floater[] = [];
  private nextFloaterId = 1;
  private tick?: ReturnType<typeof setInterval>;

  get perSec(): number {
    return this.helpers + this.espressos * 5 + this.printers * 18;
  }

  get crumbsLabel(): string {
    return Math.floor(this.crumbs).toLocaleString();
  }

  get bestLabel(): string {
    return Math.floor(this.best).toLocaleString();
  }

  get clickCost(): number {
    return Math.round(15 * Math.pow(1.4, this.clickPower - 1));
  }

  get helperCost(): number {
    return Math.round(30 * Math.pow(1.25, this.helpers));
  }

  get espressoCost(): number {
    return Math.round(180 * Math.pow(1.3, this.espressos));
  }

  get printerCost(): number {
    return Math.round(850 * Math.pow(1.32, this.printers));
  }

  ngOnInit(): void {
    this.load();
    this.tick = setInterval(() => {
      if (this.perSec > 0) {
        this.crumbs += this.perSec;
        this.persist();
      }
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.tick) clearInterval(this.tick);
    this.persist();
  }

  tap(event: PointerEvent): void {
    this.crumbs += this.clickPower;
    this.sound.pop(420 + (this.clickPower % 6) * 35);
    const el = event.currentTarget as HTMLElement | null;
    if (el) {
      const rect = el.getBoundingClientRect();
      const x = rect.width ? ((event.clientX - rect.left) / rect.width) * 100 : 50;
      const y = rect.height ? ((event.clientY - rect.top) / rect.height) * 100 : 50;
      this.floaters = [...this.floaters, { id: this.nextFloaterId++, text: `+${this.clickPower}`, x, y }].slice(-8);
    }
    this.persist();
  }

  buyClick(): void {
    if (this.crumbs < this.clickCost) return;
    this.crumbs -= this.clickCost;
    this.clickPower += 1;
    this.sound.good();
    this.persist();
  }

  buyHelper(): void {
    if (this.crumbs < this.helperCost) return;
    this.crumbs -= this.helperCost;
    this.helpers += 1;
    this.sound.good();
    this.persist();
  }

  buyEspresso(): void {
    if (this.crumbs < this.espressoCost) return;
    this.crumbs -= this.espressoCost;
    this.espressos += 1;
    this.sound.good();
    this.persist();
  }

  buyPrinter(): void {
    if (this.crumbs < this.printerCost) return;
    this.crumbs -= this.printerCost;
    this.printers += 1;
    this.sound.good();
    this.persist();
  }

  resetRun(): void {
    this.crumbs = 0;
    this.clickPower = 1;
    this.helpers = 0;
    this.espressos = 0;
    this.printers = 0;
    this.floaters = [];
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
      espressos: this.espressos,
      printers: this.printers,
      best: this.best,
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('[BoreBro] Could not persist Desk Clicker progress.', error);
    }
  }

  private load(): void {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const state = JSON.parse(raw) as Partial<SaveState>;
      this.crumbs = state.crumbs ?? 0;
      this.clickPower = state.clickPower ?? 1;
      this.helpers = state.helpers ?? 0;
      this.espressos = state.espressos ?? 0;
      this.printers = state.printers ?? 0;
      this.best = Math.max(this.best, state.best ?? 0);
    } catch (error) {
      console.warn('[BoreBro] Could not load Desk Clicker progress.', error);
    }
  }
}
