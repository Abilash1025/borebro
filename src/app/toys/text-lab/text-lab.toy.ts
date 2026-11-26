import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

export function toTitleCase(input: string): string {
  return input.replace(/\w\S*/g, (w) => w[0]!.toUpperCase() + w.slice(1).toLowerCase());
}

function splitWords(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function toCamelCase(input: string): string {
  const words = splitWords(input).map((w) => w.toLowerCase());
  return words.map((w, i) => (i === 0 ? w : w[0]!.toUpperCase() + w.slice(1))).join('');
}

export function toSnakeCase(input: string): string {
  return splitWords(input)
    .map((w) => w.toLowerCase())
    .join('_');
}

export function toKebabCase(input: string): string {
  return splitWords(input)
    .map((w) => w.toLowerCase())
    .join('-');
}

@Component({
  selector: 'app-text-lab-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="toy-hud toy-hud--grid stats">
        <div class="toy-stat"><span>Words</span><strong>{{ words }}</strong></div>
        <div class="toy-stat"><span>Chars</span><strong>{{ text.length }}</strong></div>
        <div class="toy-stat"><span>Lines</span><strong>{{ lines }}</strong></div>
        <div class="toy-stat"><span>Read time</span><strong>{{ readTime }}</strong></div>
      </div>

      <textarea
        class="input"
        [(ngModel)]="text"
        placeholder="Paste text here to count words, clean lines, or switch cases…"
        aria-label="Text input"
      ></textarea>

      <div class="transforms" role="group" aria-label="Text transforms">
        <button type="button" class="bb-chip" (click)="apply('upper')">UPPERCASE</button>
        <button type="button" class="bb-chip" (click)="apply('lower')">lowercase</button>
        <button type="button" class="bb-chip" (click)="apply('title')">Title Case</button>
        <button type="button" class="bb-chip" (click)="apply('camel')">camelCase</button>
        <button type="button" class="bb-chip" (click)="apply('snake')">snake_case</button>
        <button type="button" class="bb-chip" (click)="apply('kebab')">kebab-case</button>
        <button type="button" class="bb-chip" (click)="apply('trim')">Clean spaces</button>
        <button type="button" class="bb-chip" (click)="apply('dedupe')">Dedupe lines</button>
        <button type="button" class="bb-chip" (click)="apply('sort')">Sort A→Z</button>
      </div>

      <div class="toy-actions">
        <button type="button" class="bb-btn" (click)="copy()">{{ copied ? 'Copied!' : 'Copy text' }}</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="undo()" [disabled]="!history.length">Undo</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="clear()">Clear</button>
      </div>
    </div>
  `,
  styles: [
    `
      .stats {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
      .input {
        min-height: 220px;
        width: 100%;
        padding: 1rem;
        border-radius: 18px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        color: var(--bb-ink);
        resize: vertical;
        box-sizing: border-box;
        box-shadow: var(--bb-shadow-soft);
      }
      .transforms {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
      }
      @media (max-width: 640px) {
        .stats {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    `,
  ],
})
export class TextLabToy {
  text = 'Paste any draft or list here.\nCheck word counts, deduplicate lines, or convert cases in one click.';
  history: string[] = [];
  copied = false;

  get words(): number {
    const trimmed = this.text.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }

  get lines(): number {
    return this.text ? this.text.split(/\r?\n/).length : 0;
  }

  get readTime(): string {
    const sec = Math.ceil((this.words / 200) * 60);
    if (!this.words) return '0s';
    return sec < 60 ? `${sec}s` : `${Math.ceil(sec / 60)}m`;
  }

  apply(kind: 'upper' | 'lower' | 'title' | 'camel' | 'snake' | 'kebab' | 'trim' | 'dedupe' | 'sort'): void {
    this.history = [...this.history.slice(-15), this.text];
    this.copied = false;
    switch (kind) {
      case 'upper':
        this.text = this.text.toUpperCase();
        break;
      case 'lower':
        this.text = this.text.toLowerCase();
        break;
      case 'title':
        this.text = toTitleCase(this.text);
        break;
      case 'camel':
        this.text = this.text.split(/\r?\n/).map(toCamelCase).join('\n');
        break;
      case 'snake':
        this.text = this.text.split(/\r?\n/).map(toSnakeCase).join('\n');
        break;
      case 'kebab':
        this.text = this.text.split(/\r?\n/).map(toKebabCase).join('\n');
        break;
      case 'trim':
        this.text = this.text
          .split(/\r?\n/)
          .map((l) => l.trim().replace(/\s+/g, ' '))
          .filter(Boolean)
          .join('\n');
        break;
      case 'dedupe': {
        const seen = new Set<string>();
        this.text = this.text
          .split(/\r?\n/)
          .filter((l) => {
            if (seen.has(l)) return false;
            seen.add(l);
            return true;
          })
          .join('\n');
        break;
      }
      case 'sort':
        this.text = this.text
          .split(/\r?\n/)
          .sort((a, b) => a.localeCompare(b))
          .join('\n');
        break;
      default: {
        const exhaustive: never = kind;
        throw new Error(`Unknown transform: ${String(exhaustive)}`);
      }
    }
  }

  undo(): void {
    const prev = this.history.pop();
    if (prev !== undefined) this.text = prev;
  }

  clear(): void {
    this.history = [...this.history.slice(-15), this.text];
    this.text = '';
    this.copied = false;
  }

  async copy(): Promise<void> {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(this.text);
      this.copied = true;
    } catch (error) {
      console.warn('[BoreBro] Text Lab copy failed.', error);
    }
  }
}
