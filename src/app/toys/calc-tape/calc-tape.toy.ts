import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SoundService } from '../../core/sound.service';

interface TapeEntry {
  expr: string;
  result: string;
}

/** Safe recursive-descent arithmetic parser supporting +, -, *, /, %, ^ and parentheses. */
export function evaluateExpression(raw: string): number {
  const input = raw.replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '').trim();
  if (!input) return Number.NaN;
  let pos = 0;

  const skipWs = () => {
    while (pos < input.length && /\s/.test(input[pos]!)) pos += 1;
  };

  const parseExpr = (): number => {
    let val = parseTerm();
    while (true) {
      skipWs();
      const ch = input[pos];
      if (ch === '+') {
        pos += 1;
        val += parseTerm();
      } else if (ch === '-') {
        pos += 1;
        val -= parseTerm();
      } else {
        break;
      }
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parsePower();
    while (true) {
      skipWs();
      const ch = input[pos];
      if (ch === '*') {
        pos += 1;
        val *= parsePower();
      } else if (ch === '/') {
        pos += 1;
        const rhs = parsePower();
        val = rhs === 0 ? Number.NaN : val / rhs;
      } else if (ch === '%') {
        pos += 1;
        val %= parsePower();
      } else {
        break;
      }
    }
    return val;
  };

  const parsePower = (): number => {
    const base = parseUnary();
    skipWs();
    if (input[pos] === '^') {
      pos += 1;
      return Math.pow(base, parsePower());
    }
    return base;
  };

  const parseUnary = (): number => {
    skipWs();
    if (input[pos] === '-') {
      pos += 1;
      return -parseUnary();
    }
    if (input[pos] === '+') {
      pos += 1;
      return parseUnary();
    }
    return parsePrimary();
  };

  const parsePrimary = (): number => {
    skipWs();
    if (input[pos] === '(') {
      pos += 1;
      const inner = parseExpr();
      skipWs();
      if (input[pos] !== ')') return Number.NaN;
      pos += 1;
      return inner;
    }
    const start = pos;
    let seenDot = false;
    while (pos < input.length) {
      const ch = input[pos]!;
      if (ch >= '0' && ch <= '9') {
        pos += 1;
      } else if (ch === '.' && !seenDot) {
        seenDot = true;
        pos += 1;
      } else {
        break;
      }
    }
    if (pos === start) return Number.NaN;
    return Number(input.slice(start, pos));
  };

  const out = parseExpr();
  skipWs();
  return pos === input.length ? out : Number.NaN;
}

@Component({
  selector: 'app-calc-tape-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool game">
      <div class="tape" aria-label="Calculation tape">
        @for (row of tape; track $index) {
          <button type="button" class="tape__row" (click)="reuse(row.result)" title="Tap to reuse answer">
            <span class="bb-mono">{{ row.expr }}</span>
            <strong class="bb-mono">= {{ row.result }}</strong>
          </button>
        } @empty {
          <p class="toy-hint">Calculations appear here. Tap any line to reuse its answer.</p>
        }
      </div>

      <form class="entry-bar" (submit)="$event.preventDefault(); compute()">
        <input
          type="text"
          class="bb-input bb-mono"
          [(ngModel)]="expr"
          (keydown.enter)="$event.preventDefault(); compute()"
          name="expr"
          placeholder="e.g. (240 * 1.15) + 48"
          autocomplete="off"
        />
        <button type="submit" class="bb-btn">=</button>
      </form>

      <div class="keys" role="group" aria-label="Calculator keypad">
        @for (key of keypad; track key) {
          <button type="button" class="key" [class.op]="isOp(key)" (click)="press(key)">{{ key }}</button>
        }
      </div>

      <div class="toy-actions">
        <button type="button" class="bb-btn bb-btn--ghost" (click)="copyTape()" [disabled]="!tape.length">
          {{ copied ? 'Copied receipt' : 'Copy receipt' }}
        </button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="clearTape()" [disabled]="!tape.length">Clear tape</button>
      </div>
      <p class="toy-hint" aria-live="polite">{{ status }}</p>
    </div>
  `,
  styles: [
    `
      .game {
        max-width: 440px;
        margin-inline: auto;
      }
      .tape {
        display: grid;
        gap: 0.35rem;
        min-height: 150px;
        max-height: 240px;
        overflow-y: auto;
        align-content: start;
        padding: 0.9rem;
        border-radius: 18px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        box-shadow: var(--bb-shadow-soft);
      }
      .tape__row {
        display: flex;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.45rem 0.65rem;
        border: 0;
        border-radius: 10px;
        background: var(--bb-soft);
        color: var(--bb-navy);
        cursor: pointer;
        text-align: left;
      }
      .tape__row:hover {
        background: var(--bb-navy-soft);
      }
      .entry-bar {
        display: flex;
        gap: 0.5rem;
      }
      .entry-bar .bb-input {
        flex: 1;
        font-size: 1.05rem;
      }
      .keys {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 0.45rem;
      }
      .key {
        height: 46px;
        border-radius: 12px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        color: var(--bb-navy);
        font-weight: 700;
        font-size: 1.05rem;
        cursor: pointer;
      }
      .key:hover {
        background: var(--bb-navy-soft);
      }
      .key.op {
        background: var(--bb-bg-deep);
      }
    `,
  ],
})
export class CalcTapeToy {
  private readonly sound = inject(SoundService);

  readonly keypad = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '(', '+', ')', 'C', '⌫', '='];
  expr = '';
  tape: TapeEntry[] = [];
  copied = false;
  status = 'Supports +, -, *, /, %, ^ and parentheses.';

  isOp(k: string): boolean {
    return ['/', '*', '-', '+', 'C', '⌫', '='].includes(k);
  }

  press(key: string): void {
    this.sound.click();
    if (key === 'C') {
      this.expr = '';
      return;
    }
    if (key === '⌫') {
      this.expr = this.expr.slice(0, -1);
      return;
    }
    if (key === '=') {
      this.compute();
      return;
    }
    this.expr += key;
  }

  compute(): void {
    const clean = this.expr.trim();
    if (!clean) return;
    const val = evaluateExpression(clean);
    if (!Number.isFinite(val)) {
      this.sound.bad();
      this.status = 'Invalid math expression.';
      return;
    }
    const formatted = Number(val.toPrecision(12)).toString();
    this.tape = [...this.tape, { expr: clean, result: formatted }].slice(-25);
    this.expr = formatted;
    this.copied = false;
    this.status = `${clean} = ${formatted}`;
    this.sound.good();
  }

  reuse(val: string): void {
    this.expr = `${this.expr}${val}`;
  }

  clearTape(): void {
    this.tape = [];
    this.copied = false;
  }

  async copyTape(): Promise<void> {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      const text = this.tape.map((t) => `${t.expr} = ${t.result}`).join('\n');
      await navigator.clipboard.writeText(text);
      this.copied = true;
    } catch (error) {
      console.warn('[BoreBro] Calc tape copy failed.', error);
    }
  }
}
