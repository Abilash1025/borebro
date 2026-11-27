import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ToyArtComponent } from '../toy-art/toy-art.component';

/** Mini scenes for the Desk tools category. Animations run only while the parent card is hovered or focused. */
@Component({
  selector: 'app-tool-previews',
  standalone: true,
  imports: [ToyArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (id) {
      @case ('focus-timer') {
        <div class="timer">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" class="timer__track" />
            <circle cx="50" cy="50" r="40" class="timer__fill" />
          </svg>
          <strong>24:59</strong>
        </div>
      }
      @case ('scratch-pad') {
        <div class="pad">
          <i style="width: 78%"></i>
          <i style="width: 56%"></i>
          <i style="width: 68%"></i>
          <i class="pad__new"></i>
        </div>
      }
      @case ('password-forge') {
        <div class="forge">
          <div class="forge__field">
            @for (word of passwords; track $index) {
              <span [style.--i]="$index">{{ word }}</span>
            }
          </div>
          <div class="forge__meter">
            @for (seg of cells4; track $index) {
              <i [style.--i]="$index"></i>
            }
            <b>Strong</b>
          </div>
        </div>
      }
      @case ('unit-lab') {
        <div class="unit">
          <div class="unit__row"><b>12</b><span>in</span></div>
          <span class="unit__swap">
            <svg viewBox="0 0 24 24"><path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" /></svg>
          </span>
          <div class="unit__row unit__row--out"><b>30.48</b><span>cm</span></div>
        </div>
      }
      @case ('name-picker') {
        <div class="picker">
          <span class="picker__hl"></span>
          @for (name of names; track name) {
            <span class="picker__name">{{ name }}</span>
          }
        </div>
      }
      @case ('coin-flip') {
        <div class="coin">
          <span class="coin__face">H</span>
          <span class="coin__shadow"></span>
        </div>
      }
      @case ('dice-tray') {
        <div class="dice">
          @for (die of dice; track $index) {
            <span class="dice__die" [style.--i]="$index">
              @for (spot of cells9; track $index) {
                <i [class.pip]="die.includes($index)"></i>
              }
            </span>
          }
        </div>
      }
      @case ('color-lab') {
        <div class="clab">
          <div class="clab__sw"></div>
          <div class="clab__bars">
            <b>#2563EB</b>
            <span>AA 4.9:1</span>
          </div>
        </div>
      }
      @case ('text-lab') {
        <div class="tlab">
          <span class="tlab__chip">camelCase</span>
          <span class="tlab__chip on">Title Case</span>
          <span class="tlab__stat">42 words</span>
        </div>
      }
      @case ('calc-tape') {
        <div class="ctape">
          <span>240 × 1.15</span>
          <b>= 276</b>
        </div>
      }
      @case ('spin-wheel') {
        <div class="spin">
          <span class="spin__pointer"></span>
          <span class="spin__disc"></span>
        </div>
      }
      @case ('world-clocks') {
        <div class="wclocks">
          <div><small>NYC</small><b>09:30</b></div>
          <div><small>LON</small><b>14:30</b></div>
          <div class="on"><small>TYO</small><b>23:30</b></div>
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
        .timer__fill {
          animation: tick 4s linear infinite;
        }

        .pad__new {
          animation: write 2.6s steps(9) infinite;
        }

        .forge__field span {
          animation: cycle 1.8s steps(1) infinite;
          animation-delay: calc(var(--i) * 600ms - 1.8s);
        }

        .forge__meter i {
          animation: fill-seg 1.8s var(--bb-ease) infinite;
          animation-delay: calc(var(--i) * 150ms);
        }

        .unit__swap {
          animation: swap 1.8s var(--bb-ease) infinite;
        }

        .unit__row--out b {
          animation: pulse 1.8s var(--bb-ease) infinite;
        }

        .picker__hl {
          animation: pick 2.4s steps(1) infinite;
        }

        .coin__face {
          animation: flip 1.6s var(--bb-ease) infinite;
        }

        .coin__shadow {
          animation: shadow 1.6s var(--bb-ease) infinite;
        }

        .dice__die {
          animation: roll 1.4s var(--bb-ease) infinite;
          animation-delay: calc(var(--i) * 120ms);
        }
        .clab__sw { animation: hue-shift 3s linear infinite alternate; }
        .tlab__chip.on { animation: pulse 1.6s var(--bb-ease) infinite; }
        .ctape b { animation: pulse 1.8s var(--bb-ease) infinite; }
        .wclocks .on { animation: pulse 2s var(--bb-ease) infinite; }
        .spin__disc { animation: spin-disc 2.8s cubic-bezier(0.15, 0.7, 0.1, 1) infinite; }
      }

      /* Focus timer */
      .timer {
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

      .timer__track,
      .timer__fill {
        fill: none;
        stroke-width: 7;
      }

      .timer__track {
        stroke: rgba(11, 31, 58, 0.08);
      }

      .timer__fill {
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

      /* Scratch pad */
      .pad {
        position: relative;
        display: grid;
        align-content: start;
        gap: 11px;
        width: 140px;
        height: 100px;
        padding: 16px 14px 0 22px;
        border-radius: 4px 14px 4px 4px;
        background:
          linear-gradient(90deg, transparent 13px, rgba(180, 55, 47, 0.25) 13px 14px, transparent 14px),
          #fffdf6;
        box-shadow:
          0 1px 0 var(--bb-line),
          0 6px 14px rgba(11, 31, 58, 0.08);

        i {
          height: 5px;
          border-radius: 3px;
          background: var(--bb-line-strong);
        }
      }

      .pad__new {
        width: 34%;
        background: var(--bb-ink) !important;
        box-shadow: 3px 0 0 #fffdf6, 5px 0 0 var(--bb-accent);
      }

      @keyframes write {
        from {
          width: 0;
        }
        to {
          width: 62%;
        }
      }

      /* Password forge */
      .forge {
        display: grid;
        gap: 9px;
        width: 156px;
      }

      .forge__field {
        display: grid;
        height: 32px;
        padding: 0 10px;
        border: 1.5px solid var(--bb-navy);
        border-radius: 8px;
        background: #fff;

        span {
          grid-area: 1 / 1;
          align-self: center;
          font: 600 12px var(--bb-font-mono);
          letter-spacing: 0.04em;
          color: var(--bb-ink);
        }

        span + span {
          visibility: hidden;
        }
      }

      .forge__meter {
        display: grid;
        grid-template-columns: repeat(4, 1fr) auto;
        align-items: center;
        gap: 4px;

        i {
          height: 5px;
          border-radius: 3px;
          background: var(--bb-success);
        }

        b {
          margin-left: 4px;
          font-size: 10px;
          font-weight: 650;
          color: var(--bb-success);
        }
      }

      @keyframes cycle {
        0% {
          visibility: visible;
        }
        33.3%,
        100% {
          visibility: hidden;
        }
      }

      @keyframes fill-seg {
        0%,
        10% {
          background: var(--bb-line);
        }
        30%,
        100% {
          background: var(--bb-success);
        }
      }

      /* Unit lab */
      .unit {
        display: grid;
        justify-items: center;
        gap: 4px;
        width: 140px;
      }

      .unit__row {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        width: 100%;
        padding: 6px 10px;
        border: 1px solid var(--bb-line);
        border-radius: 8px;
        background: #fff;

        b {
          font: 600 14px var(--bb-font-mono);
          color: var(--bb-ink);
        }

        span {
          font-size: 10px;
          font-weight: 600;
          color: var(--bb-muted);
        }
      }

      .unit__row--out {
        border-color: var(--bb-accent);
        background: var(--bb-accent-soft);

        b {
          color: var(--bb-accent-ink);
        }
      }

      .unit__swap {
        display: grid;
        place-items: center;
        width: 22px;
        height: 22px;
        margin: -9px 0;
        z-index: 1;
        border-radius: 50%;
        background: var(--bb-navy);

        svg {
          width: 13px;
          fill: none;
          stroke: #fff;
          stroke-width: 2.2;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
      }

      @keyframes swap {
        0%,
        20% {
          transform: none;
        }
        50%,
        100% {
          transform: rotate(180deg);
        }
      }

      @keyframes pulse {
        0%,
        40% {
          opacity: 0.2;
        }
        60%,
        100% {
          opacity: 1;
        }
      }

      /* Name picker */
      .picker {
        position: relative;
        display: grid;
        gap: 4px;
        width: 120px;
      }

      .picker__name {
        position: relative;
        z-index: 1;
        height: 20px;
        padding: 0 10px;
        font-size: 11px;
        font-weight: 600;
        line-height: 20px;
        color: var(--bb-ink);
      }

      .picker__hl {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 20px;
        border-radius: 6px;
        background: var(--bb-accent-soft);
        box-shadow: inset 0 0 0 1.5px var(--bb-accent);
        transform: translateY(48px);
      }

      @keyframes pick {
        0% {
          transform: none;
        }
        18% {
          transform: translateY(24px);
        }
        36% {
          transform: translateY(48px);
        }
        54% {
          transform: translateY(72px);
        }
        72%,
        100% {
          transform: translateY(48px);
        }
      }

      /* Coin flip */
      .coin {
        display: grid;
        justify-items: center;
        gap: 10px;
      }

      .coin__face {
        display: grid;
        place-items: center;
        width: 66px;
        height: 66px;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #fde7a6, #e3b54a 60%, #b98a24);
        box-shadow:
          inset 0 0 0 5px rgba(255, 255, 255, 0.35),
          inset 0 -4px 0 rgba(138, 90, 11, 0.35);
        font: 700 24px var(--bb-font-display);
        color: #8a5a0b;
      }

      .coin__shadow {
        width: 50px;
        height: 8px;
        border-radius: 50%;
        background: rgba(11, 31, 58, 0.12);
      }

      @keyframes flip {
        0% {
          transform: none;
        }
        50% {
          transform: translateY(-18px) rotateY(360deg);
        }
        100% {
          transform: rotateY(720deg);
        }
      }

      @keyframes shadow {
        50% {
          transform: scale(0.6);
          opacity: 0.6;
        }
      }

      /* Dice tray */
      .dice {
        display: flex;
        gap: 14px;
      }

      .dice__die {
        display: grid;
        grid-template-columns: repeat(3, 8px);
        gap: 4px;
        padding: 7px;
        border-radius: 10px;
        background: #fff;
        box-shadow:
          inset 0 0 0 1.5px var(--bb-line-strong),
          0 4px 0 var(--bb-line-strong);

        i {
          height: 8px;
          border-radius: 50%;
        }

        .pip {
          background: var(--bb-navy);
        }
      }

      .dice__die:first-child {
        transform: rotate(-8deg);
      }

      .dice__die:last-child {
        transform: rotate(6deg) translateY(6px);
      }

      @keyframes roll {
        0% {
          transform: none;
        }
        30% {
          transform: translateY(-14px) rotate(-120deg);
        }
        60% {
          transform: rotate(-260deg);
        }
        80%,
        100% {
          transform: rotate(-360deg);
        }
      }

      .clab {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid var(--bb-line);
        background: #fff;
      }
      .clab__sw { width: 32px; height: 32px; border-radius: 8px; background: #2563eb; }
      .clab__bars { display: grid; b { font: 700 11px var(--bb-font-mono); color: var(--bb-ink); } span { font-size: 10px; color: var(--bb-success); font-weight: 700; } }
      @keyframes hue-shift { to { filter: hue-rotate(48deg); } }
      .tlab { display: grid; gap: 5px; justify-items: center; }
      .tlab__chip { padding: 3px 9px; border-radius: 999px; border: 1px solid var(--bb-line); background: #fff; font: 600 10px var(--bb-font-mono); color: var(--bb-navy); }
      .tlab__chip.on { background: var(--bb-navy); color: #fff; border-color: var(--bb-navy); }
      .tlab__stat { font-size: 10px; color: var(--bb-muted); font-weight: 600; }
      .ctape {
        display: grid;
        gap: 3px;
        width: 124px;
        padding: 10px 12px;
        border-radius: 8px;
        border: 1px solid var(--bb-line);
        background: #fff;
        font-family: var(--bb-font-mono);
        span { font-size: 10px; color: var(--bb-muted); }
        b { font-size: 15px; color: var(--bb-navy); }
      }
      .spin {
        position: relative;
        display: grid;
        place-items: center;
        width: 86px;
        height: 86px;
      }
      .spin__pointer {
        position: absolute;
        top: -2px;
        z-index: 1;
        border-left: 6px solid transparent;
        border-right: 6px solid transparent;
        border-top: 11px solid var(--bb-navy);
      }
      .spin__disc {
        width: 78px;
        height: 78px;
        border-radius: 50%;
        background: conic-gradient(#0b1f3a 0 90deg, #2563eb 0 180deg, #0f766e 0 270deg, #d97706 0 360deg);
        box-shadow: inset 0 0 0 8px #fff, 0 0 0 1.5px var(--bb-line);
      }
      @keyframes spin-disc {
        from { transform: rotate(0deg); }
        to { transform: rotate(920deg); }
      }
      .wclocks {
        display: flex;
        gap: 5px;
        div {
          padding: 6px 7px;
          border-radius: 8px;
          border: 1px solid var(--bb-line);
          background: #fff;
          display: grid;
          text-align: center;
          small { font-size: 8px; font-weight: 700; color: var(--bb-muted); }
          b { font: 700 10px var(--bb-font-mono); color: var(--bb-navy); }
        }
        .on { border-color: var(--bb-accent); background: var(--bb-accent-soft); }
      }

      @media (prefers-reduced-motion: reduce) {
        * {
          animation: none !important;
        }
      }
    `,
  ],
})
export class ToolPreviewsComponent {
  @Input({ required: true }) id!: string;

  readonly cells4 = Array.from({ length: 4 });
  readonly cells9 = Array.from({ length: 9 });

  readonly passwords = ['k7#Rq!2mZp', 'Vx9&tL4@we', 'p3$Hn8*Yqa'];

  readonly names = ['Ava', 'Ben', 'Cleo', 'Dev'];

  readonly dice: number[][] = [
    [0, 2, 4, 6, 8],
    [2, 4, 6],
  ];
}
