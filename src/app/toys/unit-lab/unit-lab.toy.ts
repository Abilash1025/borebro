import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

type Kind = 'length' | 'weight' | 'temp';

@Component({
  selector: 'app-unit-lab-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="stage">
      <div class="tabs">
        <button type="button" class="tab" [class.on]="kind === 'length'" (click)="setKind('length')">Length</button>
        <button type="button" class="tab" [class.on]="kind === 'weight'" (click)="setKind('weight')">Weight</button>
        <button type="button" class="tab" [class.on]="kind === 'temp'" (click)="setKind('temp')">Temp</button>
      </div>

      <label>
        Value
        <input type="number" [(ngModel)]="value" />
      </label>

      <div class="row">
        <label>
          From
          <select [(ngModel)]="from">
            @for (unit of units; track unit) {
              <option [value]="unit">{{ unit }}</option>
            }
          </select>
        </label>
        <label>
          To
          <select [(ngModel)]="to">
            @for (unit of units; track unit) {
              <option [value]="unit">{{ unit }}</option>
            }
          </select>
        </label>
      </div>

      <div class="result">
        <p class="eyebrow">Result</p>
        <h2>{{ result }} {{ to }}</h2>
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
      .tabs {
        display: flex;
        gap: 0.4rem;
        flex-wrap: wrap;
      }
      .tab {
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        border-radius: 999px;
        padding: 0.45rem 0.85rem;
        cursor: pointer;
        font-weight: 550;
      }
      .tab.on {
        background: var(--bb-ink);
        color: var(--bb-bg);
        border-color: var(--bb-ink);
      }
      label {
        display: grid;
        gap: 0.35rem;
        font-weight: 550;
      }
      input,
      select {
        border: 1px solid var(--bb-line);
        border-radius: 12px;
        padding: 0.75rem 0.85rem;
        background: var(--bb-white);
      }
      .row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.75rem;
      }
      .result {
        border-top: 1px solid var(--bb-line);
        padding-top: 0.85rem;
      }
      .eyebrow {
        margin: 0 0 0.3rem;
        font-size: 0.7rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 650;
      }
      h2 {
        margin: 0;
        font-size: 2rem;
      }
      @media (max-width: 640px) {
        .row {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class UnitLabToy {
  kind: Kind = 'length';
  value = 1;
  from = 'km';
  to = 'mi';

  get units(): string[] {
    if (this.kind === 'length') return ['mm', 'cm', 'm', 'km', 'in', 'ft', 'yd', 'mi'];
    if (this.kind === 'weight') return ['mg', 'g', 'kg', 'oz', 'lb'];
    return ['C', 'F', 'K'];
  }

  get result(): string {
    const n = Number(this.value);
    if (Number.isNaN(n)) return '—';
    const converted = this.convert(n, this.from, this.to);
    return Number.isFinite(converted) ? String(Math.round(converted * 1000) / 1000) : '—';
  }

  setKind(kind: Kind): void {
    this.kind = kind;
    this.from = this.units[0];
    this.to = this.units[1] ?? this.units[0];
    this.value = 1;
  }

  private convert(value: number, from: string, to: string): number {
    if (this.kind === 'temp') return this.temp(value, from, to);
    const map: Record<string, number> =
      this.kind === 'length'
        ? { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 }
        : { mg: 0.000001, g: 0.001, kg: 1, oz: 0.0283495, lb: 0.453592 };
    const fromFactor = map[from];
    const toFactor = map[to];
    if (fromFactor === undefined || toFactor === undefined) return Number.NaN;
    return (value * fromFactor) / toFactor;
  }

  private temp(value: number, from: string, to: string): number {
    let c = value;
    if (from === 'F') c = ((value - 32) * 5) / 9;
    if (from === 'K') c = value - 273.15;
    if (to === 'C') return c;
    if (to === 'F') return (c * 9) / 5 + 32;
    return c + 273.15;
  }
}
