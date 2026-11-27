import { Component, Input } from '@angular/core';

/** One cohesive navy line icon per toy. Unknown ids fall back to a neutral mark. */
@Component({
  selector: 'app-toy-art',
  standalone: true,
  template: `
    <svg viewBox="0 0 64 64" [attr.width]="size" [attr.height]="size" aria-hidden="true">
      @switch (id) {
        @case ('twenty48') {
          <rect class="t" x="8" y="8" width="22" height="22" rx="5" />
          <rect class="f" x="34" y="8" width="22" height="22" rx="5" />
          <rect class="s" x="8" y="34" width="22" height="22" rx="5" />
          <rect class="t" x="34" y="34" width="22" height="22" rx="5" />
          <text x="45" y="23.5" class="lbl inv">2</text>
          <text x="19" y="49.5" class="lbl">4</text>
        }
        @case ('daily-word') {
          <rect class="f" x="6" y="22" width="16" height="20" rx="3" />
          <rect class="s" x="24" y="22" width="16" height="20" rx="3" />
          <rect class="t" x="42" y="22" width="16" height="20" rx="3" />
          <text x="14" y="36.5" class="lbl inv sm">W</text>
          <text x="32" y="36.5" class="lbl sm">O</text>
          <text x="50" y="36.5" class="lbl sm">R</text>
        }
        @case ('minesweeper') {
          <rect class="s" x="8" y="8" width="48" height="48" rx="6" />
          <path class="s" d="M24 8v48M40 8v48M8 24h48M8 40h48" />
          <circle class="f" cx="32" cy="32" r="5" />
          <path class="s" d="M44 46v-8l6 3-6 3" />
          <text x="16" y="20.5" class="lbl sm">1</text>
        }
        @case ('mini-sudoku') {
          <rect class="s" x="8" y="8" width="48" height="48" rx="6" />
          <path class="s thin" d="M8 24h48M8 40h48M24 8v48M40 8v48" />
          <path class="s" d="M32 8v48M8 32h48" />
          <text x="16" y="20.5" class="lbl sm">3</text>
          <text x="48" y="52.5" class="lbl sm">5</text>
          <rect class="t" x="25" y="25" width="14" height="14" rx="2" />
        }
        @case ('memory-grid') {
          <rect class="f" x="10" y="10" width="20" height="20" rx="5" />
          <rect class="s" x="34" y="10" width="20" height="20" rx="5" />
          <rect class="s" x="10" y="34" width="20" height="20" rx="5" />
          <rect class="f" x="34" y="34" width="20" height="20" rx="5" />
          <circle class="inv-f" cx="20" cy="20" r="4" />
          <circle class="inv-f" cx="44" cy="44" r="4" />
        }
        @case ('maze-minute') {
          <rect class="s" x="8" y="8" width="48" height="48" rx="6" />
          <path class="s" d="M8 22h30M26 22v14M18 36h28M46 22v22M18 46h20M38 8v8" />
          <circle class="f" cx="15" cy="15" r="3.5" />
          <path class="s" d="M50 56v-6" />
        }
        @case ('odd-one') {
          <circle class="t" cx="18" cy="18" r="8" />
          <circle class="t" cx="46" cy="18" r="8" />
          <circle class="f" cx="18" cy="46" r="8" />
          <circle class="t" cx="46" cy="46" r="8" />
        }
        @case ('snake') {
          <path class="s thick" d="M12 48h16a8 8 0 0 0 0-16H20a8 8 0 0 1 0-16h22" />
          <circle class="f" cx="46" cy="16" r="5" />
          <circle class="t" cx="48" cy="44" r="5" />
        }
        @case ('brick-breaker') {
          <rect class="f" x="8" y="10" width="14" height="7" rx="2" />
          <rect class="f" x="25" y="10" width="14" height="7" rx="2" />
          <rect class="t" x="42" y="10" width="14" height="7" rx="2" />
          <rect class="t" x="16" y="20" width="14" height="7" rx="2" />
          <rect class="f" x="34" y="20" width="14" height="7" rx="2" />
          <circle class="f" cx="30" cy="40" r="4" />
          <rect class="f" x="20" y="50" width="24" height="5" rx="2.5" />
        }
        @case ('simon') {
          <path class="f" d="M30 8a24 24 0 0 0-22 22h22z" />
          <path class="t" d="M34 8a24 24 0 0 1 22 22H34z" />
          <path class="t" d="M30 56A24 24 0 0 1 8 34h22z" />
          <path class="s" d="M34 56a24 24 0 0 0 22-22H34z" />
        }
        @case ('tic-tac-toe') {
          <path class="s" d="M25 10v44M39 10v44M10 25h44M10 39h44" />
          <path class="s thick" d="M13 13l8 8M21 13l-8 8" />
          <circle class="s thick" cx="32" cy="32" r="4" />
          <path class="s thick" d="M43 43l8 8M51 43l-8 8" />
        }
        @case ('typing-dash') {
          <rect class="s" x="6" y="18" width="52" height="30" rx="6" />
          <path class="s" d="M14 27h4M24 27h4M34 27h4M44 27h6M14 35h4M24 35h4M34 35h4M44 35h6" />
          <rect class="f" x="20" y="40" width="24" height="4" rx="2" />
        }
        @case ('reaction-lab') {
          <circle class="s" cx="32" cy="34" r="20" />
          <path class="s" d="M32 34V22M28 8h8M32 8v6" />
          <path class="f" d="M32 34l9 7-2 2z" />
        }
        @case ('focus-timer') {
          <circle class="s" cx="32" cy="34" r="20" />
          <path class="f" d="M32 34V14a20 20 0 0 1 17.3 30z" />
          <path class="s" d="M26 8h12" />
        }
        @case ('scratch-pad') {
          <rect class="s" x="14" y="8" width="36" height="48" rx="5" />
          <path class="s" d="M22 20h20M22 28h20M22 36h12" />
          <path class="f" d="M40 44l8-8 4 4-8 8h-4z" />
        }
        @case ('password-forge') {
          <rect class="s" x="12" y="28" width="40" height="28" rx="6" />
          <path class="s" d="M20 28v-6a12 12 0 0 1 24 0v6" />
          <circle class="f" cx="24" cy="42" r="2.5" />
          <circle class="f" cx="32" cy="42" r="2.5" />
          <circle class="f" cx="40" cy="42" r="2.5" />
        }
        @case ('unit-lab') {
          <rect class="s" x="6" y="22" width="52" height="20" rx="4" />
          <path class="s" d="M14 22v8M22 22v5M30 22v8M38 22v5M46 22v8" />
          <path class="s" d="M20 52h24M38 47l6 5-6 5" />
        }
        @case ('name-picker') {
          <path class="s" d="M14 16h28M14 28h20M14 40h24" />
          <circle class="f" cx="48" cy="40" r="7" />
          <path class="s" d="M14 52h36" />
        }
        @case ('coin-flip') {
          <circle class="s" cx="32" cy="32" r="22" />
          <circle class="t" cx="32" cy="32" r="15" />
          <text x="32" y="38" class="lbl">B</text>
        }
        @case ('bubble-pop') {
          <circle class="s" cx="24" cy="36" r="14" />
          <circle class="t" cx="44" cy="20" r="9" />
          <circle class="f" cx="46" cy="46" r="5" />
          <path class="s" d="M18 30a8 8 0 0 1 6-4" />
        }
        @case ('fidget-orb') {
          <circle class="f" cx="32" cy="32" r="14" />
          <circle class="s thin" cx="32" cy="32" r="22" />
          <circle class="t" cx="52" cy="20" r="4" />
        }
        @case ('color-spill') {
          <path class="f" d="M20 36c0-10 8-18 16-16s12 10 10 18-10 12-18 10-8-6-8-12z" />
          <circle class="t" cx="14" cy="18" r="5" />
          <circle class="f" cx="50" cy="50" r="3" />
        }
        @case ('draw-doodle') {
          <path class="s thick" d="M10 46c8-12 14 4 22-8s14 2 22-10" />
          <path class="f" d="M44 10l10 10-4 4-10-10z" />
        }
        @case ('sound-pad') {
          <rect class="f" x="8" y="8" width="14" height="14" rx="4" />
          <rect class="s" x="25" y="8" width="14" height="14" rx="4" />
          <rect class="t" x="42" y="8" width="14" height="14" rx="4" />
          <rect class="s" x="8" y="25" width="14" height="14" rx="4" />
          <rect class="f" x="25" y="25" width="14" height="14" rx="4" />
          <rect class="s" x="42" y="25" width="14" height="14" rx="4" />
          <path class="s" d="M10 50c6-6 10 6 16 0s10 6 16 0 10 6 14 0" />
        }
        @case ('emoji-storm') {
          <path class="f" d="M18 10l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" />
          <rect class="t" x="38" y="22" width="12" height="12" rx="2" transform="rotate(15 44 28)" />
          <circle class="s" cx="24" cy="46" r="6" />
          <path class="f" d="M46 42l6 10H40z" />
        }
        @case ('cat-chaos') {
          <path class="s" d="M14 26l6-14 8 8h8l8-8 6 14v14c0 8-8 14-18 14s-18-6-18-14z" />
          <circle class="f" cx="25" cy="34" r="3" />
          <circle class="f" cx="39" cy="34" r="3" />
          <path class="s" d="M28 42c2 2 6 2 8 0" />
        }
        @case ('rage-smash') {
          <path class="f" d="M32 8l5 14 15-4-9 12 12 9-15 1 1 15-9-12-9 12 1-15-15-1 12-9-9-12 15 4z" />
        }
        @case ('fact-blast') {
          <rect class="s" x="12" y="10" width="40" height="44" rx="6" />
          <circle class="f" cx="32" cy="24" r="4" />
          <path class="s thick" d="M32 32v12" />
        }
        @case ('decision-doom') {
          <path class="s" d="M32 54V30M32 30L16 14M32 30l16-16" />
          <circle class="f" cx="16" cy="14" r="5" />
          <circle class="t" cx="48" cy="14" r="5" />
        }
        @case ('compliment-roulette') {
          <circle class="s" cx="32" cy="32" r="22" />
          <path class="t" d="M32 10a22 22 0 0 1 22 22H32z" />
          <path class="f" d="M32 32V54a22 22 0 0 1-22-22z" />
          <circle class="inv-f" cx="32" cy="32" r="3" />
        }
        @case ('mood-meter') {
          <path class="s" d="M10 44a22 22 0 0 1 44 0" />
          <path class="s thick" d="M32 44l12-14" />
          <circle class="f" cx="32" cy="44" r="4" />
        }
        @case ('pixel-pet') {
          <rect class="s" x="14" y="16" width="36" height="32" rx="10" />
          <rect class="f" x="22" y="26" width="5" height="5" />
          <rect class="f" x="37" y="26" width="5" height="5" />
          <path class="s" d="M26 38h12M22 48v6M42 48v6" />
        }
        @case ('hangman') {
          <path class="s" d="M16 54h32M24 54V12h20v8" />
          <circle class="s" cx="44" cy="26" r="6" />
          <path class="s" d="M44 32v14M38 38h12M40 46l4 8M48 46l-4 8" />
        }
        @case ('word-scramble') {
          <rect class="s" x="8" y="20" width="14" height="24" rx="3" />
          <rect class="t" x="25" y="20" width="14" height="24" rx="3" />
          <rect class="f" x="42" y="20" width="14" height="24" rx="3" />
        }
        @case ('slide-tiles') {
          <rect class="s" x="10" y="10" width="44" height="44" rx="6" />
          <rect class="f" x="14" y="14" width="16" height="16" rx="3" />
          <rect class="t" x="34" y="14" width="16" height="16" rx="3" />
          <rect class="t" x="14" y="34" width="16" height="16" rx="3" />
        }
        @case ('lights-out') {
          <rect class="f" x="12" y="12" width="16" height="16" rx="4" />
          <rect class="s" x="36" y="12" width="16" height="16" rx="4" />
          <rect class="s" x="12" y="36" width="16" height="16" rx="4" />
          <rect class="f" x="36" y="36" width="16" height="16" rx="4" />
        }
        @case ('color-sort') {
          <path class="s" d="M18 12v36a8 8 0 0 0 16 0V12" />
          <path class="s" d="M38 18v30a6 6 0 0 0 12 0V18" />
          <path class="f" d="M20 36h12v8a6 6 0 0 1-12 0z" />
        }
        @case ('desk-clicker') {
          <rect class="s" x="8" y="28" width="48" height="22" rx="4" />
          <circle class="f" cx="32" cy="20" r="10" />
          <path class="s" d="M20 50h24" />
        }
        @case ('mole-mash') {
          <ellipse class="s" cx="32" cy="44" rx="18" ry="8" />
          <circle class="f" cx="32" cy="28" r="12" />
          <circle class="inv-f" cx="27" cy="26" r="2" />
          <circle class="inv-f" cx="37" cy="26" r="2" />
        }
        @case ('bubble-wrap') {
          <circle class="s" cx="18" cy="20" r="7" />
          <circle class="s" cx="36" cy="20" r="7" />
          <circle class="s" cx="54" cy="20" r="7" />
          <circle class="t" cx="18" cy="40" r="7" />
          <circle class="f" cx="36" cy="40" r="7" />
          <circle class="t" cx="54" cy="40" r="7" />
        }
        @case ('trivia-bite') {
          <circle class="s" cx="32" cy="32" r="22" />
          <path class="s thick" d="M32 18v16" />
          <circle class="f" cx="32" cy="42" r="3" />
        }
        @case ('dice-tray') {
          <rect class="s" x="12" y="14" width="28" height="28" rx="6" />
          <circle class="f" cx="20" cy="22" r="2.5" />
          <circle class="f" cx="32" cy="34" r="2.5" />
          <rect class="t" x="28" y="28" width="24" height="24" rx="6" />
          <circle class="f" cx="40" cy="40" r="2.2" />
        }
        @case ('higher-lower') {
          <path class="s thick" d="M18 40l14-20 14 20" />
          <path class="s" d="M18 46h28" />
          <circle class="f" cx="32" cy="20" r="4" />
        }
        @case ('nonogram') {
          <rect class="s" x="10" y="10" width="44" height="44" rx="5" />
          <rect class="f" x="16" y="16" width="10" height="10" rx="2" />
          <rect class="f" x="38" y="16" width="10" height="10" rx="2" />
          <rect class="f" x="16" y="38" width="32" height="10" rx="2" />
        }
        @case ('four-in-row') {
          <rect class="s" x="8" y="12" width="48" height="40" rx="6" />
          <circle class="f" cx="20" cy="40" r="5" />
          <circle class="f" cx="32" cy="30" r="5" />
          <circle class="f" cx="44" cy="20" r="5" />
          <circle class="t" cx="44" cy="40" r="5" />
        }
        @case ('word-groups') {
          <rect class="f" x="10" y="14" width="20" height="16" rx="4" />
          <rect class="t" x="34" y="14" width="20" height="16" rx="4" />
          <rect class="s" x="10" y="34" width="20" height="16" rx="4" />
          <rect class="s" x="34" y="34" width="20" height="16" rx="4" />
        }
        @case ('word-ladder') {
          <path class="s thick" d="M18 10v44M46 10v44" />
          <path class="s" d="M18 20h28M18 32h28M18 44h28" />
        }
        @case ('stack-tower') {
          <rect class="f" x="12" y="42" width="40" height="10" rx="3" />
          <rect class="t" x="16" y="29" width="32" height="10" rx="3" />
          <rect class="s" x="20" y="16" width="24" height="10" rx="3" />
        }
        @case ('target-tap') {
          <circle class="s" cx="32" cy="32" r="22" />
          <circle class="s" cx="32" cy="32" r="13" />
          <circle class="f" cx="32" cy="32" r="5" />
        }
        @case ('block-fit') {
          <rect class="f" x="14" y="14" width="16" height="16" rx="3" />
          <rect class="f" x="14" y="32" width="16" height="16" rx="3" />
          <rect class="f" x="32" y="32" width="16" height="16" rx="3" />
          <rect class="s" x="32" y="14" width="16" height="16" rx="3" />
        }
        @case ('pipe-link') {
          <path class="s thick" d="M10 22h18a8 8 0 0 1 8 8v4a8 8 0 0 0 8 8h10" />
          <circle class="f" cx="10" cy="22" r="4" />
          <circle class="f" cx="54" cy="42" r="4" />
        }
        @case ('desk-cafe') {
          <rect class="s" x="14" y="24" width="28" height="24" rx="6" />
          <path class="s" d="M42 28h6a5 5 0 0 1 0 10h-6M22 16c0-4 4-4 4-8M32 16c0-4 4-4 4-8" />
        }
        @case ('color-lab') {
          <circle class="s" cx="32" cy="32" r="20" />
          <path class="f" d="M32 12a20 20 0 0 1 0 40z" />
        }
        @case ('text-lab') {
          <path class="s thick" d="M12 18h20M22 18v28" />
          <path class="s" d="M38 30h14M38 38h14M38 46h10" />
        }
        @case ('calc-tape') {
          <rect class="s" x="14" y="8" width="36" height="48" rx="6" />
          <rect class="t" x="20" y="14" width="24" height="10" rx="2" />
          <circle class="f" cx="24" cy="34" r="2.5" />
          <circle class="f" cx="32" cy="34" r="2.5" />
          <circle class="f" cx="40" cy="34" r="2.5" />
          <circle class="f" cx="24" cy="44" r="2.5" />
          <circle class="f" cx="32" cy="44" r="2.5" />
          <circle class="f" cx="40" cy="44" r="2.5" />
        }
        @case ('spin-wheel') {
          <circle class="s" cx="32" cy="34" r="20" />
          <path class="f" d="M32 14a20 20 0 0 1 17.3 10H32z" />
          <path class="t" d="M32 54a20 20 0 0 1-17.3-10H32z" />
          <path class="f" d="M32 6l6 8H26z" />
        }
        @case ('world-clocks') {
          <circle class="s" cx="32" cy="32" r="21" />
          <ellipse class="s thin" cx="32" cy="32" rx="10" ry="21" />
          <path class="s thin" d="M11 32h42" />
        }
        @case ('box-breathe') {
          <circle class="t" cx="32" cy="32" r="20" />
          <circle class="s" cx="32" cy="32" r="12" />
          <circle class="f" cx="32" cy="32" r="4" />
        }
        @case ('zen-sand') {
          <path class="s" d="M18 12h28M18 52h28M22 12c0 12 10 16 10 20s-10 8-10 20M42 12c0 12-10 16-10 20s10 8 10 20" />
          <path class="f" d="M24 50c4-6 12-6 16 0z" />
          <circle class="f" cx="32" cy="38" r="2" />
        }
        @case ('ambient-mixer') {
          <path class="s" d="M18 14v36M32 14v36M46 14v36" />
          <circle class="f" cx="18" cy="26" r="4.5" />
          <circle class="f" cx="32" cy="38" r="4.5" />
          <circle class="f" cx="46" cy="22" r="4.5" />
        }
        @case ('tiny-alchemy') {
          <path class="s" d="M26 12h12v10l12 22a6 6 0 0 1-5 9H19a6 6 0 0 1-5-9l12-22z" />
          <path class="f" d="M19 42h26l4 7H15z" />
        }
        @default {
          <circle class="s" cx="32" cy="32" r="20" />
          <circle class="f" cx="32" cy="32" r="6" />
        }
      }
    </svg>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        line-height: 0;
        color: var(--bb-navy);
      }
      .s {
        fill: none;
        stroke: currentColor;
        stroke-width: 3;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .thin {
        stroke-width: 1.6;
        opacity: 0.55;
      }
      .thick {
        stroke-width: 4.5;
      }
      .f {
        fill: currentColor;
      }
      .t {
        fill: var(--bb-navy-soft);
      }
      .inv-f {
        fill: var(--bb-panel);
      }
      .lbl {
        fill: currentColor;
        font: 700 15px var(--bb-font-body);
        text-anchor: middle;
      }
      .lbl.sm {
        font-size: 12px;
      }
      .lbl.inv {
        fill: var(--bb-panel);
      }
    `,
  ],
})
export class ToyArtComponent {
  @Input({ required: true }) id = '';
  @Input() size = 48;
}
