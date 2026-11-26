import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

const SLOT_KEYS = ['bb-scratch-pad', 'bb-scratch-pad-2', 'bb-scratch-pad-3'] as const;

@Component({
  selector: 'app-scratch-pad-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="toy-hud">
        <div class="tabs" role="tablist" aria-label="Note slots">
          @for (slot of [0, 1, 2]; track slot) {
            <button
              type="button"
              role="tab"
              class="bb-chip"
              [class.bb-chip--active]="activeSlot === slot"
              [attr.aria-selected]="activeSlot === slot"
              (click)="switchSlot(slot)"
            >
              Note {{ slot + 1 }}
            </button>
          }
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn bb-btn--ghost" (click)="stampTime()">+ Time</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="copy()">Copy</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="download()">Export .txt</button>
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
        <p class="toy-hint">{{ words }} words · {{ lines }} lines · {{ chars }} chars</p>
      </div>
    </div>
  `,
  styles: [
    `
      .tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem;
      }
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
  activeSlot = 0;
  text = this.readSlot(0);
  status = 'Auto-saves in this browser';

  get words(): number {
    return this.text.trim() ? this.text.trim().split(/\s+/).length : 0;
  }

  get lines(): number {
    return this.text ? this.text.split(/\r?\n/).length : 0;
  }

  get chars(): number {
    return this.text.length;
  }

  switchSlot(slot: number): void {
    this.activeSlot = slot;
    this.text = this.readSlot(slot);
    this.status = `Switched to Note ${slot + 1}`;
  }

  stampTime(): void {
    const stamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    this.text = this.text ? `${this.text.trimEnd()}\n[${stamp}] ` : `[${stamp}] `;
    this.save();
  }

  save(): void {
    try {
      localStorage.setItem(SLOT_KEYS[this.activeSlot] ?? SLOT_KEYS[0], this.text);
      this.status = 'Saved locally';
    } catch (error) {
      console.warn('[BoreBro] Could not save Scratch Pad text.', error);
      this.status = 'Browser storage is full — copy to keep';
    }
  }

  async copy(): Promise<void> {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(this.text);
      this.status = 'Copied to clipboard';
    } catch (error) {
      console.warn('[BoreBro] Scratch Pad copy failed.', error);
      this.status = 'Copy blocked — select text manually';
    }
  }

  download(): void {
    try {
      const blob = new Blob([this.text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `borebro-note-${this.activeSlot + 1}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      this.status = 'Exported .txt file';
    } catch (error) {
      console.warn('[BoreBro] Export failed.', error);
      this.status = 'Export failed in this browser';
    }
  }

  clear(): void {
    this.text = '';
    this.save();
    this.status = 'Pad cleared';
  }

  private readSlot(slot: number): string {
    try {
      return localStorage.getItem(SLOT_KEYS[slot] ?? SLOT_KEYS[0]) ?? '';
    } catch (error) {
      console.warn('[BoreBro] Could not read Scratch Pad slot.', error);
      return '';
    }
  }
}
