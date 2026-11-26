import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ToyArtComponent } from '../toy-art/toy-art.component';

const PET_KEYS: Record<string, string> = { '#': 'fur', o: 'eye', m: 'mouth' };

/** Mini scenes for the Curious category. Animations run only while the parent card is hovered or focused. */
@Component({
  selector: 'app-curious-previews',
  standalone: true,
  imports: [ToyArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (id) {
      @case ('fact-blast') {
        <div class="facts">
          <span class="facts__card facts__card--back"></span>
          <span class="facts__card facts__card--mid"></span>
          <div class="facts__card facts__card--front">
            <b>Did you know?</b>
            <i style="width: 92%"></i>
            <i style="width: 74%"></i>
            <i style="width: 48%"></i>
          </div>
        </div>
      }
      @case ('trivia-bite') {
        <div class="trivia">
          <div class="trivia__q">
            <i style="width: 90%"></i>
            <i style="width: 60%"></i>
          </div>
          <div class="trivia__opts">
            @for (letter of triviaLetters; track letter) {
              <span [class.is-right]="letter === 'B'" [class.is-wrong]="letter === 'D'">
                <b>{{ letter }}</b><i></i>
              </span>
            }
          </div>
        </div>
      }
      @case ('higher-lower') {
        <div class="hl">
          <span class="hl__card">42</span>
          <span class="hl__arrows">
            <i class="hl__up"></i>
            <i class="hl__down"></i>
          </span>
          <span class="hl__card hl__card--mystery">
            <span class="hl__q">?</span>
            <span class="hl__a">67</span>
          </span>
        </div>
      }
      @case ('decision-doom') {
        <div class="wheel">
          <span class="wheel__pointer"></span>
          <span class="wheel__disc"></span>
          <span class="wheel__cap"></span>
        </div>
      }
      @case ('compliment-roulette') {
        <div class="roast">
          <div class="roast__toggle">
            <span class="roast__knob"></span>
            <b>Compliment</b>
            <b>Roast</b>
          </div>
          <div class="roast__bubble">
            <span class="roast__nice">“Great taste.”</span>
            <span class="roast__mean">“Bold choice.”</span>
          </div>
        </div>
      }
      @case ('mood-meter') {
        <div class="mood">
          <svg viewBox="0 0 120 70">
            <path class="mood__arc" stroke="#b4372f" d="M15 60 A45 45 0 0 1 37.5 21" />
            <path class="mood__arc" stroke="#d9a441" d="M37.5 21 A45 45 0 0 1 82.5 21" />
            <path class="mood__arc" stroke="#1f7a52" d="M82.5 21 A45 45 0 0 1 105 60" />
            <line class="mood__needle" x1="60" y1="60" x2="60" y2="24" />
            <circle class="mood__hub" cx="60" cy="60" r="5" />
          </svg>
          <b>Pretty good</b>
        </div>
      }
      @case ('pixel-pet') {
        <div class="pet">
          <span class="pet__heart">♥</span>
          <div class="pet__body">
            @for (px of petPixels; track $index) {
              <i [class]="px"></i>
            }
          </div>
          <span class="pet__shadow"></span>
        </div>
      }
      @case ('tiny-alchemy') {
        <div class="alch">
          <span class="alch__pill">Water</span>
          <b>+</b>
          <span class="alch__pill">Fire</span>
          <b>→</b>
          <span class="alch__pill res">Steam</span>
        </div>
      }
      @default {
        <app-toy-art [id]="id" [size]="56" />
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

      :host-context(article:hover),
      :host-context(article:focus-within) {
        .facts__card--front {
          animation: next-fact 2.4s var(--bb-ease) infinite;
        }

        .trivia .is-right {
          animation: right 2.2s steps(1) infinite;
        }

        .trivia .is-wrong {
          animation: wrong 2.2s steps(1) infinite;
        }

        .hl__card--mystery {
          animation: reveal-card 2.4s var(--bb-ease) infinite;
        }

        .hl__q {
          animation: hide 2.4s steps(1) infinite;
        }

        .hl__a {
          animation: show 2.4s steps(1) infinite;
        }

        .hl__up {
          animation: up 2.4s steps(1) infinite;
        }

        .wheel__disc {
          animation: spin 3s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;
        }

        .roast__knob {
          animation: knob 2.4s var(--bb-ease) infinite;
        }

        .roast__nice {
          animation: hide 2.4s steps(1) infinite;
        }

        .roast__mean {
          animation: show 2.4s steps(1) infinite;
        }

        .mood__needle {
          animation: sweep 2.6s var(--bb-ease) infinite;
        }

        .pet__body {
          animation: hop 0.9s var(--bb-ease) infinite;
        }

        .pet__shadow {
          animation: squash 0.9s var(--bb-ease) infinite;
        }

        .pet__heart {
          animation: love 1.8s ease-out infinite;
        }
        .alch .res {
          animation: hop 1.4s var(--bb-ease) infinite;
        }
      }

      /* Fact blast */
      .facts {
        display: grid;
        place-items: center;
      }

      .facts__card {
        grid-area: 1 / 1;
        width: 130px;
        height: 82px;
        border-radius: 10px;
        background: #fff;
        box-shadow:
          inset 0 0 0 1px var(--bb-line),
          0 4px 10px rgba(11, 31, 58, 0.06);
      }

      .facts__card--back {
        transform: rotate(-8deg) translateY(4px);
        background: var(--bb-warn-soft);
      }

      .facts__card--mid {
        transform: rotate(5deg);
        background: var(--bb-accent-soft);
      }

      .facts__card--front {
        position: relative;
        z-index: 1;
        display: grid;
        align-content: start;
        gap: 7px;
        padding: 12px;

        b {
          font: 700 9px var(--bb-font-mono);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--bb-warn);
        }

        i {
          height: 5px;
          border-radius: 3px;
          background: var(--bb-line-strong);
        }
      }

      @keyframes next-fact {
        0%,
        30% {
          transform: none;
          opacity: 1;
        }
        55% {
          transform: translate(60px, -14px) rotate(16deg);
          opacity: 0;
        }
        56% {
          transform: translateY(10px) scale(0.92);
          opacity: 0;
        }
        75%,
        100% {
          transform: none;
          opacity: 1;
        }
      }

      /* Trivia bite */
      .trivia {
        display: grid;
        gap: 9px;
        width: 156px;
      }

      .trivia__q {
        display: grid;
        gap: 5px;

        i {
          height: 6px;
          border-radius: 3px;
          background: var(--bb-ink);
          opacity: 0.8;
        }
      }

      .trivia__opts {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 5px;

        span {
          display: flex;
          align-items: center;
          gap: 5px;
          height: 22px;
          padding: 0 6px;
          border-radius: 6px;
          background: #fff;
          box-shadow: inset 0 0 0 1px var(--bb-line-strong);
        }

        b {
          font: 700 9px var(--bb-font-mono);
          color: var(--bb-muted);
        }

        i {
          flex: 1;
          height: 4px;
          border-radius: 2px;
          background: var(--bb-line-strong);
        }

        .is-right {
          background: var(--bb-success-soft);
          box-shadow: inset 0 0 0 1.5px var(--bb-success);
        }
      }

      @keyframes right {
        0% {
          background: #fff;
          box-shadow: inset 0 0 0 1px var(--bb-line-strong);
        }
        50% {
          background: var(--bb-success-soft);
          box-shadow: inset 0 0 0 1.5px var(--bb-success);
        }
      }

      @keyframes wrong {
        0% {
          background: #fff;
        }
        35% {
          background: var(--bb-danger-soft);
          box-shadow: inset 0 0 0 1.5px var(--bb-danger);
        }
        50% {
          background: #fff;
          box-shadow: inset 0 0 0 1px var(--bb-line-strong);
        }
      }

      /* Higher or lower */
      .hl {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .hl__card {
        display: grid;
        place-items: center;
        width: 50px;
        height: 66px;
        border-radius: 9px;
        background: #fff;
        box-shadow:
          inset 0 0 0 1.5px var(--bb-line-strong),
          0 3px 0 var(--bb-line-strong);
        font: 700 18px var(--bb-font-mono);
        letter-spacing: -0.04em;
        color: var(--bb-ink);

        span {
          grid-area: 1 / 1;
        }
      }

      .hl__card--mystery {
        background: var(--bb-navy);
        box-shadow: 0 3px 0 #24375a;
        color: #fff;
      }

      .hl__a {
        opacity: 0;
      }

      .hl__arrows {
        display: grid;
        gap: 6px;

        i {
          width: 0;
          height: 0;
          border-left: 8px solid transparent;
          border-right: 8px solid transparent;
        }
      }

      .hl__up {
        border-bottom: 10px solid var(--bb-line-strong);
      }

      .hl__down {
        border-top: 10px solid var(--bb-line-strong);
      }

      @keyframes reveal-card {
        0%,
        25% {
          transform: none;
        }
        40% {
          transform: rotateY(90deg);
          background: var(--bb-navy);
          color: #fff;
        }
        41%,
        90% {
          background: var(--bb-success-soft);
          box-shadow: inset 0 0 0 1.5px var(--bb-success);
          color: var(--bb-success);
        }
        55% {
          transform: none;
        }
      }

      @keyframes hide {
        0% {
          opacity: 1;
        }
        40% {
          opacity: 0;
        }
        90% {
          opacity: 1;
        }
      }

      @keyframes show {
        0% {
          opacity: 0;
        }
        40% {
          opacity: 1;
        }
        90% {
          opacity: 0;
        }
      }

      @keyframes up {
        0% {
          border-bottom-color: var(--bb-line-strong);
        }
        40% {
          border-bottom-color: var(--bb-success);
        }
        90% {
          border-bottom-color: var(--bb-line-strong);
        }
      }

      /* Decision doom */
      .wheel {
        position: relative;
        display: grid;
        place-items: center;
      }

      .wheel__disc {
        width: 92px;
        height: 92px;
        border-radius: 50%;
        background: conic-gradient(
          var(--bb-navy) 0 60deg,
          var(--bb-accent) 0 120deg,
          #d9a441 0 180deg,
          var(--bb-success) 0 240deg,
          var(--bb-danger) 0 300deg,
          var(--bb-accent-soft) 0 360deg
        );
        box-shadow:
          inset 0 0 0 4px #fff,
          0 0 0 1.5px var(--bb-line-strong);
        transform: rotate(18deg);
      }

      .wheel__cap {
        position: absolute;
        width: 18px;
        height: 18px;
        border: 3px solid var(--bb-navy);
        border-radius: 50%;
        background: #fff;
      }

      .wheel__pointer {
        position: absolute;
        top: -6px;
        z-index: 1;
        border-left: 7px solid transparent;
        border-right: 7px solid transparent;
        border-top: 13px solid var(--bb-navy);
      }

      @keyframes spin {
        from {
          transform: rotate(18deg);
        }
        to {
          transform: rotate(1098deg);
        }
      }

      /* Compliment or roast */
      .roast {
        display: grid;
        justify-items: center;
        gap: 12px;
      }

      .roast__toggle {
        position: relative;
        display: grid;
        grid-template-columns: 1fr 1fr;
        width: 150px;
        padding: 3px;
        border-radius: 999px;
        background: var(--bb-bg-deep);

        b {
          position: relative;
          z-index: 1;
          padding: 4px 0;
          font-size: 10px;
          font-weight: 650;
          text-align: center;
          color: var(--bb-ink);
        }
      }

      .roast__knob {
        position: absolute;
        top: 3px;
        left: 3px;
        width: calc(50% - 3px);
        height: calc(100% - 6px);
        border-radius: 999px;
        background: #fff;
        box-shadow: 0 1px 3px rgba(11, 31, 58, 0.15);
      }

      .roast__bubble {
        position: relative;
        display: grid;
        padding: 8px 14px;
        border-radius: 12px 12px 12px 3px;
        background: var(--bb-navy);
        font-size: 12px;
        font-weight: 600;
        color: #fff;

        span {
          grid-area: 1 / 1;
          text-align: center;
        }
      }

      .roast__mean {
        opacity: 0;
      }

      @keyframes knob {
        0%,
        35% {
          transform: none;
        }
        50%,
        85% {
          transform: translateX(100%);
        }
      }

      /* Mood meter */
      .mood {
        display: grid;
        justify-items: center;
        gap: 2px;

        svg {
          width: 130px;
        }

        b {
          font-size: 11px;
          font-weight: 650;
          color: var(--bb-success);
        }
      }

      .mood__arc {
        fill: none;
        stroke-width: 11;
      }

      .mood__needle {
        stroke: var(--bb-navy);
        stroke-width: 3.5;
        stroke-linecap: round;
        transform-box: view-box;
        transform-origin: 60px 60px;
        transform: rotate(38deg);
      }

      .mood__hub {
        fill: var(--bb-navy);
      }

      @keyframes sweep {
        0%,
        100% {
          transform: rotate(38deg);
        }
        35% {
          transform: rotate(-70deg);
        }
        65% {
          transform: rotate(62deg);
        }
      }

      /* Pixel pet */
      .pet {
        position: relative;
        display: grid;
        justify-items: center;
        gap: 6px;
      }

      .pet__body {
        display: grid;
        grid-template-columns: repeat(8, 8px);

        i {
          height: 8px;
        }

        .fur {
          background: #d38a4c;
        }

        .eye {
          background: var(--bb-navy);
        }

        .mouth {
          background: #e07a6a;
        }
      }

      .pet__shadow {
        width: 52px;
        height: 7px;
        border-radius: 50%;
        background: rgba(11, 31, 58, 0.12);
      }

      .pet__heart {
        position: absolute;
        top: -14px;
        right: -12px;
        font-size: 15px;
        color: var(--bb-danger);
        opacity: 0;
      }

      @keyframes hop {
        0%,
        100% {
          transform: none;
        }
        40% {
          transform: translateY(-10px);
        }
      }

      @keyframes squash {
        40% {
          transform: scale(0.7);
          opacity: 0.6;
        }
      }

      @keyframes love {
        from {
          opacity: 1;
          transform: none;
        }
        to {
          opacity: 0;
          transform: translateY(-18px) scale(1.3);
        }
      }

      .alch {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
        justify-content: center;
        b { font-size: 11px; color: var(--bb-muted); }
      }
      .alch__pill {
        padding: 4px 8px;
        border-radius: 999px;
        border: 1px solid var(--bb-line);
        background: #fff;
        font-size: 10px;
        font-weight: 700;
        color: var(--bb-navy);
      }
      .alch__pill.res {
        background: var(--bb-navy);
        color: #fff;
        border-color: var(--bb-navy);
      }

      @media (prefers-reduced-motion: reduce) {
        * {
          animation: none !important;
        }
      }
    `,
  ],
})
export class CuriousPreviewsComponent {
  @Input({ required: true }) id!: string;

  readonly triviaLetters = ['A', 'B', 'C', 'D'];

  readonly petPixels = ['.#....#.', '.######.', '##o##o##', '########', '###mm###', '.######.', '.##..##.']
    .join('')
    .split('')
    .map((ch) => PET_KEYS[ch] ?? 'none');
}
