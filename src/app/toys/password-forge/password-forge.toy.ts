import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

type Mode = 'chars' | 'phrase';

const PASS_WORDS = [
  'amber', 'anchor', 'apricot', 'atlas', 'autumn', 'bamboo', 'beacon', 'breeze', 'bridge', 'canyon',
  'cedar', 'cinder', 'cobalt', 'comet', 'compass', 'coral', 'crisp', 'cypress', 'daisy', 'dolphin',
  'drift', 'eclipse', 'ember', 'emerald', 'falcon', 'feather', 'flannel', 'forest', 'fossil', 'glacier',
  'granite', 'harbor', 'hazel', 'horizon', 'island', 'jasper', 'kettle', 'lantern', 'laurel', 'lemon',
  'linen', 'lotus', 'maple', 'marble', 'meadow', 'meteor', 'mint', 'mosaic', 'nectar', 'nebula',
  'nickel', 'nimbus', 'olive', 'onyx', 'orchid', 'otter', 'pebble', 'pencil', 'pepper', 'petal',
  'pilot', 'pine', 'planet', 'pocket', 'prism', 'quartz', 'quill', 'radar', 'raven', 'redwood',
  'ripple', 'river', 'rocket', 'saffron', 'sand', 'satin', 'shore', 'silver', 'sketch', 'slate',
  'solar', 'spark', 'spruce', 'summit', 'sunset', 'teapot', 'tempo', 'thimble', 'timber', 'topaz',
  'trail', 'tulip', 'valley', 'velvet', 'walnut', 'willow', 'winter', 'zephyr',
];

function randomInt(max: number): number {
  if (max <= 1) return 0;
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  let val = 0;
  do {
    crypto.getRandomValues(buf);
    val = buf[0]!;
  } while (val >= limit);
  return val % max;
}

@Component({
  selector: 'app-password-forge-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="tabs">
        <button type="button" class="bb-chip" [class.bb-chip--active]="mode === 'chars'" (click)="setMode('chars')">Random characters</button>
        <button type="button" class="bb-chip" [class.bb-chip--active]="mode === 'phrase'" (click)="setMode('phrase')">Memorable passphrase</button>
      </div>

      <div class="toy-panel">
        @if (mode === 'chars') {
          <label class="toy-field">
            Length · {{ length }}
            <input type="range" name="length" min="8" max="64" [ngModel]="length" (ngModelChange)="onLength($event)" />
          </label>
          <div class="toggles">
            <label><input type="checkbox" [(ngModel)]="upper" (ngModelChange)="forge()" /> Uppercase</label>
            <label><input type="checkbox" [(ngModel)]="lower" (ngModelChange)="forge()" /> Lowercase</label>
            <label><input type="checkbox" [(ngModel)]="numbers" (ngModelChange)="forge()" /> Numbers</label>
            <label><input type="checkbox" [(ngModel)]="symbols" (ngModelChange)="forge()" /> Symbols</label>
            <label><input type="checkbox" [(ngModel)]="noAmbiguous" (ngModelChange)="forge()" /> Avoid 0O1lI</label>
          </div>
        } @else {
          <label class="toy-field">
            Words · {{ wordCount }}
            <input type="range" name="words" min="3" max="8" [ngModel]="wordCount" (ngModelChange)="onWords($event)" />
          </label>
          <div class="toggles">
            <label>
              Separator
              <select [(ngModel)]="separator" (ngModelChange)="forge()">
                <option value="-">Hyphen (-)</option>
                <option value=".">Dot (.)</option>
                <option value="_">Underscore (_)</option>
                <option value=" ">Space</option>
              </select>
            </label>
            <label><input type="checkbox" [(ngModel)]="addDigit" (ngModelChange)="forge()" /> Include a number</label>
          </div>
        }

        <div class="strength">
          <span>{{ strengthLabel }}</span>
          <div class="toy-meter" [attr.data-level]="strength">
            <i [style.width.%]="strength * 25"></i>
          </div>
        </div>
      </div>

      <div class="output">
        <code>{{ password }}</code>
        <button type="button" class="bb-btn" (click)="copy()">Copy</button>
      </div>

      <div class="toy-actions">
        <button type="button" class="bb-btn bb-btn--ghost" (click)="forge()">Generate again</button>
        <span class="toy-hint">{{ status }}</span>
      </div>
    </div>
  `,
  styles: [
    `
      .tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
      }
      input[type='range'] {
        width: 100%;
        accent-color: var(--bb-navy);
      }
      .toggles {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem 1rem;
        margin-top: 0.85rem;
        align-items: center;
      }
      .toggles label {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        font-weight: 650;
        color: var(--bb-navy);
      }
      .strength {
        margin-top: 1rem;
        display: grid;
        gap: 0.35rem;
      }
      .strength span {
        font-size: 0.72rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        font-weight: 750;
        color: var(--bb-muted);
      }
      .toy-meter[data-level='1'] > i,
      .toy-meter[data-level='2'] > i {
        background: linear-gradient(90deg, #8a4a3a, #b56a2c);
      }
      .toy-meter[data-level='3'] > i {
        background: linear-gradient(90deg, #6b5340, #1f4d3a);
      }
      .toy-meter[data-level='4'] > i {
        background: linear-gradient(90deg, #1f4d3a, #0b1f3a);
      }
      .output {
        display: flex;
        gap: 0.65rem;
        flex-wrap: wrap;
        align-items: center;
        padding: 1rem 1.1rem;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        border-radius: 18px;
        box-shadow: var(--bb-shadow-soft);
      }
      code {
        flex: 1 1 180px;
        font-size: 1.05rem;
        word-break: break-all;
        color: var(--bb-navy);
        font-family: ui-monospace, 'Cascadia Code', monospace;
      }
    `,
  ],
})
export class PasswordForgeToy {
  mode: Mode = 'chars';
  length = 20;
  upper = true;
  lower = true;
  numbers = true;
  symbols = true;
  noAmbiguous = false;
  wordCount = 4;
  separator = '-';
  addDigit = true;
  password = '';
  status = 'Created locally via Web Crypto — never leaves your device.';

  constructor() {
    this.forge();
  }

  get strength(): number {
    if (this.mode === 'phrase') {
      if (this.wordCount >= 6) return 4;
      if (this.wordCount >= 4) return 3;
      return 2;
    }
    let score = 0;
    if (this.length >= 12) score += 1;
    if (this.length >= 20) score += 1;
    const sets = [this.upper, this.lower, this.numbers, this.symbols].filter(Boolean).length;
    if (sets >= 3) score += 1;
    if (sets === 4 && this.length >= 16) score += 1;
    return Math.min(4, Math.max(1, score));
  }

  get strengthLabel(): string {
    const labels = ['', 'Weak', 'Fair', 'Strong', 'Excellent'];
    return labels[this.strength] ?? 'Fair';
  }

  setMode(next: Mode): void {
    if (this.mode === next) return;
    this.mode = next;
    this.forge();
  }

  onLength(value: number | string): void {
    this.length = Math.max(8, Math.min(64, Number(value) || 20));
    this.forge();
  }

  onWords(value: number | string): void {
    this.wordCount = Math.max(3, Math.min(8, Number(value) || 4));
    this.forge();
  }

  forge(): void {
    if (this.mode === 'phrase') {
      const picked = Array.from({ length: this.wordCount }, () => PASS_WORDS[randomInt(PASS_WORDS.length)]!);
      if (this.addDigit && picked.length) {
        const idx = randomInt(picked.length);
        picked[idx] = `${picked[idx]}${randomInt(90) + 10}`;
      }
      this.password = picked.join(this.separator);
      this.status = 'Fresh passphrase forged.';
      return;
    }

    const filter = (s: string) => (this.noAmbiguous ? s.replace(/[0O1lI]/g, '') : s);
    const activeSets: string[] = [];
    if (this.lower) activeSets.push(filter('abcdefghijklmnopqrstuvwxyz'));
    if (this.upper) activeSets.push(filter('ABCDEFGHIJKLMNOPQRSTUVWXYZ'));
    if (this.numbers) activeSets.push(filter('0123456789'));
    if (this.symbols) activeSets.push('!@#$%^&*_-+=?');
    if (!activeSets.length) {
      this.lower = true;
      activeSets.push(filter('abcdefghijklmnopqrstuvwxyz'));
    }

    const pool = activeSets.join('');
    const chars: string[] = [];
    for (const set of activeSets) {
      if (chars.length < this.length) chars.push(set[randomInt(set.length)]!);
    }
    while (chars.length < this.length) {
      chars.push(pool[randomInt(pool.length)]!);
    }
    for (let i = chars.length - 1; i > 0; i -= 1) {
      const j = randomInt(i + 1);
      [chars[i], chars[j]] = [chars[j]!, chars[i]!];
    }
    this.password = chars.join('');
    this.status = 'Fresh password forged.';
  }

  async copy(): Promise<void> {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(this.password);
      this.status = 'Copied to clipboard.';
    } catch (error) {
      console.warn('[BoreBro] Password copy failed.', error);
      this.status = 'Copy blocked by browser.';
    }
  }
}
