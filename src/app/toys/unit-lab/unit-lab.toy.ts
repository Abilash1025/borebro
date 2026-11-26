import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

type Kind = 'length' | 'weight' | 'temp' | 'data' | 'speed' | 'time';

const FACTOR_MAPS: Record<Exclude<Kind, 'temp'>, Record<string, number>> = {
  length: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 },
  weight: { mg: 0.000001, g: 0.001, kg: 1, oz: 0.028349523125, lb: 0.45359237 },
  data: { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 },
  speed: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, knot: 0.514444 },
  time: { ms: 0.001, s: 1, min: 60, h: 3600, day: 86400 },
};

const UNIT_LISTS: Record<Kind, string[]> = {
  length: ['mm', 'cm', 'm', 'km', 'in', 'ft', 'yd', 'mi'],
  weight: ['mg', 'g', 'kg', 'oz', 'lb'],
  temp: ['C', 'F', 'K'],
  data: ['B', 'KB', 'MB', 'GB', 'TB'],
  speed: ['m/s', 'km/h', 'mph', 'knot'],
  time: ['ms', 's', 'min', 'h', 'day'],
};

@Component({
  selector: 'app-unit-lab-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="tabs">
        <button type="button" class="bb-chip" [class.bb-chip--active]="kind === 'length'" (click)="setKind('length')">Length</button>
        <button type="button" class="bb-chip" [class.bb-chip--active]="kind === 'weight'" (click)="setKind('weight')">Weight</button>
        <button type="button" class="bb-chip" [class.bb-chip--active]="kind === 'temp'" (click)="setKind('temp')">Temp</button>
        <button type="button" class="bb-chip" [class.bb-chip--active]="kind === 'data'" (click)="setKind('data')">Data</button>
        <button type="button" class="bb-chip" [class.bb-chip--active]="kind === 'speed'" (click)="setKind('speed')">Speed</button>
        <button type="button" class="bb-chip" [class.bb-chip--active]="kind === 'time'" (click)="setKind('time')">Time</button>
      </div>

      <div class="toy-panel">
        <label class="toy-field">
          Value
          <input type="number" name="value" [(ngModel)]="value" inputmode="decimal" />
        </label>
        <div class="row">
          <label class="toy-field">
            From
            <select [(ngModel)]="from">
              @for (unit of units; track unit) {
                <option [value]="unit">{{ unit }}</option>
              }
            </select>
          </label>
          <button type="button" class="swap" (click)="swap()" aria-label="Swap units">⇄</button>
          <label class="toy-field">
            To
            <select [(ngModel)]="to">
              @for (unit of units; track unit) {
                <option [value]="unit">{{ unit }}</option>
              }
            </select>
          </label>
        </div>
      </div>

      <div class="result">
        <div class="result__top">
          <div>
            <p class="eyebrow">Result</p>
            <h2>{{ result }} <small>{{ to }}</small></h2>
            <p class="toy-hint">{{ value || 0 }} {{ from }} → {{ to }}</p>
          </div>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="copy()">{{ copied ? 'Copied' : 'Copy' }}</button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
      }
      .row {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        gap: 0.65rem;
        align-items: end;
        margin-top: 0.85rem;
      }
      .swap {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        color: var(--bb-navy);
        font-size: 1.1rem;
        cursor: pointer;
        margin-bottom: 0.1rem;
      }
      .result {
        border: 1px solid var(--bb-line);
        border-radius: 22px;
        background: linear-gradient(160deg, var(--bb-white), var(--bb-panel));
        padding: 1.15rem 1.2rem;
        box-shadow: var(--bb-shadow-soft);
      }
      .result__top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.8rem;
        flex-wrap: wrap;
      }
      .eyebrow {
        margin: 0 0 0.25rem;
        font-size: 0.7rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 700;
      }
      h2 {
        margin: 0;
        font-size: clamp(1.8rem, 5vw, 2.35rem);
        color: var(--bb-navy);
      }
      h2 small {
        font-size: 0.55em;
        color: var(--bb-muted);
        font-family: var(--bb-font-body);
        font-weight: 650;
      }
      @media (max-width: 640px) {
        .row {
          grid-template-columns: 1fr;
        }
        .swap {
          width: 100%;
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
  copied = false;

  get units(): string[] {
    return UNIT_LISTS[this.kind];
  }

  get result(): string {
    const n = Number(this.value);
    if (!Number.isFinite(n)) return '—';
    const converted = this.convert(n, this.from, this.to);
    if (!Number.isFinite(converted)) return '—';
    if (converted === 0) return '0';
    const abs = Math.abs(converted);
    if (abs >= 0.001 && abs < 1e9) {
      return Number(converted.toPrecision(7)).toString();
    }
    return converted.toExponential(4);
  }

  setKind(kind: Kind): void {
    this.kind = kind;
    this.from = this.units[0]!;
    this.to = this.units[1] ?? this.units[0]!;
    this.value = 1;
    this.copied = false;
  }

  swap(): void {
    const prev = this.from;
    this.from = this.to;
    this.to = prev;
    this.copied = false;
  }

  async copy(): Promise<void> {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(`${this.result} ${this.to}`);
      this.copied = true;
    } catch (error) {
      console.warn('[BoreBro] Unit Lab copy failed.', error);
    }
  }

  private convert(value: number, from: string, to: string): number {
    if (this.kind === 'temp') return this.temp(value, from, to);
    const map = FACTOR_MAPS[this.kind];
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
