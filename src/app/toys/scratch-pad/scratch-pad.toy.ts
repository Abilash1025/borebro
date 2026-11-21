import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-scratch-pad-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="toy-hud">
        <div class="toy-stat">
          <span>On this device</span>
          <strong>{{ words }} words</strong>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="copy()">Copy</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="clear()">Clear</button>
        </div>
      </div>

      <div class="pad">
        <textarea
          [(ngModel)]="text"
          (ngModelChange)="save()"
          placeholder="Meeting scraps, reminders, messy thoughts…"
          aria-label="Scratch pad notes"
        ></textarea>
      </div>

      <div class="meta">
        <p class="toy-hint">{{ status }}</p>
        <p class="toy-hint">{{ chars }} characters</p>
      </div>
    </div>
  `,
  styles: [
    `
      .pad {
        border: 1px solid var(--bb-line);
        border-radius: 22px;
        background:
          linear-gradient(180deg, transparent 31px, rgba(11, 31, 58, 0.06) 32px) 0 0 / 100% 32px,
          var(--bb-white);
        box-shadow: var(--bb-shadow-soft);
        overflow: hidden;
      }
      textarea {
        min-height: min(48vh, 380px);
        width: 100%;
        resize: vertical;
        border: 0;
        background: transparent;
        padding: 1.1rem 1.2rem;
        line-height: 32px;
        color: var(--bb-ink);
        font-family: var(--bb-font-body);
        box-sizing: border-box;
      }
      textarea:focus {
        outline: none;
      }
      .meta {
        display: flex;
        justify-content: space-between;
        gap: 0.75rem;
        flex-wrap: wrap;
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
