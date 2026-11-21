import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-password-forge-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="toy-panel">
        <label class="toy-field">
          Length · {{ length }}
          <input type="range" name="length" min="8" max="64" [ngModel]="length" (ngModelChange)="onLength($event)" />
        </label>
        <div class="toggles">
          <label><input type="checkbox" [(ngModel)]="upper" (ngModelChange)="forge()" /> Uppercase</label>
          <label><input type="checkbox" [(ngModel)]="lower" (ngModelChange)="forge()" /> Lowercase</label>
          <label><input type="checkbox" [(ngModel)]="numbers" (ngModelChange)="forge()" /> Numbers</label>
          <label><input type="checkbox" [(ngModel)]="symbols" (ngModelChange)="forge()" /> Symbols</label>
        </div>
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
      input[type='range'] {
        width: 100%;
        accent-color: var(--bb-navy);
      }
      .toggles {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem 1rem;
        margin-top: 0.85rem;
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
  length = 20;
  upper = true;
  lower = true;
  numbers = true;
  symbols = true;
  password = '';
  status = 'Created locally — never sent anywhere.';

  constructor() {
    this.forge();
  }

  get strength(): number {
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

  onLength(value: number | string): void {
    this.length = Math.max(8, Math.min(64, Number(value) || 20));
    this.forge();
  }

  forge(): void {
    let pool = '';
    if (this.lower) pool += 'abcdefghijklmnopqrstuvwxyz';
    if (this.upper) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (this.numbers) pool += '0123456789';
    if (this.symbols) pool += '!@#$%^&*_-+=?';
    if (!pool) {
      this.lower = true;
      pool = 'abcdefghijklmnopqrstuvwxyz';
    }
    const bytes = new Uint32Array(this.length);
    crypto.getRandomValues(bytes);
    this.password = Array.from(bytes, (n) => pool[n % pool.length]!).join('');
    this.status = 'Fresh password forged.';
  }

  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.password);
      this.status = 'Copied to clipboard.';
    } catch {
      this.status = 'Copy blocked by browser.';
    }
  }
}
