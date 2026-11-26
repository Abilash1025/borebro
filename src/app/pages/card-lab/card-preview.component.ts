import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Tiny CSS "screens" that hint at what a toy does. Animations run only while the parent card is hovered. */
@Component({
  selector: 'app-card-preview',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (id) {
      @case ('twenty48') {
        <div class="p2048" aria-hidden="true">
          @for (cell of cells16; track $index) {
            <i></i>
          }
          <b class="t t--a">2</b>
          <b class="t t--b">2</b>
          <b class="t t--c">8</b>
          <b class="t t--d">16</b>
        </div>
      }
      @case ('focus-timer') {
        <div class="ptimer" aria-hidden="true">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" class="track" />
            <circle cx="50" cy="50" r="40" class="fill" />
          </svg>
          <strong>24:59</strong>
        </div>
      }
      @case ('bubble-wrap') {
        <div class="pbubbles" aria-hidden="true">
          @for (cell of cells15; track $index) {
            <i [style.animation-delay.ms]="popDelay($index)"></i>
          }
        </div>
      }
      @case ('snake') {
        <div class="psnake" aria-hidden="true">
          <svg viewBox="0 0 160 100">
            <path class="body" d="M20 80 H70 V40 H120 V20" />
            <circle class="food" cx="140" cy="20" r="5" />
          </svg>
        </div>
      }
      @default {
        <div class="pidle" aria-hidden="true"></div>
      }
    }
  `,
  styles: [
    `
      :host {
        display: grid;
        place-items: center;
        width: 100%;
        height: 100%;
      }

      :host-context(article:hover) {
        .t--a {
          animation: slide-a 2.4s var(--bb-ease) infinite;
        }

        .fill {
          animation: tick 4s linear infinite;
        }

        .pbubbles i {
          animation: pop 3s var(--bb-ease) infinite;
        }

        .body {
          animation: crawl 3s linear infinite;
        }

        .food {
          animation: blink 1s steps(2) infinite;
        }
      }

      /* 2048 */
      .p2048 {
        position: relative;
        display: grid;
        grid-template-columns: repeat(4, 22px);
        gap: 4px;
        padding: 5px;
        border-radius: 9px;
        background: #dfe5ee;

        i {
          height: 22px;
          border-radius: 5px;
          background: rgba(255, 255, 255, 0.6);
        }
      }

      .t {
        position: absolute;
        display: grid;
        place-items: center;
        width: 22px;
        height: 22px;
        border-radius: 5px;
        background: #fff;
        font: 600 11px var(--bb-font-mono);
        color: var(--bb-ink);
        box-shadow: 0 1px 2px rgba(11, 31, 58, 0.15);
      }

      .t--a {
        top: 5px;
        left: 5px;
      }

      .t--b {
        top: 5px;
        left: 83px;
      }

      .t--c {
        top: 57px;
        left: 31px;
        background: var(--bb-accent-soft);
      }

      .t--d {
        top: 83px;
        left: 83px;
        background: var(--bb-navy);
        color: #fff;
      }

      @keyframes slide-a {
        0%,
        20% {
          transform: none;
        }
        50%,
        100% {
          transform: translateX(78px);
          opacity: 0;
        }
      }

      /* Focus timer */
      .ptimer {
        position: relative;
        display: grid;
        place-items: center;
        width: 96px;

        svg {
          width: 100%;
          transform: rotate(-90deg);
        }

        strong {
          position: absolute;
          font: 500 1.05rem var(--bb-font-mono);
          letter-spacing: -0.04em;
          color: var(--bb-ink);
        }
      }

      .track,
      .fill {
        fill: none;
        stroke-width: 7;
      }

      .track {
        stroke: rgba(11, 31, 58, 0.08);
      }

      .fill {
        stroke: var(--bb-accent);
        stroke-linecap: round;
        stroke-dasharray: 251;
        stroke-dashoffset: 60;
      }

      @keyframes tick {
        from {
          stroke-dashoffset: 60;
        }
        to {
          stroke-dashoffset: 251;
        }
      }

      /* Bubble wrap */
      .pbubbles {
        display: grid;
        grid-template-columns: repeat(5, 20px);
        gap: 7px;

        i {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: radial-gradient(circle at 35% 30%, #fff 0 25%, #f1dfc6 60%, #e4c79f 100%);
          box-shadow: inset 0 -2px 3px rgba(162, 98, 44, 0.18);
        }
      }

      @keyframes pop {
        0%,
        40% {
          transform: none;
          opacity: 1;
        }
        48% {
          transform: scale(1.2);
        }
        56%,
        100% {
          transform: scale(0.55);
          opacity: 0.35;
        }
      }

      /* Snake */
      .psnake {
        width: 150px;
        padding: 6px;
        border-radius: 10px;
        background:
          linear-gradient(rgba(11, 31, 58, 0.05) 1px, transparent 0) 0 0 / 10px 10px,
          linear-gradient(90deg, rgba(11, 31, 58, 0.05) 1px, transparent 0) 0 0 / 10px 10px,
          #eef6f1;

        svg {
          width: 100%;
        }
      }

      .body {
        fill: none;
        stroke: var(--bb-success);
        stroke-width: 9;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-dasharray: 70 400;
      }

      .food {
        fill: #d9534f;
      }

      @keyframes crawl {
        from {
          stroke-dashoffset: 70;
        }
        to {
          stroke-dashoffset: -140;
        }
      }

      @keyframes blink {
        50% {
          opacity: 0.4;
        }
      }

      .pidle {
        width: 60px;
        height: 60px;
        border-radius: 16px;
        background: var(--bb-bg-deep);
      }

      @media (prefers-reduced-motion: reduce) {
        * {
          animation: none !important;
        }
      }
    `,
  ],
})
export class CardPreviewComponent {
  @Input({ required: true }) id!: string;

  readonly cells16 = Array.from({ length: 16 });
  readonly cells15 = Array.from({ length: 15 });

  popDelay(index: number): number {
    return ((index * 7) % 15) * 160;
  }
}
