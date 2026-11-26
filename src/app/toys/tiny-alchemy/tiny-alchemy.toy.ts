import { Component, OnInit, inject } from '@angular/core';
import { SoundService } from '../../core/sound.service';

export const ALCHEMY_RECIPES: Array<[string, string, string]> = [
  ['Water', 'Fire', 'Steam'],
  ['Water', 'Earth', 'Mud'],
  ['Earth', 'Fire', 'Stone'],
  ['Air', 'Fire', 'Spark'],
  ['Water', 'Air', 'Cloud'],
  ['Cloud', 'Water', 'Rain'],
  ['Earth', 'Rain', 'Plant'],
  ['Plant', 'Fire', 'Ash'],
  ['Stone', 'Fire', 'Metal'],
  ['Stone', 'Water', 'Sand'],
  ['Sand', 'Fire', 'Glass'],
  ['Metal', 'Spark', 'Wire'],
  ['Glass', 'Wire', 'Screen'],
  ['Plant', 'Earth', 'Tree'],
  ['Tree', 'Tool', 'Wood'],
  ['Metal', 'Stone', 'Tool'],
  ['Wood', 'Tool', 'Desk'],
  ['Plant', 'Steam', 'Tea'],
  ['Plant', 'Spark', 'Bean'],
  ['Bean', 'Water', 'Coffee'],
  ['Screen', 'Wire', 'Laptop'],
  ['Laptop', 'Coffee', 'Code'],
  ['Rain', 'Spark', 'Rainbow'],
  ['Cloud', 'Spark', 'Thunder'],
  ['Tree', 'Air', 'Leaf'],
  ['Mud', 'Plant', 'Frog'],
  ['Leaf', 'Spark', 'Cat'],
  ['Desk', 'Laptop', 'BoreBro'],
];

const STARTERS = ['Water', 'Fire', 'Earth', 'Air'];
const STORAGE_KEY = 'bb-alchemy-discovered';

export function combineElements(a: string, b: string): string | null {
  for (const [x, y, out] of ALCHEMY_RECIPES) {
    if ((x === a && y === b) || (x === b && y === a)) {
      return out;
    }
  }
  return null;
}

@Component({
  selector: 'app-tiny-alchemy-toy',
  standalone: true,
  template: `
    <div class="toy-shell toy-shell--narrow">
      <div class="toy-hud">
        <div class="toy-stat">
          <span>Discovered</span>
          <strong>{{ discovered.length }} / {{ totalCount }}</strong>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="giveHint()">Hint</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="resetAll()">Reset</button>
        </div>
      </div>

      <div class="bench">
        <button type="button" class="slot" (click)="slotA = null">{{ slotA ?? 'Pick first' }}</button>
        <span class="plus">+</span>
        <button type="button" class="slot" (click)="slotB = null">{{ slotB ?? 'Pick second' }}</button>
      </div>

      <p class="toy-hint" aria-live="polite">{{ status }}</p>

      <div class="tray" aria-label="Discovered elements">
        @for (item of discovered; track item) {
          <button type="button" class="elem" [class.fresh]="item === latestNew" (click)="pick(item)">
            {{ item }}
          </button>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .bench {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.75rem;
        padding: 1rem;
        border-radius: 20px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        box-shadow: var(--bb-shadow-soft);
      }
      .slot {
        flex: 1;
        min-height: 54px;
        border-radius: 14px;
        border: 1.5px dashed var(--bb-line);
        background: var(--bb-soft);
        color: var(--bb-navy);
        font-weight: 700;
        cursor: pointer;
      }
      .plus {
        font-weight: 800;
        font-size: 1.25rem;
        color: var(--bb-muted);
      }
      .tray {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
        justify-content: center;
      }
      .elem {
        padding: 0.5rem 0.85rem;
        border-radius: 999px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        color: var(--bb-navy);
        font-weight: 600;
        cursor: pointer;
      }
      .elem:hover {
        background: var(--bb-navy-soft);
      }
      .elem.fresh {
        border-color: var(--bb-navy);
        background: var(--bb-navy);
        color: var(--bb-white);
      }
    `,
  ],
})
export class TinyAlchemyToy implements OnInit {
  private readonly sound = inject(SoundService);

  readonly totalCount = STARTERS.length + ALCHEMY_RECIPES.length;
  discovered: string[] = [...STARTERS];
  slotA: string | null = null;
  slotB: string | null = null;
  latestNew = '';
  status = 'Tap any two elements to try combining them.';

  ngOnInit(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed) && parsed.length >= 4) {
          this.discovered = parsed;
        }
      }
    } catch {
      this.discovered = [...STARTERS];
    }
  }

  pick(item: string): void {
    if (!this.slotA) {
      this.slotA = item;
      this.sound.click();
      return;
    }
    this.slotB = item;
    const out = combineElements(this.slotA, this.slotB);
    if (!out) {
      this.status = `${this.slotA} + ${this.slotB} did not react. Try another pair.`;
      this.sound.bad();
      this.slotA = null;
      this.slotB = null;
      return;
    }
    if (!this.discovered.includes(out)) {
      this.discovered = [...this.discovered, out];
      this.latestNew = out;
      this.status = `Discovered ${out}! (${this.slotA} + ${this.slotB})`;
      this.save();
      this.sound.chime();
    } else {
      this.status = `Made ${out} again (${this.slotA} + ${this.slotB}).`;
      this.sound.pop();
    }
    this.slotA = null;
    this.slotB = null;
  }

  giveHint(): void {
    const have = new Set(this.discovered);
    const next = ALCHEMY_RECIPES.find(([a, b, out]) => have.has(a) && have.has(b) && !have.has(out));
    if (!next) {
      this.status = 'You found every single recipe!';
      return;
    }
    this.status = `Hint: try combining ${next[0]} with something you have.`;
  }

  resetAll(): void {
    this.discovered = [...STARTERS];
    this.slotA = null;
    this.slotB = null;
    this.latestNew = '';
    this.status = 'Reset to the four starter elements.';
    this.save();
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.discovered));
    } catch {
      // Ignore storage quota issues.
    }
  }
}
