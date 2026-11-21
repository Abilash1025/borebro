import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-scratch-pad-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell">
      <div class="toy-hud">
        <div class="toy-stat">
          <span>Scratch pad</span>
          <strong>{{ words }} words</strong>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="copy()">Copy</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="clear()">Clear</button>
        </div>
      </div>
      <textarea
        [(ngModel)]="text"
        (ngModelChange)="save()"
        placeholder="Meeting scraps, reminders, messy thoughts…"
      ></textarea>
      <p class="toy-hint">{{ status }} · {{ chars }} characters</p>
    </div>
  `,
  styles: [
    `
      textarea {
        min-height: min(48vh, 360px);
        width: 100%;
        resize: vertical;
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-white);
        padding: 1rem 1.1rem;
        line-height: 1.65;
        color: var(--bb-ink);
      }
    `,
  ],
})
export class ScratchPadToy {
  text = localStorage.getItem('bb-scratch-pad') ?? '';
  status = 'Auto-saves in this browser';

  get words(): number {
    return this.text.trim() ? this.text.trim().split(/\s+/).length : 0;
  }

  get chars(): number {
    return this.text.length;
  }

  save(): void {
    localStorage.setItem('bb-scratch-pad', this.text);
    this.status = 'Saved locally';
  }

  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.text);
      this.status = 'Copied';
    } catch {
      this.status = 'Copy blocked — select manually';
    }
  }

  clear(): void {
    this.text = '';
    this.save();
    this.status = 'Pad cleared';
  }
}
