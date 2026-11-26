import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ToyArtComponent } from '../toy-art/toy-art.component';

/** Mini scenes for the Chill category. Animations run only while the parent card is hovered or focused. */
@Component({
  selector: 'app-chill-previews',
  standalone: true,
  imports: [ToyArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (id) {
      @case ('bubble-pop') {
        <div class="float">
          @for (b of floaters; track $index) {
            <i [style.left.px]="b.x" [style.top.px]="b.y" [style.width.px]="b.s" [style.height.px]="b.s" [style.--i]="$index"></i>
          }
        </div>
      }
      @case ('bubble-wrap') {
        <div class="wrap">
          @for (cell of cells15; track $index) {
            <i [class.popped]="$index === 6 || $index === 12" [style.animation-delay.ms]="((($index * 7) % 15) * 160)"></i>
          }
        </div>
      }
      @case ('fidget-orb') {
        <div class="orb">
          <span class="orb__ring"></span>
          <span class="orb__ring orb__ring--late"></span>
          <span class="orb__core"></span>
        </div>
      }
      @case ('color-spill') {
        <div class="ink">
          <i class="ink__blob ink__blob--a"></i>
          <i class="ink__blob ink__blob--b"></i>
          <i class="ink__blob ink__blob--c"></i>
          <i class="ink__drop" style="left: 18px; top: 22px"></i>
          <i class="ink__drop" style="left: 128px; top: 70px"></i>
          <i class="ink__drop" style="left: 112px; top: 14px"></i>
        </div>
      }
      @case ('draw-doodle') {
        <div class="canvas">
          <svg viewBox="0 0 140 70">
            <path pathLength="1" d="M10 50 C 25 10, 40 10, 48 38 S 70 66, 82 34 S 108 6, 130 30" />
          </svg>
          <div class="canvas__swatches">
            <i style="background: var(--bb-navy)"></i>
            <i style="background: var(--bb-accent)"></i>
            <i style="background: var(--bb-success)"></i>
            <i style="background: #d9a441"></i>
          </div>
        </div>
      }
      @case ('sound-pad') {
        <div class="pads">
          @for (pad of padColors; track $index) {
            <i [style.--c]="pad" [style.--i]="padOrder[$index]"></i>
          }
        </div>
      }
      @case ('emoji-storm') {
        <div class="storm">
          @for (g of glyphs; track $index) {
            <span [style.left.px]="g.x" [style.top.px]="g.y" [style.color]="g.c" [style.--i]="$index">{{ g.g }}</span>
          }
        </div>
      }
      @case ('cat-chaos') {
        <svg class="cat" viewBox="0 0 120 90">
          <g class="cat__head">
            <path class="cat__fur" d="M24 32 L28 8 L44 22 Z M56 22 L72 8 L76 32 Z" />
            <ellipse class="cat__fur" cx="50" cy="44" rx="30" ry="25" />
            <ellipse class="cat__eye" cx="40" cy="40" rx="3" ry="4.5" />
            <ellipse class="cat__eye" cx="60" cy="40" rx="3" ry="4.5" />
            <path class="cat__nose" d="M47 50 h6 l-3 3.5 z" />
            <path class="cat__whisker" d="M14 48 h16 M15 56 l15 -3 M86 48 h-16 M85 56 l-15 -3" />
          </g>
          <g class="cat__yarn">
            <circle cx="102" cy="72" r="12" />
            <path d="M92 66 q10 6 20 0 M91 74 q11 6 22 0 M98 61 q-4 11 2 22" />
          </g>
        </svg>
      }
      @case ('rage-smash') {
        <svg class="plate" viewBox="0 0 100 100">
          <circle class="plate__rim" cx="50" cy="50" r="38" />
          <circle class="plate__well" cx="50" cy="50" r="26" />
          <path class="plate__crack" pathLength="1" d="M50 50 L36 30 L40 18 M50 50 L70 40 L84 44 M50 50 L46 70 L56 84" />
        </svg>
      }
      @case ('box-breathe') {
        <div class="breathe">
          <span class="breathe__orb"></span>
          <b>4 · 4 · 4 · 4</b>
        </div>
      }
      @case ('zen-sand') {
        <div class="sand">
          <span class="sand__dune"></span>
          <i class="sand__grain g1"></i>
          <i class="sand__grain g2"></i>
          <i class="sand__grain g3"></i>
        </div>
      }
      @case ('ambient-mixer') {
        <div class="mixer">
          <span class="mixer__bar b1"><i></i></span>
          <span class="mixer__bar b2"><i></i></span>
          <span class="mixer__bar b3"><i></i></span>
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
        .float i {
          animation: rise 2.6s ease-in infinite;
          animation-delay: calc(var(--i) * -430ms);
        }

        .wrap i {
          animation: pop 3s var(--bb-ease) infinite;
        }

        .orb__ring {
          animation: ripple 1.8s ease-out infinite;
        }

        .orb__ring--late {
          animation-delay: 0.9s;
        }

        .orb__core {
          animation: wobble 1.8s var(--bb-ease) infinite;
        }

        .ink__blob {
          animation: spread 2.4s var(--bb-ease) infinite alternate;
        }

        .ink__blob--b {
          animation-delay: 0.3s;
        }

        .ink__blob--c {
          animation-delay: 0.6s;
        }

        .canvas path {
          animation: draw 2.4s var(--bb-ease) infinite;
        }

        .pads i {
          animation: hit 1.6s steps(1) infinite;
          animation-delay: calc(var(--i) * 200ms);
        }

        .storm span {
          animation: fall 1.8s linear infinite;
          animation-delay: calc(var(--i) * -260ms);
        }

        .cat__head {
          animation: tilt 2s var(--bb-ease) infinite;
        }

        .cat__eye {
          animation: blink 2s steps(1) infinite;
        }

        .cat__yarn {
          animation: roll 2s var(--bb-ease) infinite;
        }

        .plate {
          animation: shake 1.6s linear infinite;
        }

        .plate__crack {
          animation: crack 1.6s steps(3) infinite;
        }
        .breathe__orb { animation: breathe-orb 3.6s ease-in-out infinite; }
        .sand__grain { animation: fall 1.4s linear infinite; }
        .mixer__bar i { animation: wave-eq 1.2s ease-in-out infinite alternate; }
      }

      /* Bubble pop */
      .float {
        position: relative;
        width: 170px;
        height: 110px;

        i {
          position: absolute;
          border-radius: 50%;
          background: radial-gradient(circle at 32% 28%, #fff 0 18%, rgba(255, 255, 255, 0.2) 40%, rgba(58, 99, 216, 0.22) 100%);
          box-shadow:
            inset 0 0 0 1.5px rgba(58, 99, 216, 0.35),
            inset -3px -4px 8px rgba(162, 98, 44, 0.18);
        }
      }

      @keyframes rise {
        0% {
          opacity: 0;
          transform: translateY(26px) scale(0.7);
        }
        20% {
          opacity: 1;
        }
        85% {
          opacity: 1;
          transform: translateY(-16px) scale(1);
        }
        100% {
          opacity: 0;
          transform: translateY(-20px) scale(1.4);
        }
      }

      /* Bubble wrap */
      .wrap {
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

        .popped {
          transform: scale(0.55);
          opacity: 0.35;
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

      /* Fidget orb */
      .orb {
        display: grid;
        place-items: center;
        width: 110px;
        height: 110px;

        span {
          grid-area: 1 / 1;
          border-radius: 50%;
        }
      }

      .orb__core {
        width: 60px;
        height: 60px;
        background: radial-gradient(circle at 32% 28%, #fff 0 10%, #f6c9a0 35%, #c9783a 80%, #8f4f1d);
        box-shadow: 0 10px 22px rgba(162, 98, 44, 0.3);
      }

      .orb__ring {
        width: 60px;
        height: 60px;
        border: 2px solid rgba(162, 98, 44, 0.35);
        transform: scale(1.35);
      }

      .orb__ring--late {
        transform: scale(1.7);
        opacity: 0.5;
      }

      @keyframes ripple {
        from {
          transform: scale(1);
          opacity: 1;
        }
        to {
          transform: scale(1.85);
          opacity: 0;
        }
      }

      @keyframes wobble {
        0%,
        100% {
          transform: none;
        }
        30% {
          transform: scale(1.08, 0.94);
        }
        60% {
          transform: scale(0.96, 1.05);
        }
      }

      /* Ink spill */
      .ink {
        position: relative;
        width: 150px;
        height: 100px;
      }

      .ink__blob {
        position: absolute;
        border-radius: 58% 42% 55% 45% / 48% 60% 40% 52%;
      }

      .ink__blob--a {
        left: 26px;
        top: 18px;
        width: 64px;
        height: 58px;
        background: var(--bb-navy);
      }

      .ink__blob--b {
        left: 70px;
        top: 34px;
        width: 50px;
        height: 46px;
        background: var(--bb-accent);
        mix-blend-mode: multiply;
      }

      .ink__blob--c {
        left: 92px;
        top: 12px;
        width: 30px;
        height: 28px;
        background: #d9a441;
        mix-blend-mode: multiply;
      }

      .ink__drop {
        position: absolute;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--bb-navy);
      }

      @keyframes spread {
        to {
          border-radius: 42% 58% 45% 55% / 60% 44% 56% 40%;
          transform: scale(1.18) rotate(8deg);
        }
      }

      /* Blank canvas */
      .canvas {
        display: grid;
        gap: 6px;
        width: 156px;
        padding: 8px 10px;
        border-radius: 8px;
        background:
          radial-gradient(circle at 1px 1px, rgba(11, 31, 58, 0.1) 1px, transparent 0) 0 0 / 10px 10px,
          #fff;
        box-shadow: 0 4px 12px rgba(11, 31, 58, 0.08);

        path {
          fill: none;
          stroke: var(--bb-accent);
          stroke-width: 4;
          stroke-linecap: round;
          stroke-dasharray: 1;
        }
      }

      .canvas__swatches {
        display: flex;
        gap: 5px;

        i {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        i:nth-child(2) {
          box-shadow: 0 0 0 2px #fff, 0 0 0 3.5px var(--bb-accent);
        }
      }

      @keyframes draw {
        0%,
        10% {
          stroke-dashoffset: 1;
        }
        70%,
        100% {
          stroke-dashoffset: 0;
        }
      }

      /* Sound pad */
      .pads {
        display: grid;
        grid-template-columns: repeat(4, 28px);
        gap: 6px;

        i {
          height: 28px;
          border-radius: 7px;
          background: color-mix(in srgb, var(--c) 18%, #fff);
          box-shadow: inset 0 -3px 0 color-mix(in srgb, var(--c) 30%, transparent);
        }

        i:nth-child(3),
        i:nth-child(6) {
          background: var(--c);
        }
      }

      @keyframes hit {
        0% {
          background: var(--c);
          transform: scale(0.92);
        }
        12%,
        100% {
          background: color-mix(in srgb, var(--c) 18%, #fff);
          transform: none;
        }
      }

      /* Glyph storm */
      .storm {
        position: relative;
        width: 170px;
        height: 116px;
        overflow: hidden;

        span {
          position: absolute;
          font-size: 17px;
          line-height: 1;
        }
      }

      @keyframes fall {
        from {
          transform: translateY(-110px) rotate(0);
        }
        to {
          transform: translateY(40px) rotate(160deg);
        }
      }

      /* Cat chaos */
      .cat {
        width: 140px;
        overflow: visible;
      }

      .cat__fur {
        fill: #f3e3cf;
        stroke: var(--bb-navy);
        stroke-width: 2.5;
        stroke-linejoin: round;
      }

      .cat__eye {
        fill: var(--bb-navy);
        transform-box: fill-box;
        transform-origin: center;
      }

      .cat__nose {
        fill: #e07a6a;
      }

      .cat__whisker {
        fill: none;
        stroke: var(--bb-navy);
        stroke-width: 1.5;
        stroke-linecap: round;
      }

      .cat__head {
        transform-box: fill-box;
        transform-origin: 50% 80%;
      }

      .cat__yarn {
        transform-box: fill-box;
        transform-origin: center;

        circle {
          fill: var(--bb-accent);
        }

        path {
          fill: none;
          stroke: rgba(255, 255, 255, 0.55);
          stroke-width: 1.5;
        }
      }

      @keyframes tilt {
        0%,
        100% {
          transform: none;
        }
        40% {
          transform: rotate(-9deg);
        }
        70% {
          transform: rotate(6deg);
        }
      }

      @keyframes blink {
        0%,
        45% {
          transform: none;
        }
        48% {
          transform: scaleY(0.1);
        }
        52%,
        100% {
          transform: none;
        }
      }

      @keyframes roll {
        0%,
        100% {
          transform: none;
        }
        50% {
          transform: translateX(-14px) rotate(-200deg);
        }
      }

      /* Rage smash */
      .plate {
        width: 96px;
      }

      .plate__rim {
        fill: #fff;
        stroke: var(--bb-line-strong);
        stroke-width: 3;
      }

      .plate__well {
        fill: var(--bb-soft);
        stroke: var(--bb-line);
        stroke-width: 1.5;
      }

      .plate__crack {
        fill: none;
        stroke: var(--bb-navy);
        stroke-width: 2.2;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-dasharray: 1;
        stroke-dashoffset: 0.55;
      }

      @keyframes shake {
        0%,
        100% {
          transform: none;
        }
        10% {
          transform: translate(-3px, 1px) rotate(-3deg);
        }
        20% {
          transform: translate(3px, -1px) rotate(3deg);
        }
        30% {
          transform: none;
        }
      }

      @keyframes crack {
        from {
          stroke-dashoffset: 1;
        }
        to {
          stroke-dashoffset: 0;
        }
      }

      .breathe {
        display: grid;
        place-items: center;
        gap: 6px;
        b { font: 700 10px var(--bb-font-mono); color: var(--bb-navy); }
      }
      .breathe__orb {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #93c5fd, #2563eb);
        opacity: 0.35;
      }
      @keyframes breathe-orb {
        50% { transform: scale(1.24); opacity: 0.6; }
      }
      .sand {
        position: relative;
        width: 136px;
        height: 76px;
        border-radius: 10px;
        border: 1px solid var(--bb-line);
        background: #f8fafd;
        overflow: hidden;
      }
      .sand__dune {
        position: absolute;
        inset: auto -10px -22px;
        height: 46px;
        border-radius: 50%;
        background: #e5b762;
      }
      .sand__grain {
        position: absolute;
        top: 12px;
        width: 5px;
        height: 5px;
        border-radius: 1px;
        background: #d99b38;
      }
      .g1 { left: 48px; }
      .g2 { left: 66px; }
      .g3 { left: 84px; }
      .mixer {
        display: flex;
        align-items: end;
        gap: 10px;
        height: 62px;
      }
      .mixer__bar {
        width: 10px;
        height: 56px;
        border-radius: 999px;
        background: var(--bb-bg-deep);
        display: flex;
        align-items: end;
        overflow: hidden;
        i { width: 100%; height: 60%; border-radius: inherit; background: var(--bb-navy); }
      }
      .b2 i { height: 85%; background: var(--bb-accent); }
      .b3 i { height: 42%; }
      @keyframes wave-eq {
        to { transform: scaleY(0.45); transform-origin: bottom; }
      }

      @media (prefers-reduced-motion: reduce) {
        * {
          animation: none !important;
        }
      }
    `,
  ],
})
export class ChillPreviewsComponent {
  @Input({ required: true }) id!: string;

  readonly cells15 = Array.from({ length: 15 });

  readonly floaters = [
    { x: 18, y: 56, s: 30 },
    { x: 58, y: 20, s: 22 },
    { x: 84, y: 58, s: 38 },
    { x: 130, y: 30, s: 24 },
    { x: 40, y: 82, s: 16 },
    { x: 136, y: 78, s: 14 },
  ];

  readonly padColors = ['#3a63d8', '#1f7a52', '#d9a441', '#b4372f', '#1f7a52', '#3a63d8', '#b4372f', '#d9a441'];
  readonly padOrder = [0, 3, 6, 1, 5, 2, 7, 4];

  readonly glyphs = [
    { g: '★', x: 14, y: 70, c: '#d9a441' },
    { g: '◆', x: 44, y: 28, c: '#3a63d8' },
    { g: '●', x: 72, y: 84, c: '#1f7a52' },
    { g: '▲', x: 98, y: 44, c: '#b4372f' },
    { g: '♥', x: 128, y: 76, c: '#b4372f' },
    { g: '✦', x: 146, y: 22, c: '#0b1f3a' },
    { g: '■', x: 26, y: 8, c: '#0b1f3a' },
  ];
}
