import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ProgressService } from '../../core/progress.service';
import { SoundService } from '../../core/sound.service';

const TOY_ID = 'desk-cafe';
const SAVE_KEY = 'bb-desk-cafe';

interface CafeSave {
  coins: number;
  lifetime: number;
  cups: number;
  beansLevel: number;
  stations: [number, number, number, number];
}

const STATIONS = [
  { name: 'Pour-Over Stand', desc: '+1 coin/sec', base: 25, rate: 1 },
  { name: 'Croissant Oven', desc: '+6 coins/sec', base: 140, rate: 6 },
  { name: 'Matcha Whisk Bar', desc: '+24 coins/sec', base: 620, rate: 24 },
  { name: 'Auto-Barista Bot', desc: '+90 coins/sec', base: 2400, rate: 90 },
] as const;

@Component({
  selector: 'app-desk-cafe-toy',
  standalone: true,
  template: `
    <div class="toy-shell game">
      <div class="toy-hud toy-hud--grid stats">
        <div class="toy-stat"><span>Coins</span><strong>{{ coinsLabel }}</strong></div>
        <div class="toy-stat"><span>Per sec</span><strong>+{{ perSec }}</strong></div>
        <div class="toy-stat"><span>Cups brewed</span><strong>{{ cups }}</strong></div>
        <div class="toy-stat"><span>Rank</span><strong>{{ rank }}</strong></div>
      </div>

      <button type="button" class="counter" [class.rush]="rushActive" (click)="brew()">
        <span class="counter__tag">{{ rushActive ? '★ RUSH ORDER · 3× PAYOUT!' : 'Desk Café Counter' }}</span>
        <b>☕ Brew Coffee</b>
        <em>+{{ tapGain }} coin{{ tapGain === 1 ? '' : 's' }} per brew</em>
      </button>

      <div class="menu">
        <button type="button" class="item" [disabled]="coins < beanCost" (click)="upgradeBeans()">
          <span><strong>Single-Origin Beans</strong><small>Tap power +1 (lvl {{ beansLevel }})</small></span>
          <b class="bb-mono">{{ beanCost }}</b>
        </button>
        @for (st of stationList; track st.name; let i = $index) {
          <button type="button" class="item" [disabled]="coins < stationCost(i)" (click)="buyStation(i)">
            <span><strong>{{ st.name }}</strong><small>{{ st.desc }} ({{ stations[i] }} owned)</small></span>
            <b class="bb-mono">{{ stationCost(i) }}</b>
          </button>
        }
      </div>

      <div class="toy-actions" style="justify-content: space-between; align-items: center;">
        <p class="toy-hint">Rush orders pop randomly for 8s. Saves locally.</p>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="resetCafe()">Close & reset</button>
      </div>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 480px;
        margin-inline: auto;
      }
      .stats {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
      .counter {
        min-height: 170px;
        border-radius: 22px;
        border: 1px solid var(--bb-line);
        background:
          radial-gradient(circle at 25% 20%, rgba(180, 83, 9, 0.1), transparent 45%),
          var(--bb-white);
        color: var(--bb-navy);
        display: grid;
        place-content: center;
        gap: 0.3rem;
        cursor: pointer;
        box-shadow: var(--bb-shadow-soft);
        transition: transform 110ms var(--bb-ease), border-color 160ms var(--bb-ease);
        touch-action: manipulation;
      }
      .counter.rush {
        border-color: #d97706;
        background:
          radial-gradient(circle at 50% 20%, rgba(245, 158, 11, 0.22), transparent 60%),
          #fffbeb;
      }
      .counter:active {
        transform: scale(0.985);
      }
      .counter__tag {
        font-size: 0.72rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        font-weight: 750;
        color: var(--bb-muted);
      }
      .counter.rush .counter__tag {
        color: #b45309;
      }
      .counter b {
        font-family: var(--bb-font-display);
        font-size: clamp(1.85rem, 6vw, 2.3rem);
      }
      .counter em {
        font-style: normal;
        font-size: 0.88rem;
        color: var(--bb-muted);
      }
      .menu {
        display: grid;
        gap: 0.45rem;
      }
      .item {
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
      }
      .item:hover:not(:disabled) {
        background: var(--bb-soft);
      }
      .item:disabled {
        opacity: 0.48;
        cursor: not-allowed;
      }
      .item span {
        display: grid;
        gap: 0.1rem;
      }
      .item small {
        color: var(--bb-muted);
        font-size: 0.76rem;
      }
      .item b {
        padding: 0.25rem 0.6rem;
        border-radius: 999px;
        background: var(--bb-bg-deep);
        font-size: 0.82rem;
      }
      @media (max-width: 640px) {
        .stats {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    `,
  ],
})
export class DeskCafeToy implements OnInit, OnDestroy {
  private readonly progress = inject(ProgressService);
  private readonly sound = inject(SoundService);
  readonly stationList = STATIONS;

  coins = 0;
  lifetime = 0;
  cups = 0;
  beansLevel = 1;
  stations: [number, number, number, number] = [0, 0, 0, 0];
  rushActive = false;
  private tickTimer?: ReturnType<typeof setInterval>;
  private rushTimer?: ReturnType<typeof setTimeout>;

  get perSec(): number {
    return STATIONS.reduce((sum, st, idx) => sum + st.rate * (this.stations[idx] ?? 0), 0);
  }

  get tapGain(): number {
    return this.beansLevel * (this.rushActive ? 3 : 1);
  }

  get coinsLabel(): string {
    return Math.floor(this.coins).toLocaleString();
  }

  get beanCost(): number {
    return Math.round(18 * Math.pow(1.45, this.beansLevel - 1));
  }

  get rank(): string {
    if (this.lifetime >= 15000) return 'Grand Roaster';
    if (this.lifetime >= 3000) return 'Corner Favorite';
    if (this.lifetime >= 500) return 'Cozy Cart';
    return 'Thermos Stand';
  }

  ngOnInit(): void {
    this.load();
    this.tickTimer = setInterval(() => {
      if (this.perSec > 0) {
        this.coins += this.perSec;
        this.lifetime += this.perSec;
        this.persist();
      }
      if (!this.rushActive && Math.random() < 0.045) {
        this.rushActive = true;
        this.rushTimer = setTimeout(() => (this.rushActive = false), 8000);
      }
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.tickTimer) clearInterval(this.tickTimer);
    if (this.rushTimer) clearTimeout(this.rushTimer);
    this.persist();
  }

  brew(): void {
    const gain = this.tapGain;
    this.coins += gain;
    this.lifetime += gain;
    this.cups += 1;
    this.sound.pop(this.rushActive ? 680 : 500);
    this.persist();
  }

  stationCost(idx: number): number {
    const base = STATIONS[idx]!.base;
    const owned = this.stations[idx] ?? 0;
    return Math.round(base * Math.pow(1.24, owned));
  }

  upgradeBeans(): void {
    if (this.coins < this.beanCost) return;
    this.coins -= this.beanCost;
    this.beansLevel += 1;
    this.sound.good();
    this.persist();
  }

  buyStation(idx: number): void {
    const cost = this.stationCost(idx);
    if (this.coins < cost) return;
    this.coins -= cost;
    const next: [number, number, number, number] = [...this.stations] as [number, number, number, number];
    next[idx] += 1;
    this.stations = next;
    this.sound.good();
    this.persist();
  }

  resetCafe(): void {
    this.coins = 0;
    this.lifetime = 0;
    this.cups = 0;
    this.beansLevel = 1;
    this.stations = [0, 0, 0, 0];
    this.rushActive = false;
    this.persist();
  }

  private persist(): void {
    this.progress.reportScore(TOY_ID, Math.floor(this.lifetime), 'high');
    const state: CafeSave = {
      coins: this.coins,
      lifetime: this.lifetime,
      cups: this.cups,
      beansLevel: this.beansLevel,
      stations: this.stations,
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('[BoreBro] Could not persist Desk Cafe progress.', error);
    }
  }

  private load(): void {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw) as Partial<CafeSave>;
      this.coins = s.coins ?? 0;
      this.lifetime = s.lifetime ?? 0;
      this.cups = s.cups ?? 0;
      this.beansLevel = s.beansLevel ?? 1;
      if (Array.isArray(s.stations) && s.stations.length === 4) {
        this.stations = s.stations as [number, number, number, number];
      }
    } catch (error) {
      console.warn('[BoreBro] Could not load Desk Cafe progress.', error);
    }
  }
}
