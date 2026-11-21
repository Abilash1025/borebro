import { Component } from '@angular/core';
import { FUN_FACTS } from '../../data/facts';

@Component({
  selector: 'app-fact-blast-toy',
  standalone: true,
  template: `
    <div class="stage">
      <div class="card" [class.flip]="flipping" (click)="blast()">
        <div class="face front">
          <p class="eyebrow">Weird fact</p>
          <h2>{{ fact }}</h2>
          <span>Tap to blast another</span>
        </div>
        <div class="face back">
          <p>Filed under</p>
          <h2>{{ tag }}</h2>
        </div>
      </div>
      <div class="actions">
        <button type="button" class="bb-btn" (click)="blast()">Blast</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="save()">Save</button>
      </div>
      @if (saved.length) {
        <div class="saved">
          <p>Saved cabinet</p>
          @for (item of saved; track item) {
            <span>{{ item }}</span>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .stage {
        display: grid;
        gap: 0.9rem;
      }
      .card {
        position: relative;
        min-height: min(42vh, 240px);
        transform-style: preserve-3d;
        transition: transform 480ms var(--bb-ease);
        cursor: pointer;
        touch-action: manipulation;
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
      }
      .back {
        transform: rotateY(180deg);
        background: var(--bb-ink);
        color: var(--bb-bg);
      }
      .eyebrow,
      .face span,
      .back p {
        margin: 0;
        font-size: 0.72rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        font-weight: 650;
        opacity: 0.7;
      }
      h2 {
        margin: 0;
        font-size: clamp(1.35rem, 3vw, 1.85rem);
        max-width: 28ch;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.55rem;
      }
      @media (max-width: 640px) {
        .card {
          min-height: 200px;
        }
        .face {
          padding: 1.1rem;
        }
        .actions .bb-btn {
          flex: 1;
          text-align: center;
        }
      }
      .saved {
        display: grid;
        gap: 0.45rem;
      }
      .saved p {
        margin: 0;
        font-size: 0.72rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 650;
      }
      .saved span {
        padding: 0.55rem 0.7rem;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        font-size: 0.9rem;
      }
    `,
  ],
})
export class FactBlastToy {
  fact = FUN_FACTS[0];
  tag = 'Natural absurdity';
  flipping = false;
  saved: string[] = JSON.parse(localStorage.getItem('bb-facts') ?? '[]');
  private readonly tags = ['Natural absurdity', 'Office mythology', 'Soft science', 'Unhelpful truth'];

  blast(): void {
    this.flipping = true;
    window.setTimeout(() => {
      this.fact = FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)];
      this.tag = this.tags[Math.floor(Math.random() * this.tags.length)];
      this.flipping = false;
    }, 240);
  }

  save(): void {
    this.saved = [this.fact, ...this.saved.filter((item) => item !== this.fact)].slice(0, 5);
    localStorage.setItem('bb-facts', JSON.stringify(this.saved));
  }
}
