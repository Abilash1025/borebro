import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ToyArtComponent } from '../toy-art/toy-art.component';

type MineState = 'open' | 'hidden' | 'flag' | 'reveal';

interface MineCell {
  state: MineState;
  n: string;
}

interface WordCell {
  letter: string;
  state: 'hit' | 'near' | 'miss' | 'next';
}

interface MemoryCard {
  face: string;
  state: 'down' | 'match' | 'flip';
}

/** `#` hidden, `F` flag, `.` open, digits open numbers, `a`–`c` hidden cells that reveal 1–3 on hover. */
function parseMines(rows: string[]): MineCell[] {
  return rows
    .join('')
    .split('')
    .map((ch): MineCell => {
      if (ch === '#') return { state: 'hidden', n: '' };
      if (ch === 'F') return { state: 'flag', n: '' };
      if (ch === '.') return { state: 'open', n: '' };
      if (ch >= 'a' && ch <= 'c') return { state: 'reveal', n: String(ch.charCodeAt(0) - 96) };
      return { state: 'open', n: ch };
    });
}

interface SudokuCell {
  value: string;
  focus: boolean;
}

/** Splits a 6×6 board (row strings, `.` = blank) into six 3-wide × 2-tall boxes, in reading order. */
function toSudokuBoxes(rows: string[], focus: { row: number; col: number; value: string }): SudokuCell[][] {
  const boxes: SudokuCell[][] = [];
  for (let boxRow = 0; boxRow < 3; boxRow++) {
    for (let boxCol = 0; boxCol < 2; boxCol++) {
      const box: SudokuCell[] = [];
      for (let r = boxRow * 2; r < boxRow * 2 + 2; r++) {
        for (let c = boxCol * 3; c < boxCol * 3 + 3; c++) {
          const isFocus = r === focus.row && c === focus.col;
          const ch = rows[r]?.[c] ?? '.';
          box.push({ value: isFocus ? focus.value : ch === '.' ? '' : ch, focus: isFocus });
        }
      }
      boxes.push(box);
    }
  }
  return boxes;
}

function wordRow(letters: string, states: string): WordCell[] {
  const map: Record<string, WordCell['state']> = { g: 'hit', p: 'near', x: 'miss', n: 'next' };
  return letters.split('').map((letter, i) => ({ letter, state: map[states[i]] ?? 'miss' }));
}

/** Mini scenes for the Puzzles and Words categories. Animations run only while the parent card is hovered or focused. */
@Component({
  selector: 'app-puzzle-previews',
  standalone: true,
  imports: [ToyArtComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (id) {
      @case ('twenty48') {
        <div class="g2048">
          @for (cell of cells16; track $index) {
            <i></i>
          }
          <b class="t t--a">2</b>
          <b class="t t--b">2</b>
          <b class="t t--c">8</b>
          <b class="t t--d">16</b>
        </div>
      }
      @case ('daily-word') {
        <div class="word">
          @for (row of wordRows; track $index) {
            @for (cell of row; track $index) {
              <b [class]="cell.state" [style.--i]="$index">{{ cell.letter }}</b>
            }
          }
        </div>
      }
      @case ('minesweeper') {
        <div class="mines">
          @for (cell of mines; track $index) {
            <i [class]="'m-' + cell.state + ' n' + cell.n" [style.--i]="$index % 6">{{ cell.n }}</i>
          }
        </div>
      }
      @case ('mini-sudoku') {
        <div class="sudoku">
          @for (box of sudokuBoxes; track $index) {
            <div class="sudoku__box">
              @for (cell of box; track $index) {
                <i [class.focus]="cell.focus">
                  @if (cell.focus) {
                    <b>{{ cell.value }}</b>
                  } @else {
                    {{ cell.value }}
                  }
                </i>
              }
            </div>
          }
        </div>
      }
      @case ('memory-grid') {
        <div class="memory">
          @for (card of memory; track $index) {
            <i [class]="card.state">{{ card.face }}</i>
          }
        </div>
      }
      @case ('maze-minute') {
        <svg class="maze" viewBox="-4 -4 128 88">
          <rect class="maze__wall" x="0" y="0" width="120" height="80" rx="4" />
          <path class="maze__wall" d="M20 0V60M60 0V60M100 0V60M40 20V80M80 20V80" />
          <path class="maze__route" pathLength="1" d="M10 10V70H30V10H50V70H70V10H90V70H110V10" />
          <circle class="maze__start" cx="10" cy="10" r="5" />
          <circle class="maze__goal" cx="110" cy="10" r="5" />
        </svg>
      }
      @case ('odd-one') {
        <div class="odd">
          @for (cell of cells15; track $index) {
            <i [class.is-odd]="$index === 8"></i>
          }
        </div>
      }
      @case ('slide-tiles') {
        <div class="slide">
          @for (tile of slideTiles; track $index) {
            <b [class.gap]="!tile" [class.mover]="tile === '8'">{{ tile }}</b>
          }
        </div>
      }
      @case ('hangman') {
        <div class="hang">
          <svg viewBox="0 0 90 80">
            <path class="hang__frame" d="M10 76H60M22 76V6H58V16" />
            <circle class="hang__part" pathLength="1" cx="58" cy="24" r="8" />
            <path class="hang__part" pathLength="1" d="M58 32V54" />
            <path class="hang__part hang__part--late" pathLength="1" d="M58 38L48 46M58 38L68 46" />
            <path class="hang__part hang__part--later" pathLength="1" d="M58 54L50 66M58 54L66 66" />
          </svg>
          <div class="hang__word">
            @for (letter of hangWord; track $index) {
              <span>{{ letter }}</span>
            }
          </div>
        </div>
      }
      @case ('word-scramble') {
        <div class="scramble">
          @for (tile of scramble; track $index) {
            <b [style.--dx]="(tile.to - $index) * 28 + 'px'">{{ tile.letter }}</b>
          }
        </div>
      }
      @case ('nonogram') {
        <div class="nono">
          @for (on of nonoCells; track $index) {
            <i [class.on]="on" [class.mark]="$index === 12"></i>
          }
        </div>
      }
      @case ('four-in-row') {
        <div class="c4">
          @for (chip of c4Chips; track $index) {
            <i [class]="chip" [class.drop]="$index === 4"></i>
          }
        </div>
      }
      @case ('word-groups') {
        <div class="wgrp">
          @for (w of wgrpWords; track $index) {
            <span [class.pick]="$index < 4">{{ w }}</span>
          }
        </div>
      }
      @case ('word-ladder') {
        <div class="wlad">
          <b>COLD</b>
          <b>CORD</b>
          <b>CARD</b>
          <b class="goal">WARD</b>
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
        .t--a {
          animation: slide-a 2.4s var(--bb-ease) infinite;
        }

        .word .next {
          animation: flip 2.8s var(--bb-ease) infinite;
          animation-delay: calc(var(--i) * 140ms);
        }

        .m-reveal {
          animation: reveal 2.6s var(--bb-ease) infinite;
          animation-delay: calc(var(--i) * 160ms);
        }

        .sudoku .focus b {
          animation: ink 2.2s var(--bb-ease) infinite;
        }

        .memory .flip {
          animation: flip-card 2.6s var(--bb-ease) infinite;
        }

        .memory .flip ~ .flip {
          animation-delay: 300ms;
        }

        .maze__route {
          animation: route 3s linear infinite;
        }

        .odd .is-odd {
          animation: found 1.6s var(--bb-ease) infinite;
        }

        .slide .mover {
          animation: slide-in 2s var(--bb-ease) infinite;
        }

        .hang__part--late {
          animation: draw 2.6s var(--bb-ease) infinite;
        }

        .hang__part--later {
          animation: draw 2.6s 400ms var(--bb-ease) infinite;
        }

        .scramble b {
          animation: unscramble 3s var(--bb-ease) infinite;
        }
        .nono .mark {
          animation: found 1.8s var(--bb-ease) infinite;
        }
        .c4 .drop {
          animation: dropchip 2s var(--bb-ease) infinite;
        }
        .wgrp .pick {
          animation: pulsegrp 2.2s var(--bb-ease) infinite;
        }
        .wlad .goal {
          animation: found 1.8s var(--bb-ease) infinite;
        }
      }

      /* 2048 */
      .g2048 {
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

      /* Daily word */
      .word {
        display: grid;
        grid-template-columns: repeat(5, 22px);
        gap: 4px;

        b {
          display: grid;
          place-items: center;
          height: 22px;
          border-radius: 5px;
          font: 600 11px var(--bb-font-mono);
        }
      }

      .hit {
        background: var(--bb-navy);
        color: #fff;
      }

      .near {
        border: 1.5px solid var(--bb-navy);
        background: #fff;
        color: var(--bb-navy);
      }

      .miss {
        background: #dfe5ee;
        color: var(--bb-muted);
      }

      .word .next {
        border: 1.5px solid var(--bb-line-strong);
        background: #fff;
        color: transparent;
      }

      @keyframes flip {
        0%,
        15% {
          transform: none;
        }
        30% {
          transform: rotateX(90deg);
          border-color: var(--bb-line-strong);
          background: #fff;
          color: transparent;
        }
        31%,
        85% {
          border-color: var(--bb-navy);
          background: var(--bb-navy);
          color: #fff;
        }
        45% {
          transform: none;
        }
      }

      /* Minesweeper */
      .mines {
        display: grid;
        grid-template-columns: repeat(6, 18px);
        gap: 2px;
        padding: 4px;
        border-radius: 8px;
        background: #e9edf3;

        i {
          display: grid;
          place-items: center;
          height: 18px;
          border-radius: 4px;
          font: 700 10px var(--bb-font-mono);
          font-style: normal;
        }
      }

      .m-open {
        background: #f8fafc;
      }

      .m-hidden,
      .m-flag,
      .m-reveal {
        background: #cfd8e5;
        box-shadow: inset 0 -2px 0 rgba(11, 31, 58, 0.12);
      }

      .m-flag::before {
        content: '';
        border-top: 4px solid transparent;
        border-bottom: 4px solid transparent;
        border-left: 7px solid var(--bb-danger);
      }

      .n1 {
        --c: var(--bb-accent);
      }

      .n2 {
        --c: var(--bb-success);
      }

      .n3 {
        --c: var(--bb-danger);
      }

      .mines .m-open {
        color: var(--c);
      }

      .mines .m-reveal {
        color: transparent;
      }

      @keyframes reveal {
        0%,
        20% {
          background: #cfd8e5;
          color: transparent;
        }
        35%,
        90% {
          background: #f8fafc;
          box-shadow: none;
          color: var(--c);
        }
      }

      /* Mini sudoku */
      .sudoku {
        display: grid;
        grid-template-columns: repeat(2, auto);
        gap: 3px;
        padding: 3px;
        border-radius: 7px;
        background: var(--bb-navy);

        i {
          display: grid;
          place-items: center;
          height: 16px;
          background: #fff;
          font: 600 9px var(--bb-font-mono);
          font-style: normal;
          color: var(--bb-ink);
        }

        .focus {
          background: var(--bb-accent-soft);
          box-shadow: inset 0 0 0 1.5px var(--bb-accent);
        }

        .focus b {
          color: var(--bb-accent);
        }
      }

      .sudoku__box {
        display: grid;
        grid-template-columns: repeat(3, 16px);
        gap: 1px;
        overflow: hidden;
        border-radius: 3px;
        background: var(--bb-line-strong);
      }

      @keyframes ink {
        0%,
        25% {
          opacity: 0;
          transform: scale(0.4);
        }
        40%,
        100% {
          opacity: 1;
          transform: none;
        }
      }

      /* Memory grid */
      .memory {
        display: grid;
        grid-template-columns: repeat(4, 22px);
        gap: 5px;

        i {
          display: grid;
          place-items: center;
          height: 28px;
          border-radius: 5px;
          font-size: 12px;
          font-style: normal;
        }

        .down,
        .flip {
          background: repeating-linear-gradient(45deg, var(--bb-navy) 0 3px, var(--bb-ink-soft) 3px 6px);
          color: transparent;
        }

        .match {
          background: var(--bb-success-soft);
          color: var(--bb-success);
          box-shadow: inset 0 0 0 1.5px var(--bb-success);
        }
      }

      @keyframes flip-card {
        0%,
        15% {
          transform: none;
        }
        30% {
          transform: rotateY(90deg);
        }
        31%,
        80% {
          background: #fff;
          color: var(--bb-accent);
          box-shadow: inset 0 0 0 1.5px var(--bb-accent);
        }
        45% {
          transform: none;
        }
      }

      /* Maze */
      .maze {
        width: 138px;
      }

      .maze__wall {
        fill: none;
        stroke: var(--bb-navy);
        stroke-width: 3;
        stroke-linecap: round;
      }

      .maze__route {
        fill: none;
        stroke: var(--bb-accent);
        stroke-width: 4;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-dasharray: 1;
        stroke-dashoffset: 0.55;
        opacity: 0.75;
      }

      .maze__start {
        fill: var(--bb-accent);
      }

      .maze__goal {
        fill: var(--bb-success);
      }

      @keyframes route {
        from {
          stroke-dashoffset: 1;
        }
        to {
          stroke-dashoffset: 0;
        }
      }

      /* Odd one out */
      .odd {
        display: grid;
        grid-template-columns: repeat(5, 18px);
        gap: 9px;

        i {
          height: 18px;
          border-radius: 50%;
          background: var(--bb-accent);
        }

        .is-odd {
          background: #5d80e2;
        }
      }

      @keyframes found {
        0%,
        30% {
          box-shadow: 0 0 0 0 rgba(58, 99, 216, 0.5);
        }
        70%,
        100% {
          box-shadow: 0 0 0 9px rgba(58, 99, 216, 0);
          transform: scale(1.15);
        }
      }

      /* Slide tiles */
      .slide {
        display: grid;
        grid-template-columns: repeat(3, 26px);
        gap: 3px;
        padding: 4px;
        border-radius: 8px;
        background: #dfe5ee;

        b {
          display: grid;
          place-items: center;
          height: 26px;
          border-radius: 5px;
          background: #fff;
          font: 600 11px var(--bb-font-mono);
          color: var(--bb-ink);
          box-shadow: 0 1px 2px rgba(11, 31, 58, 0.14);
        }

        .gap {
          background: transparent;
          box-shadow: none;
        }

        .mover {
          background: var(--bb-navy);
          color: #fff;
        }
      }

      @keyframes slide-in {
        0%,
        25% {
          transform: none;
        }
        45%,
        80% {
          transform: translateX(-29px);
        }
      }

      /* Hangman */
      .hang {
        display: grid;
        justify-items: center;
        gap: 4px;

        svg {
          width: 84px;
        }
      }

      .hang__frame,
      .hang__part {
        fill: none;
        stroke: var(--bb-navy);
        stroke-width: 3;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      .hang__part {
        stroke: var(--bb-danger);
        stroke-dasharray: 1;
      }

      .hang__part--late,
      .hang__part--later {
        stroke-dashoffset: 1;
      }

      .hang__word {
        display: flex;
        gap: 5px;

        span {
          display: grid;
          place-items: center;
          width: 14px;
          height: 16px;
          border-bottom: 2px solid var(--bb-navy);
          font: 600 11px var(--bb-font-mono);
          color: var(--bb-ink);
        }
      }

      @keyframes draw {
        0%,
        20% {
          stroke-dashoffset: 1;
        }
        50%,
        90% {
          stroke-dashoffset: 0;
        }
      }

      /* Word scramble */
      .scramble {
        display: flex;
        gap: 4px;

        b {
          display: grid;
          place-items: center;
          width: 24px;
          height: 28px;
          border-radius: 6px;
          background: #fff;
          box-shadow:
            inset 0 0 0 1.5px var(--bb-line-strong),
            0 2px 0 var(--bb-line-strong);
          font: 600 12px var(--bb-font-mono);
          color: var(--bb-ink);
        }
      }

      @keyframes unscramble {
        0%,
        15% {
          transform: none;
        }
        35% {
          transform: translate(calc(var(--dx) / 2), -12px);
        }
        50%,
        85% {
          transform: translateX(var(--dx));
          background: var(--bb-navy);
          color: #fff;
          box-shadow: none;
        }
      }

      /* New puzzle scenes */
      .nono {
        display: grid;
        grid-template-columns: repeat(5, 16px);
        gap: 3px;
        padding: 5px;
        border-radius: 7px;
        background: #e9edf3;
        i { height: 16px; border-radius: 3px; background: #fff; }
        .on, .mark { background: var(--bb-navy); }
      }
      .c4 {
        display: grid;
        grid-template-columns: repeat(4, 20px);
        gap: 4px;
        padding: 6px;
        border-radius: 8px;
        background: var(--bb-navy);
        i { height: 20px; border-radius: 50%; background: var(--bb-soft); }
        .a { background: #60a5fa; }
        .b, .drop { background: #f59e0b; }
      }
      @keyframes dropchip {
        0% { transform: translateY(-22px); opacity: 0.3; }
        45%, 100% { transform: none; opacity: 1; }
      }
      .wgrp {
        display: grid;
        grid-template-columns: repeat(4, 34px);
        gap: 3px;
        span {
          height: 22px;
          display: grid;
          place-items: center;
          border-radius: 4px;
          background: #fff;
          border: 1px solid var(--bb-line);
          font: 700 8px var(--bb-font-mono);
          color: var(--bb-ink);
        }
        .pick { background: var(--bb-navy); color: #fff; border-color: var(--bb-navy); }
      }
      @keyframes pulsegrp {
        50% { transform: translateY(-2px); }
      }
      .wlad {
        display: grid;
        gap: 3px;
        width: 82px;
        b {
          display: block;
          text-align: center;
          padding: 2px 0;
          border-radius: 5px;
          background: #fff;
          border: 1px solid var(--bb-line);
          font: 700 10px var(--bb-font-mono);
          color: var(--bb-navy);
        }
        .goal { background: var(--bb-navy); color: #fff; border-color: var(--bb-navy); }
      }

      @media (prefers-reduced-motion: reduce) {
        * {
          animation: none !important;
        }
      }
    `,
  ],
})
export class PuzzlePreviewsComponent {
  @Input({ required: true }) id!: string;

  readonly cells16 = Array.from({ length: 16 });
  readonly cells15 = Array.from({ length: 15 });

  readonly wordRows: WordCell[][] = [wordRow('CRANE', 'xxgxx'), wordRow('BOAST', 'xgggg'), wordRow('TOAST', 'nnnnn')];

  readonly mines = parseMines(['..1#F#', '..1a##', '.12b##', '.1F###']);

  readonly sudokuBoxes = toSudokuBoxes(['1.3.5.', '.5.1.3', '2..5.4', '.6.2..', '3.2..5', '.4.3.2'], { row: 1, col: 0, value: '4' });

  readonly memory: MemoryCard[] = [
    { face: '', state: 'down' },
    { face: '●', state: 'match' },
    { face: '', state: 'down' },
    { face: '', state: 'down' },
    { face: '', state: 'down' },
    { face: '', state: 'down' },
    { face: '◆', state: 'flip' },
    { face: '', state: 'down' },
    { face: '', state: 'down' },
    { face: '◆', state: 'flip' },
    { face: '●', state: 'match' },
    { face: '', state: 'down' },
  ];

  readonly slideTiles = ['1', '2', '3', '4', '5', '6', '7', '', '8'];

  readonly hangWord = ['', 'A', '', '', 'A'];

  readonly scramble = [
    { letter: 'L', to: 3 },
    { letter: 'P', to: 1 },
    { letter: 'A', to: 0 },
    { letter: 'E', to: 4 },
    { letter: 'P', to: 2 },
  ];

  readonly nonoCells = [0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1, 0, 0];
  readonly c4Chips = ['', '', '', '', '', 'a', '', '', 'a', 'b', 'a', '', 'b', 'a', 'b', 'b'];
  readonly wgrpWords = ['MINT', 'SAGE', 'LIME', 'PINE', 'DESK', 'LAMP', 'MUG', 'BOOK'];
}
