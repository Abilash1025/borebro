import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-password-forge-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="stage">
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
      <div class="actions">
        <button type="button" class="bb-btn bb-btn--ghost" (click)="forge()">Generate</button>
        <span>{{ status }}</span>
      </div>
    </div>
  `,
  styles: [
    `
      .stage {
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-panel);
        padding: 1.2rem;
        display: grid;
        gap: 0.9rem;
      }
      label {
        display: grid;
        gap: 0.4rem;
        font-weight: 550;
      }
      .toggles {
        display: flex;
        flex-wrap: wrap;
        gap: 0.85rem;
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
        flex: 1;
        font-size: 1.05rem;
        word-break: break-all;
      }
      .actions {
        display: flex;
        gap: 0.75rem;
        align-items: center;
        color: var(--bb-muted);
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
    const lower = 'abcdefghijklmnopqrstuvwxyz';
    const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*_-+=?';
    let pool = lower;
    if (this.upper) pool += upper;
    if (this.numbers) pool += numbers;
    if (this.symbols) pool += symbols;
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
