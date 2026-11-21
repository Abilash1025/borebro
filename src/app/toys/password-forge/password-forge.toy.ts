import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-password-forge-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell">
      <label>
        Length {{ length }}
        <input type="range" min="8" max="64" [(ngModel)]="length" (ngModelChange)="forge()" />
      </label>
      <div class="toggles">
        <label><input type="checkbox" [(ngModel)]="upper" (ngModelChange)="forge()" /> Uppercase</label>
        <label><input type="checkbox" [(ngModel)]="numbers" (ngModelChange)="forge()" /> Numbers</label>
        <label><input type="checkbox" [(ngModel)]="symbols" (ngModelChange)="forge()" /> Symbols</label>
      </div>
      <div class="output">
        <code>{{ password }}</code>
        <button type="button" class="bb-btn" (click)="copy()">Copy</button>
      </div>
      <div class="toy-actions">
        <button type="button" class="bb-btn bb-btn--ghost" (click)="forge()">Generate</button>
        <span class="toy-hint">{{ status }}</span>
      </div>
    </div>
  `,
  styles: [
    `
      label {
        display: grid;
        gap: 0.35rem;
        font-weight: 650;
        color: var(--bb-navy);
      }
      input[type='range'] {
        width: 100%;
        accent-color: var(--bb-navy);
      }
      .toggles {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
      }
      .toggles label {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        grid: none;
      }
      .output {
        display: flex;
        gap: 0.65rem;
        flex-wrap: wrap;
        align-items: center;
        padding: 0.9rem 1rem;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        border-radius: 14px;
      }
      code {
        flex: 1 1 180px;
        font-size: 1rem;
        word-break: break-all;
        color: var(--bb-navy);
      }
    `,
  ],
})
export class PasswordForgeToy {
  length = 20;
  upper = true;
  numbers = true;
  symbols = true;
  password = '';
  status = 'Ready.';

  constructor() {
    this.forge();
  }

  forge(): void {
    let pool = 'abcdefghijklmnopqrstuvwxyz';
    if (this.upper) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (this.numbers) pool += '0123456789';
    if (this.symbols) pool += '!@#$%^&*_-+=?';
    const bytes = new Uint32Array(this.length);
    crypto.getRandomValues(bytes);
    this.password = Array.from(bytes, (n) => pool[n % pool.length]).join('');
    this.status = 'Fresh password forged.';
  }

  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.password);
      this.status = 'Copied.';
    } catch {
      this.status = 'Copy blocked by browser.';
    }
  }
}
