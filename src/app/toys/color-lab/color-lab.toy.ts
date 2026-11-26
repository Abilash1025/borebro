import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export function normalizeHex(input: string): string | null {
  const clean = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return (
      '#' +
      clean
        .split('')
        .map((c) => c + c)
        .join('')
        .toLowerCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return '#' + clean.toLowerCase();
  }
  return null;
}

export function hexToRgb(hex: string): Rgb | null {
  const norm = normalizeHex(hex);
  if (!norm) return null;
  return {
    r: parseInt(norm.slice(1, 3), 16),
    g: parseInt(norm.slice(3, 5), 16),
    b: parseInt(norm.slice(5, 7), 16),
  };
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function relativeLuminance({ r, g, b }: Rgb): number {
  const lin = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0]! + 0.7152 * lin[1]! + 0.0722 * lin[2]!;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return 1;
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

const PRESETS = ['#0b1f3a', '#2563eb', '#0f766e', '#d97706', '#dc2626', '#7c3aed', '#0f172a', '#64748b'];

@Component({
  selector: 'app-color-lab-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="picker-card toy-panel">
        <div class="picker-row">
          <input type="color" class="swatch-input" [ngModel]="hex" (ngModelChange)="setHex($event)" aria-label="Pick color" />
          <label class="toy-field grow">
            Hex
            <input type="text" class="bb-input bb-mono" [(ngModel)]="hexInput" (ngModelChange)="onHexText($event)" />
          </label>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="randomColor()">Random</button>
        </div>
        <div class="presets">
          @for (p of presets; track p) {
            <button type="button" class="dot" [style.background]="p" [attr.aria-label]="'Color ' + p" (click)="setHex(p)"></button>
          }
        </div>
      </div>

      <div class="formats">
        <button type="button" class="fmt" (click)="copy(hex)">
          <small>HEX</small><strong class="bb-mono">{{ hex }}</strong>
        </button>
        <button type="button" class="fmt" (click)="copy(rgbString)">
          <small>RGB</small><strong class="bb-mono">{{ rgbString }}</strong>
        </button>
        <button type="button" class="fmt" (click)="copy(hslString)">
          <small>HSL</small><strong class="bb-mono">{{ hslString }}</strong>
        </button>
      </div>

      <div class="contrast-grid">
        <div class="preview" [style.background]="hex" style="color: #ffffff">
          <span>White text on color</span>
          <strong>{{ contrastWhite }}:1 · {{ badge(contrastWhite) }}</strong>
        </div>
        <div class="preview" [style.background]="hex" style="color: #0b1f3a">
          <span>Dark ink on color</span>
          <strong>{{ contrastInk }}:1 · {{ badge(contrastInk) }}</strong>
        </div>
      </div>

      <div class="shades" aria-label="Tonal ramp">
        @for (shade of shades; track shade) {
          <button type="button" class="shade" [style.background]="shade" (click)="copy(shade)" [title]="'Copy ' + shade">
            <span>{{ shade }}</span>
          </button>
        }
      </div>

      <p class="toy-hint" aria-live="polite">{{ status }}</p>
    </div>
  `,
  styles: [
    `
      .picker-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        align-items: end;
      }
      .swatch-input {
        width: 54px;
        height: 46px;
        border: 1px solid var(--bb-line);
        border-radius: 12px;
        padding: 3px;
        background: var(--bb-white);
        cursor: pointer;
      }
      .grow {
        flex: 1 1 140px;
      }
      .presets {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
        margin-top: 0.85rem;
      }
      .dot {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        border: 2px solid var(--bb-white);
        box-shadow: 0 0 0 1px var(--bb-line);
        cursor: pointer;
      }
      .formats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.55rem;
      }
      .fmt {
        padding: 0.7rem 0.8rem;
        border-radius: 14px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        color: var(--bb-navy);
        text-align: left;
        cursor: pointer;
        display: grid;
        gap: 0.15rem;
      }
      .fmt:hover {
        background: var(--bb-soft);
      }
      .fmt small {
        font-size: 0.68rem;
        color: var(--bb-muted);
        font-weight: 700;
      }
      .fmt strong {
        font-size: 0.82rem;
        word-break: break-all;
      }
      .contrast-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.65rem;
      }
      .preview {
        padding: 1rem;
        border-radius: 16px;
        border: 1px solid var(--bb-line);
        display: grid;
        gap: 0.2rem;
      }
      .preview span {
        font-size: 0.8rem;
        font-weight: 600;
      }
      .preview strong {
        font-size: 1rem;
      }
      .shades {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 0.4rem;
      }
      .shade {
        min-height: 54px;
        border-radius: 12px;
        border: 1px solid var(--bb-line);
        cursor: pointer;
        display: flex;
        align-items: end;
        justify-content: center;
        padding: 0.3rem;
      }
      .shade span {
        font-size: 0.68rem;
        font-family: ui-monospace, monospace;
        padding: 1px 4px;
        border-radius: 4px;
        background: rgba(255, 255, 255, 0.86);
        color: #0b1f3a;
      }
      @media (max-width: 600px) {
        .formats,
        .contrast-grid {
          grid-template-columns: 1fr;
        }
        .shades {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }
    `,
  ],
})
export class ColorLabToy {
  readonly presets = PRESETS;
  hex = '#2563eb';
  hexInput = '#2563eb';
  status = 'Click any format or shade to copy.';

  get rgb(): Rgb {
    return hexToRgb(this.hex) ?? { r: 37, g: 99, b: 235 };
  }

  get rgbString(): string {
    const { r, g, b } = this.rgb;
    return `rgb(${r}, ${g}, ${b})`;
  }

  get hslString(): string {
    const { r, g, b } = this.rgb;
    const { h, s, l } = rgbToHsl(r, g, b);
    return `hsl(${h}, ${s}%, ${l}%)`;
  }

  get contrastWhite(): number {
    return contrastRatio(this.hex, '#ffffff');
  }

  get contrastInk(): number {
    return contrastRatio(this.hex, '#0b1f3a');
  }

  get shades(): string[] {
    const { r, g, b } = this.rgb;
    const { h, s } = rgbToHsl(r, g, b);
    return [90, 72, 52, 34, 18].map((l) => this.hslToHex(h, s, l));
  }

  badge(ratio: number): string {
    if (ratio >= 7) return 'AAA';
    if (ratio >= 4.5) return 'AA';
    if (ratio >= 3) return 'AA Large';
    return 'Low';
  }

  setHex(val: string): void {
    const norm = normalizeHex(val);
    if (!norm) return;
    this.hex = norm;
    this.hexInput = norm;
  }

  onHexText(val: string): void {
    const norm = normalizeHex(val);
    if (norm) this.hex = norm;
  }

  randomColor(): void {
    const n = Math.floor(Math.random() * 0xffffff);
    this.setHex('#' + n.toString(16).padStart(6, '0'));
  }

  async copy(value: string): Promise<void> {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(value);
      this.status = `Copied ${value}`;
    } catch (error) {
      console.warn('[BoreBro] Color copy failed.', error);
      this.status = `Selected: ${value}`;
    }
  }

  private hslToHex(h: number, s: number, l: number): string {
    const ln = l / 100;
    const a = (s * Math.min(ln, 1 - ln)) / 100;
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      const color = ln - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color)
        .toString(16)
        .padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  }
}
