import { Component, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SoundService } from '../../core/sound.service';

const STORAGE_KEY = 'bb-name-picker';

@Component({
  selector: 'app-name-picker-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="layout">
        <div class="left">
          <label class="toy-field">
            One option per line
            <textarea [(ngModel)]="raw" (ngModelChange)="saveList()" placeholder="Alex&#10;Sam&#10;Jordan"></textarea>
          </label>
          <label class="toggle">
            <input type="checkbox" [(ngModel)]="eliminateWinner" />
            Remove winner from list after picking
          </label>
        </div>

        <div class="stage">
          <p class="eyebrow">Winner</p>
          <h2 [class.spin]="spinning">{{ winner || '—' }}</h2>
          <p class="toy-hint">{{ options.length }} option{{ options.length === 1 ? '' : 's' }} loaded</p>
          <div class="toy-actions">
            <button type="button" class="bb-btn" [disabled]="spinning || options.length < 1" (click)="pick()">
              Pick one
            </button>
            <button type="button" class="bb-btn bb-btn--ghost" [disabled]="spinning || options.length < 2" (click)="shuffle()">
              Shuffle
            </button>
            @if (removed.length) {
              <button type="button" class="bb-btn bb-btn--ghost" [disabled]="spinning" (click)="restoreRemoved()">
                Restore ({{ removed.length }})
              </button>
            }
          </div>
          @if (history.length) {
            <div class="history" aria-label="Previous winners">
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
        grid-template-columns: 1.05fr 0.95fr;
        gap: 1rem;
        align-items: stretch;
      }
      .left {
        display: grid;
        gap: 0.55rem;
        align-content: start;
      }
      .toggle {
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--bb-ink);
      }
      textarea {
        width: 100%;
        min-height: 220px;
        border: 1px solid var(--bb-line);
        border-radius: 18px;
        background: var(--bb-white);
        padding: 0.95rem 1rem;
        color: var(--bb-ink);
        box-shadow: var(--bb-shadow-soft);
        resize: vertical;
        box-sizing: border-box;
      }
      .stage {
        border: 1px solid var(--bb-line);
        border-radius: 22px;
        background:
          radial-gradient(circle at 80% 10%, rgba(11, 31, 58, 0.08), transparent 40%),
          var(--bb-panel);
        padding: 1.25rem 1.2rem;
        display: grid;
        align-content: center;
        gap: 0.55rem;
        box-shadow: var(--bb-shadow-soft);
      }
      .eyebrow {
        margin: 0;
        font-size: 0.7rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 700;
      }
      h2 {
        margin: 0;
        min-height: 2.4rem;
        font-size: clamp(1.8rem, 5vw, 2.4rem);
        color: var(--bb-navy);
        word-break: break-word;
      }
      h2.spin {
        animation: pulse 480ms var(--bb-ease);
      }
      .history {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem;
        margin-top: 0.25rem;
      }
      .history span {
        padding: 0.25rem 0.55rem;
        border-radius: 999px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        font-size: 0.78rem;
        font-weight: 600;
        color: var(--bb-muted);
      }
      @keyframes pulse {
        0%,
        100% {
          transform: scale(1);
        }
        40% {
          transform: scale(1.04);
        }
      }
      @media (max-width: 720px) {
        .layout {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class NamePickerToy implements OnDestroy {
  private readonly sound = inject(SoundService);

  raw = this.loadList();
  winner = '';
  spinning = false;
  eliminateWinner = false;
  removed: string[] = [];
  history: string[] = [];
  private timer?: ReturnType<typeof setInterval>;

  get options(): string[] {
    return this.raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  pick(): void {
    const list = this.options;
    if (!list.length) {
      this.winner = 'Add at least one option';
      return;
    }
    if (this.timer) clearInterval(this.timer);
    this.spinning = true;
    let ticks = 0;
    this.timer = setInterval(() => {
      this.winner = list[Math.floor(Math.random() * list.length)]!;
      this.sound.click();
      ticks += 1;
      if (ticks >= 10) {
        if (this.timer) clearInterval(this.timer);
        this.timer = undefined;
        const chosenIdx = Math.floor(Math.random() * list.length);
        const chosen = list[chosenIdx]!;
        this.winner = chosen;
        this.history = [chosen, ...this.history].slice(0, 6);
        this.spinning = false;
        this.sound.chime();
        if (this.eliminateWinner) {
          const next = [...list];
          next.splice(chosenIdx, 1);
          this.removed = [...this.removed, chosen];
          this.raw = next.join('\n');
          this.saveList();
        }
      }
    }, 65);
  }

  shuffle(): void {
    const list = [...this.options];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j]!, list[i]!];
    }
    this.raw = list.join('\n');
    this.saveList();
    this.sound.click();
  }

  restoreRemoved(): void {
    if (!this.removed.length) return;
    const merged = [...this.options, ...this.removed];
    this.raw = merged.join('\n');
    this.removed = [];
    this.saveList();
  }

  saveList(): void {
    try {
      localStorage.setItem(STORAGE_KEY, this.raw);
    } catch (error) {
      console.warn('[BoreBro] Could not persist Name Picker list.', error);
    }
  }

  private loadList(): string {
    try {
      return localStorage.getItem(STORAGE_KEY) ?? 'Alex\nSam\nJordan\nRiley';
    } catch (error) {
      console.warn('[BoreBro] Could not read Name Picker list.', error);
      return 'Alex\nSam\nJordan\nRiley';
    }
  }
}
