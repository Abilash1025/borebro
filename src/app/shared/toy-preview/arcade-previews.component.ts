import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ToyArtComponent } from '../toy-art/toy-art.component';

type Light = 'on' | 'off' | 'toggle';

const LIGHT_KEYS: Record<string, Light> = { '1': 'on', '0': 'off', t: 'toggle' };

function parseLights(rows: string[]): Light[] {
  return rows
    .join('')
    .split('')
    .map((ch) => LIGHT_KEYS[ch] ?? 'off');
}

/** Mini scenes for the Arcade, Sort and Idle categories. Animations run only while the parent card is hovered or focused. */
@Component({
  selector: 'app-arcade-previews',
  standalone: true,
  imports: [ToyArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (id) {
      @case ('snake') {
        <div class="snake">
          <svg viewBox="0 0 160 100">
            <path class="snake__body" d="M20 80 H70 V40 H120 V20" />
            <circle class="snake__food" cx="140" cy="20" r="5" />
          </svg>
        </div>
      }
      @case ('brick-breaker') {
        <div class="bricks">
          <div class="bricks__wall">
            @for (brick of bricks; track $index) {
              <i [class]="brick" [class.row-1]="$index < 6" [class.row-2]="$index >= 6 && $index < 12"></i>
            }
          </div>
          <span class="bricks__ball"></span>
          <span class="bricks__paddle"></span>
        </div>
      }
      @case ('simon') {
        <div class="simon">
          @for (quad of cells4; track $index) {
            <i [style.--i]="$index"></i>
          }
          <span></span>
        </div>
      }
      @case ('tic-tac-toe') {
        <div class="ttt">
          @for (mark of ticTacToe; track $index) {
            <i [class.o]="mark === 'O'">{{ mark }}</i>
          }
          <span class="ttt__win"></span>
        </div>
      }
      @case ('typing-dash') {
        <div class="typing">
          <div class="typing__line">
            <span class="typing__ghost">{{ typingText }}</span>
            <span class="typing__typed">{{ typingText }}</span>
          </div>
          <div class="typing__meta">
            <b>72 wpm</b>
            <span class="typing__bar"><i></i></span>
          </div>
        </div>
      }
      @case ('reaction-lab') {
        <div class="react">
          <div class="react__pad">
            <span class="react__wait">wait…</span>
            <span class="react__go">TAP!</span>
          </div>
          <b>212 ms</b>
        </div>
      }
      @case ('mole-mash') {
        <div class="moles">
          @for (hole of cells6; track $index) {
            <span class="moles__hole" [style.--i]="$index">
              <i [class.up]="$index === 4"></i>
            </span>
          }
        </div>
      }
      @case ('lights-out') {
        <div class="lights">
          @for (light of lights; track $index) {
            <i [class]="light"></i>
          }
        </div>
      }
      @case ('color-sort') {
        <div class="sort">
          @for (tube of tubes; track $index; let t = $index) {
            <div class="sort__tube">
              @for (layer of tube; track $index) {
                <i [class]="layer" [class.mover]="t === 0 && $last"></i>
              }
            </div>
          }
        </div>
      }
      @case ('desk-clicker') {
        <div class="clicker">
          <b class="clicker__count">1,284</b>
          <span class="clicker__btn">
            <svg viewBox="0 0 24 24"><path d="M6 3l12 9-5.5 1.2L16 20l-2.6 1.2-3-6.8L6 18z" /></svg>
          </span>
          @for (plus of cells3; track $index) {
            <span class="clicker__plus" [style.--i]="$index">+1</span>
          }
        </div>
      }
      @case ('stack-tower') {
        <div class="tower">
          <i class="slab s1"></i>
          <i class="slab s2"></i>
          <i class="slab s3"></i>
          <i class="slab s4 mover"></i>
        </div>
      }
      @case ('target-tap') {
        <div class="bullseye">
          <span class="ring r1"></span>
          <span class="ring r2"></span>
          <span class="ring r3"></span>
        </div>
      }
      @case ('block-fit') {
        <div class="bfit">
          @for (on of bfitCells; track $index) {
            <i [class.on]="on" [class.row]="$index >= 12"></i>
          }
        </div>
      }
      @case ('pipe-link') {
        <svg class="pipe-svg" viewBox="0 0 120 76">
          <path class="pipe-track" d="M14 18 H60 V58 H106" />
          <path class="pipe-flow" pathLength="1" d="M14 18 H60 V58 H106" />
          <circle cx="14" cy="18" r="5" fill="#2563eb" />
          <circle cx="106" cy="58" r="5" fill="#1f4d3a" />
        </svg>
      }
      @case ('desk-cafe') {
        <div class="cafe">
          <span class="cafe__steam"><i></i><i></i></span>
          <span class="cafe__cup"><b>☕</b></span>
          <span class="cafe__tag">+$4</span>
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
        .snake__body {
          animation: crawl 3s linear infinite;
        }

        .snake__food {
          animation: blink 1s steps(2) infinite;
        }

        .bricks__ball {
          animation: ball 2.4s linear infinite;
        }

        .bricks__paddle {
          animation: paddle 2.4s var(--bb-ease) infinite;
        }

        .bricks__wall .hit {
          animation: smash 2.4s linear infinite;
        }

        .simon i {
          animation: lit 2s steps(1) infinite;
          animation-delay: calc(var(--i) * 500ms);
        }

        .ttt__win {
          animation: strike 2.4s var(--bb-ease) infinite;
        }

        .typing__typed {
          animation: type 3s steps(12) infinite;
        }

        .typing__bar i {
          animation: progress 3s steps(12) infinite;
        }

        .react__pad {
          animation: go 2.2s steps(1) infinite;
        }

        .react__wait {
          animation: hide 2.2s steps(1) infinite;
        }

        .react__go {
          animation: show 2.2s steps(1) infinite;
        }

        .moles__hole i {
          animation: pop-up 2.4s var(--bb-ease) infinite;
          animation-delay: calc(var(--i) * 380ms);
        }

        .lights .toggle {
          animation: toggle 1.6s steps(1) infinite;
        }

        .sort .mover {
          animation: pour 2.8s var(--bb-ease) infinite;
        }

        .clicker__btn {
          animation: press 0.9s var(--bb-ease) infinite;
        }

        .clicker__plus {
          animation: float-up 0.9s var(--bb-ease) infinite;
          animation-delay: calc(var(--i) * 300ms);
        }
        .tower .mover { animation: glide-slab 1.6s ease-in-out infinite alternate; }
        .bullseye .r1 { animation: pulse-ring 1.6s ease-out infinite; }
        .bfit .row { animation: glow-row 1.8s var(--bb-ease) infinite; }
        .pipe-flow { animation: flow-pipe 2s linear infinite; }
        .cafe__tag { animation: float-up 1.4s var(--bb-ease) infinite; }
      }

      /* Snake */
      .snake {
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

      .snake__body {
        fill: none;
        stroke: var(--bb-success);
        stroke-width: 9;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-dasharray: 70 400;
        stroke-dashoffset: -60;
      }

      .snake__food {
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

      /* Brick breaker */
      .bricks {
        position: relative;
        width: 154px;
        height: 100px;
        border-radius: 10px;
        background: #f0f3f8;
      }

      .bricks__wall {
        display: grid;
        grid-template-columns: repeat(6, 20px);
        gap: 3px;
        padding: 9px 0 0 9px;

        i {
          height: 8px;
          border-radius: 2px;
          background: var(--bb-accent);
        }

        .row-1 {
          background: var(--bb-danger);
        }

        .row-2 {
          background: var(--bb-warn);
        }

        .gone {
          visibility: hidden;
        }
      }

      .bricks__ball {
        position: absolute;
        top: 66px;
        left: 66px;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--bb-navy);
      }

      .bricks__paddle {
        position: absolute;
        bottom: 8px;
        left: 50px;
        width: 40px;
        height: 6px;
        border-radius: 3px;
        background: var(--bb-navy);
      }

      @keyframes ball {
        0%,
        100% {
          transform: none;
        }
        25% {
          transform: translate(30px, -42px);
        }
        50% {
          transform: translate(66px, 10px);
        }
        75% {
          transform: translate(28px, -42px);
        }
      }

      @keyframes paddle {
        0%,
        100% {
          transform: none;
        }
        50% {
          transform: translateX(52px);
        }
      }

      @keyframes smash {
        0%,
        24% {
          opacity: 1;
        }
        26%,
        100% {
          opacity: 0;
        }
      }

      /* Simon */
      .simon {
        position: relative;
        display: grid;
        grid-template-columns: repeat(2, 40px);
        gap: 5px;

        i {
          height: 40px;
          opacity: 0.3;
        }

        i:nth-child(1) {
          border-radius: 40px 4px 4px 4px;
          background: var(--bb-success);
        }

        i:nth-child(2) {
          border-radius: 4px 40px 4px 4px;
          background: var(--bb-danger);
          opacity: 1;
        }

        i:nth-child(3) {
          border-radius: 4px 4px 4px 40px;
          background: #d9a441;
        }

        i:nth-child(4) {
          border-radius: 4px 4px 40px 4px;
          background: var(--bb-accent);
        }

        span {
          position: absolute;
          inset: 50% auto auto 50%;
          width: 28px;
          height: 28px;
          border: 4px solid var(--bb-soft);
          border-radius: 50%;
          background: var(--bb-navy);
          transform: translate(-50%, -50%);
        }
      }

      @keyframes lit {
        0% {
          opacity: 1;
        }
        25%,
        100% {
          opacity: 0.3;
        }
      }

      /* Tic-tac-toe */
      .ttt {
        position: relative;
        display: grid;
        grid-template-columns: repeat(3, 28px);
        gap: 3px;
        background: var(--bb-line-strong);

        i {
          display: grid;
          place-items: center;
          height: 28px;
          background: var(--bb-soft);
          font: 700 15px var(--bb-font-mono);
          font-style: normal;
          color: var(--bb-navy);
        }

        .o {
          color: var(--bb-accent);
        }
      }

      .ttt__win {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 116px;
        height: 4px;
        border-radius: 2px;
        background: var(--bb-success);
        transform: translate(-50%, -50%) rotate(45deg) scaleX(0);
      }

      @keyframes strike {
        0%,
        20% {
          transform: translate(-50%, -50%) rotate(45deg) scaleX(0);
        }
        45%,
        90% {
          transform: translate(-50%, -50%) rotate(45deg) scaleX(1);
        }
      }

      /* Typing dash */
      .typing {
        display: grid;
        gap: 10px;
        width: 160px;
        padding: 12px;
        border-radius: 10px;
        background: #fff;
        box-shadow: inset 0 0 0 1px var(--bb-line);
      }

      .typing__line {
        position: relative;
        font: 500 11px var(--bb-font-mono);
        white-space: nowrap;
      }

      .typing__ghost {
        color: var(--bb-line-strong);
      }

      .typing__typed {
        position: absolute;
        inset: 0 auto 0 0;
        width: 58%;
        overflow: hidden;
        border-right: 2px solid var(--bb-accent);
        color: var(--bb-ink);
      }

      .typing__meta {
        display: flex;
        align-items: center;
        gap: 8px;

        b {
          font: 600 10px var(--bb-font-mono);
          color: var(--bb-success);
        }
      }

      .typing__bar {
        flex: 1;
        height: 4px;
        border-radius: 2px;
        background: var(--bb-bg-deep);

        i {
          display: block;
          width: 58%;
          height: 100%;
          border-radius: inherit;
          background: var(--bb-success);
        }
      }

      @keyframes type {
        from {
          width: 30%;
        }
        to {
          width: 100%;
        }
      }

      @keyframes progress {
        from {
          width: 30%;
        }
        to {
          width: 100%;
        }
      }

      /* Reaction lab */
      .react {
        display: grid;
        justify-items: center;
        gap: 8px;

        b {
          padding: 2px 8px;
          border-radius: 6px;
          background: var(--bb-bg-deep);
          font: 600 10px var(--bb-font-mono);
          color: var(--bb-ink);
        }
      }

      .react__pad {
        position: relative;
        display: grid;
        place-items: center;
        width: 76px;
        height: 76px;
        border-radius: 50%;
        background: var(--bb-danger);
        box-shadow: 0 0 0 6px var(--bb-danger-soft);
        font: 700 12px var(--bb-font-mono);
        color: #fff;

        span {
          grid-area: 1 / 1;
        }
      }

      .react__go {
        opacity: 0;
      }

      @keyframes go {
        0% {
          background: var(--bb-danger);
          box-shadow: 0 0 0 6px var(--bb-danger-soft);
        }
        55% {
          background: var(--bb-success);
          box-shadow: 0 0 0 6px var(--bb-success-soft);
        }
      }

      @keyframes hide {
        0% {
          opacity: 1;
        }
        55% {
          opacity: 0;
        }
      }

      @keyframes show {
        0% {
          opacity: 0;
        }
        55% {
          opacity: 1;
        }
      }

      /* Mole mash */
      .moles {
        display: grid;
        grid-template-columns: repeat(3, 46px);
        gap: 6px 14px;
      }

      .moles__hole {
        position: relative;
        display: block;
        height: 46px;
        overflow: hidden;

        &::before {
          content: '';
          position: absolute;
          inset: auto 0 0;
          height: 16px;
          border-radius: 50%;
          background: #3b2a1f;
          opacity: 0.75;
        }

        &::after {
          content: '';
          position: absolute;
          inset: auto -2px -6px;
          height: 12px;
          border-radius: 50%;
          background: #c9b49a;
        }

        i {
          position: absolute;
          bottom: 5px;
          left: 10px;
          width: 26px;
          height: 32px;
          border-radius: 13px 13px 6px 6px;
          background:
            radial-gradient(circle at 35% 34%, var(--bb-navy) 0 2px, transparent 2.5px),
            radial-gradient(circle at 65% 34%, var(--bb-navy) 0 2px, transparent 2.5px),
            radial-gradient(ellipse at 50% 56%, #f0b8a8 0 3px, transparent 3.5px),
            var(--bb-warn);
          transform: translateY(110%);
        }

        .up {
          transform: translateY(10%);
        }
      }

      @keyframes pop-up {
        0%,
        10% {
          transform: translateY(110%);
        }
        25%,
        45% {
          transform: translateY(10%);
        }
        60%,
        100% {
          transform: translateY(110%);
        }
      }

      /* Lights out */
      .lights {
        display: grid;
        grid-template-columns: repeat(5, 16px);
        gap: 4px;
        padding: 6px;
        border-radius: 9px;
        background: var(--bb-navy);

        i {
          height: 16px;
          border-radius: 4px;
          background: #24375a;
        }

        .on,
        .toggle {
          background: #f5c451;
          box-shadow: 0 0 8px rgba(245, 196, 81, 0.55);
        }
      }

      @keyframes toggle {
        50% {
          background: #24375a;
          box-shadow: none;
        }
      }

      /* Color sort */
      .sort {
        display: flex;
        align-items: flex-end;
        gap: 12px;
      }

      .sort__tube {
        display: flex;
        flex-direction: column-reverse;
        gap: 2px;
        width: 22px;
        height: 66px;
        padding: 3px;
        border: 2px solid var(--bb-line-strong);
        border-top: 0;
        border-radius: 0 0 11px 11px;
        background: rgba(255, 255, 255, 0.7);

        i {
          flex: none;
          height: 13px;
          border-radius: 3px;
        }

        i:first-child {
          border-radius: 3px 3px 8px 8px;
        }
      }

      .c-blue {
        background: var(--bb-accent);
      }

      .c-green {
        background: var(--bb-success);
      }

      .c-amber {
        background: #d9a441;
      }

      .c-red {
        background: var(--bb-danger);
      }

      @keyframes pour {
        0%,
        12% {
          transform: none;
        }
        32% {
          transform: translateY(-30px);
        }
        58% {
          transform: translate(76px, -30px);
        }
        78%,
        100% {
          transform: translate(76px, 0);
        }
      }

      /* Desk clicker */
      .clicker {
        position: relative;
        display: grid;
        justify-items: center;
        gap: 8px;
      }

      .clicker__count {
        font: 600 15px var(--bb-font-mono);
        letter-spacing: -0.03em;
        color: var(--bb-ink);
      }

      .clicker__btn {
        display: grid;
        place-items: center;
        width: 62px;
        height: 62px;
        border-radius: 50%;
        background: var(--bb-navy);
        box-shadow:
          inset 0 -5px 0 rgba(0, 0, 0, 0.25),
          0 0 0 5px var(--bb-navy-soft);

        svg {
          width: 24px;
          fill: #fff;
        }
      }

      .clicker__plus {
        position: absolute;
        top: 34px;
        left: calc(50% + 18px + var(--i) * 6px);
        font: 700 11px var(--bb-font-mono);
        color: var(--bb-success);
        opacity: 0;
      }

      @keyframes press {
        0%,
        100% {
          transform: none;
        }
        15% {
          transform: scale(0.9);
        }
      }

      @keyframes float-up {
        from {
          opacity: 1;
          transform: none;
        }
        to {
          opacity: 0;
          transform: translateY(-26px);
        }
      }

      .tower {
        display: grid;
        justify-items: center;
        gap: 4px;
        .slab { height: 11px; border-radius: 4px; background: var(--bb-navy); }
        .s1 { width: 92px; }
        .s2 { width: 78px; background: #1d4ed8; }
        .s3 { width: 64px; background: #2563eb; }
        .s4 { width: 52px; background: #d97706; }
      }
      @keyframes glide-slab {
        from { transform: translateX(-18px); }
        to { transform: translateX(18px); }
      }
      .bullseye {
        position: relative;
        width: 72px;
        height: 72px;
        display: grid;
        place-items: center;
        .ring { position: absolute; border-radius: 50%; }
        .r1 { width: 72px; height: 72px; background: rgba(220, 38, 38, 0.16); }
        .r2 { width: 46px; height: 46px; border: 4px solid #dc2626; background: #fff; }
        .r3 { width: 18px; height: 18px; background: #dc2626; }
      }
      @keyframes pulse-ring {
        50% { transform: scale(1.12); }
      }
      .bfit {
        display: grid;
        grid-template-columns: repeat(4, 18px);
        gap: 3px;
        padding: 5px;
        border-radius: 8px;
        background: #dfe5ee;
        i { height: 18px; border-radius: 4px; background: #fff; }
        .on { background: var(--bb-navy); }
        .row { background: var(--bb-accent); }
      }
      @keyframes glow-row {
        50% { opacity: 0.45; }
      }
      .pipe-svg { width: 120px; }
      .pipe-track { fill: none; stroke: #cbd5e1; stroke-width: 10; stroke-linecap: round; stroke-linejoin: round; }
      .pipe-flow { fill: none; stroke: #2563eb; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 0.35 0.65; }
      @keyframes flow-pipe {
        to { stroke-dashoffset: -1; }
      }
      .cafe {
        position: relative;
        display: grid;
        justify-items: center;
        gap: 4px;
        .cafe__cup {
          display: grid;
          place-items: center;
          width: 58px;
          height: 50px;
          border-radius: 10px 10px 22px 22px;
          background: var(--bb-navy);
          color: #fff;
          font-size: 22px;
        }
        .cafe__tag {
          position: absolute;
          top: -6px;
          right: -18px;
          font: 700 11px var(--bb-font-mono);
          color: var(--bb-success);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        * {
          animation: none !important;
        }
      }
    `,
  ],
})
export class ArcadePreviewsComponent {
  @Input({ required: true }) id!: string;

  readonly cells3 = Array.from({ length: 3 });
  readonly cells4 = Array.from({ length: 4 });
  readonly cells6 = Array.from({ length: 6 });

  readonly bricks = ['', '', 'gone', '', '', '', '', 'hit', '', '', 'gone', '', '', '', '', 'gone', '', ''];

  readonly ticTacToe = ['X', 'O', '', '', 'X', 'O', 'O', '', 'X'];

  readonly typingText = 'quick brown fox jumps';

  readonly lights = parseLights(['10001', '01t10', '0ttt0', '01t10', '10001']);

  readonly tubes = [
    ['c-blue', 'c-amber', 'c-blue', 'c-red'],
    ['c-amber', 'c-green', 'c-amber'],
    ['c-green', 'c-red', 'c-red'],
    ['c-green', 'c-blue'],
  ];

  readonly bfitCells = [1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1];
}
