import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-mood-meter-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="head">
        <div>
          <p class="eyebrow">Dual-axis psych machine</p>
          <h2>Live mood diagnosis</h2>
        </div>
        <div class="presets">
          <button type="button" class="bb-chip" (click)="preset(82, 22)">Morning flow</button>
          <button type="button" class="bb-chip" (click)="preset(26, 20)">3pm slump</button>
          <button type="button" class="bb-chip" (click)="preset(80, 85)">Deadline rush</button>
        </div>
      </div>

      <label class="toy-field">
        Energy · {{ energy }}
        <input type="range" min="0" max="100" [(ngModel)]="energy" />
      </label>
      <label class="toy-field">
        Chaos · {{ chaos }}
        <input type="range" min="0" max="100" [(ngModel)]="chaos" />
      </label>

      <div class="radar" aria-hidden="true">
        <span class="quad q-tl">Clean Ambition</span>
        <span class="quad q-tr">Chaotic Productive</span>
        <span class="quad q-bl">Museum Mode</span>
        <span class="quad q-br">Soft Apocalypse</span>
        <div class="radar__point" [style.left.%]="chaos" [style.bottom.%]="energy"></div>
      </div>

      <article class="report toy-panel toy-panel--flat">
        <div class="report__head">
          <p class="code">{{ archetype }}</p>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="copyReport()">
            {{ copied ? 'Copied' : 'Copy verdict' }}
          </button>
        </div>
        <p class="verdict">{{ verdict }}</p>
        <ul>
          @for (line of prescriptions; track line) {
            <li>{{ line }}</li>
          }
        </ul>
      </article>
    </div>
  `,
  styles: [
    `
      .head {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        justify-content: space-between;
        align-items: end;
      }
      .presets {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem;
      }
      .eyebrow {
        margin: 0;
        font-size: 0.7rem;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 650;
      }
      h2 {
        margin: 0;
        color: var(--bb-navy);
      }
      input[type='range'] {
        width: 100%;
        accent-color: var(--bb-navy);
      }
      .radar {
        position: relative;
        height: min(32vw, 190px);
        min-height: 150px;
        border: 1px solid var(--bb-line);
        border-radius: 16px;
        background:
          linear-gradient(to right, transparent 49.5%, rgba(11, 31, 58, 0.15) 49.5%, rgba(11, 31, 58, 0.15) 50.5%, transparent 50.5%),
          linear-gradient(to top, transparent 49.5%, rgba(11, 31, 58, 0.15) 49.5%, rgba(11, 31, 58, 0.15) 50.5%, transparent 50.5%),
          var(--bb-white);
        box-shadow: var(--bb-shadow-soft);
      }
      .quad {
        position: absolute;
        font-size: 0.68rem;
        font-weight: 650;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--bb-muted);
        opacity: 0.65;
        pointer-events: none;
      }
      .q-tl { top: 8px; left: 10px; }
      .q-tr { top: 8px; right: 10px; }
      .q-bl { bottom: 8px; left: 10px; }
      .q-br { bottom: 8px; right: 10px; }
      .radar__point {
        position: absolute;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: var(--bb-navy);
        transform: translate(-50%, 50%);
        box-shadow: 0 0 0 6px rgba(11, 31, 58, 0.1);
      }
      .report__head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        margin-bottom: 0.4rem;
      }
      .code {
        margin: 0;
        font-family: var(--bb-font-display);
        font-size: 1.5rem;
        color: var(--bb-navy);
      }
      .verdict {
        margin: 0 0 0.55rem;
        color: var(--bb-muted);
      }
      ul {
        margin: 0;
        padding-left: 1.1rem;
        color: var(--bb-ink);
      }
    `,
  ],
})
export class MoodMeterToy {
  energy = 48;
  chaos = 57;
  copied = false;

  get archetype(): string {
    if (this.energy > 65 && this.chaos > 65) return 'Chaotic Productive';
    if (this.energy > 65 && this.chaos <= 35) return 'Precision Laser';
    if (this.energy > 65) return 'Clean Ambition';
    if (this.energy <= 35 && this.chaos > 65) return 'Soft Apocalypse';
    if (this.energy <= 35 && this.chaos <= 35) return 'Museum Mode';
    return 'Elegant Drift';
  }

  get verdict(): string {
    return `Energy ${this.energy} / Chaos ${this.chaos}. Official BoreBro reading: treat yourself like a slightly haunted houseplant.`;
  }

  get prescriptions(): string[] {
    return [
      this.energy < 40 ? 'Prescription: warm drink, zero meetings.' : 'Prescription: walk once around the room like a CEO.',
      this.chaos > 60 ? 'Avoid inboxes. They can smell fear.' : 'One tidy action is allowed. Only one.',
      'Open a 2-minute toy. Close three stale tabs. Claim victory.',
    ];
  }

  preset(energy: number, chaos: number): void {
    this.energy = energy;
    this.chaos = chaos;
    this.copied = false;
  }

  async copyReport(): Promise<void> {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(`${this.archetype} — ${this.verdict}`);
      this.copied = true;
    } catch (error) {
      console.warn('[BoreBro] Mood copy failed.', error);
    }
  }
}
