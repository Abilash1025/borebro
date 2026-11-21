import { Component, Input } from '@angular/core';

/** Result / pause card laid over a game board. Buttons are projected as content. */
@Component({
  selector: 'app-game-overlay',
  standalone: true,
  template: `
    <div class="overlay" role="dialog" aria-live="polite" [attr.aria-label]="title">
      <div class="overlay__card">
        @if (eyebrow) {
          <p class="overlay__eyebrow">{{ eyebrow }}</p>
        }
        <h3>{{ title }}</h3>
        @if (detail) {
          <p class="overlay__detail">{{ detail }}</p>
        }
        @if (record) {
          <p class="overlay__record">★ New personal best</p>
        }
        <div class="overlay__actions">
          <ng-content />
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .overlay {
        position: absolute;
        inset: 0;
        z-index: 5;
        display: grid;
        place-items: center;
        padding: 1rem;
        background: rgba(239, 233, 220, 0.78);
        backdrop-filter: blur(4px);
        border-radius: inherit;
        animation: bb-pop-in 260ms var(--bb-ease) both;
      }
      .overlay__card {
        display: grid;
        gap: 0.45rem;
        justify-items: center;
        text-align: center;
        width: min(340px, 100%);
        padding: 1.4rem 1.25rem;
        border: 1px solid var(--bb-line);
        border-radius: 22px;
        background: var(--bb-white);
        box-shadow: var(--bb-shadow);
      }
      .overlay__eyebrow {
        margin: 0;
        font-size: 0.7rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        font-weight: 700;
        color: var(--bb-muted);
      }
      h3 {
        margin: 0;
        font-size: 2rem;
        color: var(--bb-navy);
      }
      .overlay__detail {
        margin: 0;
        color: var(--bb-muted);
        font-weight: 500;
      }
      .overlay__record {
        margin: 0.15rem 0 0;
        padding: 0.3rem 0.7rem;
        border-radius: 999px;
        background: var(--bb-navy);
        color: var(--bb-white);
        font-size: 0.8rem;
        font-weight: 700;
      }
      .overlay__actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.5rem;
        margin-top: 0.6rem;
      }
    `,
  ],
})
export class GameOverlayComponent {
  @Input({ required: true }) title = '';
  @Input() eyebrow = '';
  @Input() detail = '';
  @Input() record = false;
}
