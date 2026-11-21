import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-mood-meter-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool">
      <p class="eyebrow">Dual-axis psych machine</p>
      <h2>{{ title }}</h2>

      <label class="toy-field">
        Energy {{ energy }}
        <input type="range" min="0" max="100" [(ngModel)]="energy" />
      </label>
      <label class="toy-field">
        Chaos {{ chaos }}
        <input type="range" min="0" max="100" [(ngModel)]="chaos" />
      </label>

      <div class="radar" aria-hidden="true">
        <div class="radar__point" [style.left.%]="chaos" [style.bottom.%]="energy"></div>
      </div>

      <article class="report toy-panel toy-panel--flat">
        <p class="code">{{ archetype }}</p>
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
        height: min(32vw, 180px);
        min-height: 140px;
        border: 1px solid var(--bb-line);
        border-radius: 16px;
        background:
          linear-gradient(to right, transparent 49.5%, rgba(11, 31, 58, 0.15) 49.5%, rgba(11, 31, 58, 0.15) 50.5%, transparent 50.5%),
          linear-gradient(to top, transparent 49.5%, rgba(11, 31, 58, 0.15) 49.5%, rgba(11, 31, 58, 0.15) 50.5%, transparent 50.5%),
          var(--bb-white);
        box-shadow: var(--bb-shadow-soft);
      }
      .radar__point {
        position: absolute;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: var(--bb-navy);
        transform: translate(-50%, 50%);
        box-shadow: 0 0 0 6px rgba(11, 31, 58, 0.08);
      }
      .code {
        margin: 0 0 0.4rem;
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
      @media (max-width: 640px) {
        .radar {
          height: 150px;
        }
      }
    `,
  ],
})
export class MoodMeterToy {
  energy = 48;
  chaos = 57;

  get title(): string {
    return 'Live mood diagnosis';
  }

  get archetype(): string {
    if (this.energy > 65 && this.chaos > 65) return 'Chaotic Productive';
    if (this.energy > 65 && this.chaos <= 65) return 'Clean Ambition';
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
      'Open a toy. Close three tabs. Claim victory.',
    ];
  }
}
