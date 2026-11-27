import { ChangeDetectorRef, Component, HostListener, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SoundService } from '../../core/sound.service';
import { isTypingTarget } from '../../shared/swipe.directive';

const STORAGE_KEY = 'bb-spin-wheel';
const COLORS = ['#0b1f3a', '#1d4ed8', '#0f766e', '#b45309', '#6d28d9', '#be123c', '#0e7490', '#1e3a8a'];

export function landingRotation(index: number, count: number, extraTurns: number): number {
  if (count < 1) return extraTurns * 360;
  const slice = 360 / count;
  const align = -((index + 0.5) * slice);
  const normalized = ((align % 360) + 360) % 360;
  return extraTurns * 360 + normalized;
}

function randomIndex(count: number): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0]! % count;
}

@Component({
  selector: 'app-spin-wheel-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="layout">
        <div class="stage">
          <div class="dial">
            <span class="pointer" aria-hidden="true"></span>
            <svg
              class="wheel"
              viewBox="0 0 200 200"
              [style.transform]="'rotate(' + rotation + 'deg)'"
              [class.spinning]="spinning"
              (transitionend)="onSpinEnd($event)"
              role="img"
              [attr.aria-label]="winner ? 'Landed on ' + winner : 'Spin wheel'"
            >
              @for (slice of slices; track slice.label + $index) {
                <path [attr.d]="slice.path" [attr.fill]="slice.color" />
                @if (slices.length <= 10) {
                  <text
                    [attr.x]="slice.lx"
                    [attr.y]="slice.ly"
                    [attr.transform]="'rotate(' + slice.tilt + ' ' + slice.lx + ' ' + slice.ly + ')'"
                    text-anchor="middle"
                    dominant-baseline="middle"
                  >
                    {{ slice.short }}
                  </text>
                }
              }
              <circle cx="100" cy="100" r="16" class="hub" />
            </svg>
          </div>
          <p class="result" aria-live="polite">{{ spinning ? 'Spinning…' : winner || 'Add options, then spin.' }}</p>
          <div class="toy-actions">
            <button type="button" class="bb-btn" [disabled]="spinning || options.length < 2" (click)="spin()">
              Spin
            </button>
            @if (history.length) {
              <button type="button" class="bb-btn bb-btn--ghost" [disabled]="spinning" (click)="history = []">
                Clear history
              </button>
            }
          </div>
        </div>

        <div class="editor">
          <div class="presets" role="group" aria-label="Option presets">
            <button type="button" class="bb-chip" [disabled]="spinning" (click)="applyPreset('yesno')">Yes / No</button>
            <button type="button" class="bb-chip" [disabled]="spinning" (click)="applyPreset('lunch')">Lunch</button>
            <button type="button" class="bb-chip" [disabled]="spinning" (click)="applyPreset('break')">Desk break</button>
          </div>
          <label class="toy-field">
            One option per line
            <textarea [(ngModel)]="raw" (ngModelChange)="save()" [disabled]="spinning" placeholder="Coffee&#10;Walk&#10;Stretch"></textarea>
          </label>
          <label class="toggle">
            <input type="checkbox" [(ngModel)]="removeWinner" [disabled]="spinning" />
            Remove the winner after it lands
          </label>
          <p class="toy-hint">{{ options.length }} option{{ options.length === 1 ? '' : 's' }}. Space spins when you are not typing.</p>
          @if (history.length) {
            <div class="history" aria-label="Recent winners">
              @for (item of history; track $index) {
                <span>{{ item }}</span>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .layout {
        display: grid;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
        gap: 1rem;
        align-items: start;
      }
      .stage {
        display: grid;
        justify-items: center;
        gap: 0.85rem;
        padding: 1rem 0.5rem 0.25rem;
      }
      .dial {
        position: relative;
        width: min(100%, 320px);
        aspect-ratio: 1;
      }
      .pointer {
        position: absolute;
        top: -2px;
        left: 50%;
        z-index: 2;
        transform: translateX(-50%);
        border-left: 11px solid transparent;
        border-right: 11px solid transparent;
        border-top: 20px solid var(--bb-navy);
        filter: drop-shadow(0 2px 0 rgba(255, 255, 255, 0.8));
      }
      .wheel {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        box-shadow: var(--bb-shadow-soft);
        transition: none;
      }
      .wheel.spinning {
        transition: transform 4.2s cubic-bezier(0.12, 0.72, 0.08, 1);
      }
      text {
        fill: #fff;
        font: 700 11px var(--bb-font-body, sans-serif);
        pointer-events: none;
      }
      .hub {
        fill: #fff;
        stroke: var(--bb-navy);
        stroke-width: 4;
      }
      .result {
        margin: 0;
        min-height: 1.6rem;
        font-size: 1.35rem;
        font-weight: 750;
        color: var(--bb-navy);
        text-align: center;
      }
      .editor {
        display: grid;
        gap: 0.65rem;
      }
      .presets {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
      }
      textarea {
        width: 100%;
        min-height: 180px;
        border: 1px solid var(--bb-line);
        border-radius: 18px;
        background: var(--bb-white);
        padding: 0.9rem 1rem;
        color: var(--bb-ink);
        box-shadow: var(--bb-shadow-soft);
        resize: vertical;
        box-sizing: border-box;
      }
      .toggle {
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--bb-ink);
      }
      .history {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem;
      }
      .history span {
        padding: 0.2rem 0.55rem;
        border-radius: 999px;
        background: var(--bb-navy-soft);
        color: var(--bb-navy);
        font-size: 0.78rem;
        font-weight: 650;
      }
      @media (max-width: 760px) {
        .layout {
          grid-template-columns: 1fr;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .wheel.spinning {
          transition: none;
        }
      }
    `,
  ],
})
export class SpinWheelToy implements OnDestroy {
  private readonly sound = inject(SoundService);
  private readonly cd = inject(ChangeDetectorRef);
  private pendingIndex: number | null = null;
  private endTimer?: ReturnType<typeof setTimeout>;
  private echo: string | null = null;
  private frozen: string[] | null = null;

  raw = 'Coffee\nWalk\nSnack\nStretch\nPlaylist\nInbox';
  rotation = 0;
  spinning = false;
  winner = '';
  removeWinner = false;
  history: string[] = [];

  constructor() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && saved.trim()) this.raw = saved;
    } catch {
      // Keep the starter list when storage is blocked.
    }
  }

  ngOnDestroy(): void {
    if (this.endTimer) clearTimeout(this.endTimer);
  }

  get options(): string[] {
    return this.raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 16);
  }

  get slices(): Array<{ label: string; short: string; color: string; path: string; lx: number; ly: number; tilt: number }> {
    const live = this.options.length ? this.options : ['Add', 'options'];
    const items = this.frozen?.length ? this.frozen : live;
    const n = items.length;
    return items.map((label, i) => {
      const mid = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2;
      return {
        label,
        short: label.length > 9 ? label.slice(0, 8) + '…' : label,
        color: COLORS[i % COLORS.length]!,
        path: this.slicePath(i, n),
        lx: Math.round(100 + Math.cos(mid) * 62),
        ly: Math.round(100 + Math.sin(mid) * 62),
        tilt: Math.round(((i + 0.5) / n) * 360),
      };
    });
  }

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (event.code !== 'Space' || event.repeat || isTypingTarget(event)) return;
    event.preventDefault();
    this.spin();
  }

  applyPreset(kind: 'yesno' | 'lunch' | 'break'): void {
    const presets: Record<typeof kind, string> = {
      yesno: 'Yes\nNo\nMaybe',
      lunch: 'Salad\nNoodles\nSandwich\nSoup',
      break: 'Walk\nWater\nStretch\nWindow',
    };
    this.echo = null;
    this.frozen = null;
    this.raw = presets[kind];
    this.winner = '';
    this.rotation = 0;
    this.save();
  }

  save(): void {
    if (this.echo !== null && this.raw === this.echo) {
      this.persist();
      return;
    }
    this.echo = null;
    this.frozen = null;
    this.winner = '';
    this.rotation = 0;
    this.persist();
  }

  private persist(): void {
    try {
      localStorage.setItem(STORAGE_KEY, this.raw);
    } catch {
      // Ignore quota or private-mode failures.
    }
  }

  spin(): void {
    const items = this.options;
    if (this.spinning || items.length < 2) return;
    const index = randomIndex(items.length);
    const currentTurns = Math.floor(this.rotation / 360);
    const target = landingRotation(index, items.length, currentTurns + 5);
    const next = target <= this.rotation ? target + 360 : target;
    this.echo = null;
    this.frozen = items.slice();
    this.pendingIndex = index;
    this.winner = '';
    this.spinning = true;
    this.sound.click();
    if (this.endTimer) clearTimeout(this.endTimer);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const start = (): void => {
      if (!this.spinning) return;
      this.rotation = next;
      this.endTimer = setTimeout(() => this.finishSpin(), reduced ? 40 : 4400);
      this.cd.markForCheck();
    };
    if (reduced) start();
    else setTimeout(start, 32);
  }

  onSpinEnd(event: TransitionEvent): void {
    if (event.propertyName !== 'transform') return;
    this.finishSpin();
  }

  private finishSpin(): void {
    if (!this.spinning || this.pendingIndex === null) return;
    const items = this.options;
    const label = items[this.pendingIndex] ?? items[0] ?? '';
    this.spinning = false;
    this.pendingIndex = null;
    if (this.endTimer) clearTimeout(this.endTimer);
    this.winner = label;
    this.history = [label, ...this.history].slice(0, 6);
    this.sound.chime();
    if (this.removeWinner && label) {
      const lines = this.raw.split(/\r?\n/);
      const at = lines.findIndex((line) => line.trim() === label);
      if (at >= 0) lines.splice(at, 1);
      this.echo = lines.join('\n');
      this.raw = this.echo;
      this.save();
    }
    this.cd.markForCheck();
  }

  private slicePath(index: number, count: number): string {
    const r = 96;
    const a0 = (index / count) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((index + 1) / count) * Math.PI * 2 - Math.PI / 2;
    const x0 = 100 + r * Math.cos(a0);
    const y0 = 100 + r * Math.sin(a0);
    const x1 = 100 + r * Math.cos(a1);
    const y1 = 100 + r * Math.sin(a1);
    const large = a1 - a0 > Math.PI ? 1 : 0;
    return `M 100 100 L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
  }
}
