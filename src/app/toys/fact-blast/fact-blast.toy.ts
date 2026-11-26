import { Component, OnDestroy, inject } from '@angular/core';
import { FUN_FACTS } from '../../data/facts';
import { SoundService } from '../../core/sound.service';

const SAVE_KEY = 'bb-facts';

@Component({
  selector: 'app-fact-blast-toy',
  standalone: true,
  template: `
    <div class="toy-shell">
      <button type="button" class="card" [class.flip]="flipping" (click)="blast()">
        <span class="face front">
          <span class="eyebrow">Weird fact · {{ factIndex + 1 }}/{{ total }}</span>
          <h2>{{ fact }}</h2>
          <span class="cue">Tap card to blast another</span>
        </span>
        <span class="face back" aria-hidden="true">
          <span class="eyebrow">Filed under</span>
          <h2>{{ tag }}</h2>
        </span>
      </button>

      <div class="toy-actions">
        <button type="button" class="bb-btn" (click)="blast()">Blast fact</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="save()">
          {{ saved.includes(fact) ? 'Saved ✓' : 'Save fact' }}
        </button>
      </div>

      @if (saved.length) {
        <div class="saved">
          <div class="saved__head">
            <p>Saved cabinet ({{ saved.length }})</p>
            <button type="button" class="clear-link" (click)="clearSaved()">Clear</button>
          </div>
          @for (item of saved; track item) {
            <div class="saved__item">
              <span>{{ item }}</span>
              <button type="button" class="remove" aria-label="Remove saved fact" (click)="remove(item)">×</button>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .card {
        position: relative;
        width: 100%;
        border: 0;
        padding: 0;
        background: transparent;
        text-align: left;
        min-height: min(42vh, 240px);
        transform-style: preserve-3d;
        transition: transform 420ms var(--bb-ease);
        cursor: pointer;
        touch-action: manipulation;
      }
      .card:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
        border-radius: var(--bb-radius);
      }
      .card.flip {
        transform: rotateY(180deg);
      }
      .face {
        position: absolute;
        inset: 0;
        backface-visibility: hidden;
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-panel);
        padding: 1.4rem;
        display: grid;
        align-content: center;
        gap: 0.7rem;
        box-shadow: var(--bb-shadow-soft);
      }
      .back {
        transform: rotateY(180deg);
        background: var(--bb-navy);
        color: var(--bb-white);
      }
      .eyebrow,
      .cue {
        margin: 0;
        font-size: 0.72rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        font-weight: 650;
        opacity: 0.7;
      }
      h2 {
        margin: 0;
        font-size: clamp(1.3rem, 3vw, 1.8rem);
        max-width: 32ch;
      }
      @media (max-width: 640px) {
        .card {
          min-height: 205px;
        }
        .face {
          padding: 1.1rem;
        }
        .toy-actions .bb-btn {
          flex: 1;
          text-align: center;
        }
      }
      .saved {
        display: grid;
        gap: 0.45rem;
      }
      .saved__head {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .saved__head p {
        margin: 0;
        font-size: 0.72rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 650;
      }
      .clear-link {
        border: 0;
        background: transparent;
        color: var(--bb-muted);
        font-size: 0.78rem;
        font-weight: 650;
        cursor: pointer;
      }
      .saved__item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.6rem;
        padding: 0.55rem 0.75rem;
        border: 1px solid var(--bb-line);
        border-radius: 12px;
        background: var(--bb-white);
        font-size: 0.9rem;
      }
      .remove {
        border: 0;
        background: transparent;
        color: var(--bb-muted);
        font-size: 1.15rem;
        line-height: 1;
        cursor: pointer;
      }
    `,
  ],
})
export class FactBlastToy implements OnDestroy {
  private readonly sound = inject(SoundService);
  readonly total = FUN_FACTS.length;
  factIndex = Math.floor(Math.random() * FUN_FACTS.length);
  fact = FUN_FACTS[this.factIndex]!;
  tag = 'Natural absurdity';
  flipping = false;
  saved: string[] = this.loadSaved();
  private flipTimer?: ReturnType<typeof setTimeout>;
  private readonly tags = ['Natural absurdity', 'Office mythology', 'Soft science', 'Unhelpful truth', 'Strange history'];

  ngOnDestroy(): void {
    if (this.flipTimer) clearTimeout(this.flipTimer);
  }

  blast(): void {
    if (this.flipping) return;
    this.flipping = true;
    this.sound.click();
    this.flipTimer = setTimeout(() => {
      let next = Math.floor(Math.random() * FUN_FACTS.length);
      if (next === this.factIndex && FUN_FACTS.length > 1) {
        next = (next + 1 + Math.floor(Math.random() * (FUN_FACTS.length - 1))) % FUN_FACTS.length;
      }
      this.factIndex = next;
      this.fact = FUN_FACTS[next]!;
      this.tag = this.tags[Math.floor(Math.random() * this.tags.length)]!;
      this.flipping = false;
    }, 220);
  }

  save(): void {
    this.saved = [this.fact, ...this.saved.filter((item) => item !== this.fact)].slice(0, 8);
    this.persistSaved();
    this.sound.good();
  }

  remove(item: string): void {
    this.saved = this.saved.filter((entry) => entry !== item);
    this.persistSaved();
  }

  clearSaved(): void {
    this.saved = [];
    this.persistSaved();
  }

  private persistSaved(): void {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.saved));
    } catch (error) {
      console.warn('[BoreBro] Could not persist saved facts.', error);
    }
  }

  private loadSaved(): string[] {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch (error) {
      console.warn('[BoreBro] Could not load saved facts.', error);
      return [];
    }
  }
}
