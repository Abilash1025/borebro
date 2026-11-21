import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-scratch-pad-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="stage">
      <div class="toolbar">
        <strong>{{ words }} words · {{ chars }} chars</strong>
        <div>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="copy()">Copy</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="clear()">Clear</button>
        </div>
      </div>
      <textarea
        [(ngModel)]="text"
        (ngModelChange)="save()"
        placeholder="Dump thoughts, meeting scraps, grocery chaos…"
      ></textarea>
      <p>{{ status }}</p>
    </div>
  `,
  styles: [
    `
      .stage {
        display: grid;
        gap: 0.75rem;
      }
      .toolbar {
        display: flex;
        justify-content: space-between;
        gap: 0.75rem;
        flex-wrap: wrap;
        align-items: center;
      }
      .toolbar div {
        display: flex;
        gap: 0.45rem;
      }
      textarea {
        min-height: 320px;
        width: 100%;
        resize: vertical;
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-white);
        padding: 1rem 1.1rem;
        line-height: 1.6;
      }
      p {
        margin: 0;
        color: var(--bb-muted);
        font-size: 0.88rem;
      }
    `,
  ],
})
export class ScratchPadToy {
  text = localStorage.getItem('bb-scratch-pad') ?? '';
  status = 'Auto-saves in this browser.';

  get words(): number {
    return this.text.trim() ? this.text.trim().split(/\s+/).length : 0;
  }

  get chars(): number {
    return this.text.length;
  }

  save(): void {
    localStorage.setItem('bb-scratch-pad', this.text);
    this.status = 'Saved locally.';
  }

  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.text);
      this.status = 'Copied to clipboard.';
    } catch {
      this.status = 'Copy failed — select and copy manually.';
    }
  }

  clear(): void {
    this.text = '';
    this.save();
    this.status = 'Pad cleared.';
  }
}
