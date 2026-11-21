import { Component, HostListener, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SurpriseService } from '../../core/surprise.service';
import { ToyCatalogService, ToyKind } from '../../core/toy-catalog.service';
import { BbLogoComponent } from '../../shared/logo/bb-logo.component';
import { Toy } from '../../data/toys';

type DockSection = 'tools' | 'games' | 'chill' | null;

@Component({
  selector: 'app-dock',
  standalone: true,
  imports: [RouterLink, BbLogoComponent],
  template: `
    <aside class="dock" [class.dock--open]="!!open()" aria-label="Main navigation">
      <a routerLink="/" class="dock__brand" aria-label="BoreBro home" (click)="close()">
        <app-bb-logo [size]="46" />
      </a>

      <nav class="dock__nav">
        <button
          type="button"
          class="dock__tab"
          [class.on]="open() === 'tools'"
          [attr.aria-expanded]="open() === 'tools'"
          aria-controls="dock-panel"
          (click)="toggle('tools')"
        >
          <span aria-hidden="true">⌘</span>
          <small>Tools</small>
        </button>
        <button
          type="button"
          class="dock__tab"
          [class.on]="open() === 'games'"
          [attr.aria-expanded]="open() === 'games'"
          aria-controls="dock-panel"
          (click)="toggle('games')"
        >
          <span aria-hidden="true">▶</span>
          <small>Games</small>
        </button>
        <button
          type="button"
          class="dock__tab"
          [class.on]="open() === 'chill'"
          [attr.aria-expanded]="open() === 'chill'"
          aria-controls="dock-panel"
          (click)="toggle('chill')"
        >
          <span aria-hidden="true">◌</span>
          <small>Chill</small>
        </button>
        <a routerLink="/" fragment="browse" class="dock__tab" title="Browse" (click)="close()">
          <span aria-hidden="true">▦</span>
          <small>Browse</small>
        </a>
        <button type="button" class="dock__tab surprise" title="Surprise me" (click)="surpriseAndClose()">
          <span aria-hidden="true">✦</span>
          <small>Surprise</small>
        </button>
      </nav>

      @if (open(); as section) {
        <div class="dock__backdrop" (click)="close()" aria-hidden="true"></div>
        <div class="dock__panel" id="dock-panel" role="region" [attr.aria-label]="panelTitle(section)">
          <div class="dock__panel-head">
            <div>
              <p class="eyebrow">{{ panelEyebrow(section) }}</p>
              <h2>{{ panelTitle(section) }}</h2>
            </div>
            <button type="button" class="dock__close" (click)="close()" aria-label="Close menu">✕</button>
          </div>
          <p class="dock__panel-copy">{{ panelCopy(section) }}</p>
          <div class="dock__list">
            @for (toy of itemsFor(section); track toy.id) {
              <a class="dock__item" [attr.data-kind]="toy.kind" [routerLink]="['/play', toy.id]" (click)="close()">
                <span class="dock__dot" aria-hidden="true"></span>
                <span class="dock__item-copy">
                  <strong>{{ toy.name }}</strong>
                  <small>{{ toy.tagline }}</small>
                </span>
                <span class="dock__mins">~{{ toy.minutes }}m</span>
              </a>
            }
          </div>
          <a class="dock__all" routerLink="/" [fragment]="sectionFragment(section)" (click)="close()">
            See all on home →
          </a>
        </div>
      }
    </aside>
  `,
  styles: [
    `
      .dock {
        position: fixed;
        inset: 0 auto 0 0;
        width: var(--bb-dock);
        z-index: 40;
        display: grid;
        grid-template-rows: auto 1fr;
        justify-items: center;
        gap: 1.2rem;
        padding: 1.1rem 0.7rem;
        background: var(--bb-navy);
        color: var(--bb-white);
      }

      .dock__brand {
        display: grid;
        place-items: center;
        border-radius: 18px;
        overflow: hidden;
        background: rgba(255, 252, 246, 0.08);
      }

      .dock__nav {
        display: grid;
        gap: 0.45rem;
        align-content: start;
        width: 100%;
      }

      .dock__tab {
        display: grid;
        gap: 0.2rem;
        justify-items: center;
        width: 100%;
        padding: 0.7rem 0.35rem;
        border: 0;
        border-radius: 16px;
        background: transparent;
        color: rgba(255, 252, 246, 0.78);
        cursor: pointer;
        font: inherit;
        text-decoration: none;
      }

      .dock__tab span {
        font-size: 1.05rem;
        line-height: 1;
      }

      .dock__tab small {
        font-size: 0.62rem;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        font-weight: 700;
      }

      .dock__tab:hover,
      .dock__tab.on {
        background: rgba(255, 252, 246, 0.12);
        color: #fffcf6;
      }

      .dock__backdrop {
        position: fixed;
        inset: 0;
        left: var(--bb-dock);
        background: rgba(11, 31, 58, 0.28);
        backdrop-filter: blur(2px);
        z-index: 41;
      }

      .dock__panel {
        position: fixed;
        top: 0.85rem;
        bottom: 0.85rem;
        left: calc(var(--bb-dock) + 0.85rem);
        width: min(340px, calc(100vw - var(--bb-dock) - 1.7rem));
        z-index: 42;
        display: grid;
        grid-template-rows: auto auto 1fr auto;
        gap: 0.75rem;
        padding: 1.1rem;
        border-radius: 28px;
        background: var(--bb-panel);
        color: var(--bb-ink);
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow);
        animation: bb-pop-in 240ms var(--bb-ease) both;
      }

      .dock__panel-head {
        display: flex;
        justify-content: space-between;
        align-items: start;
        gap: 0.75rem;
      }

      .eyebrow {
        margin: 0 0 0.2rem;
        font-size: 0.68rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        font-weight: 700;
        color: var(--bb-muted);
      }

      h2 {
        margin: 0;
        font-size: 1.85rem;
        color: var(--bb-navy);
      }

      .dock__close {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        color: var(--bb-navy);
        cursor: pointer;
        font: inherit;
      }

      .dock__panel-copy {
        margin: 0;
        color: var(--bb-muted);
        font-size: 0.9rem;
      }

      .dock__list {
        overflow: auto;
        display: grid;
        gap: 0.45rem;
        padding-right: 0.15rem;
        min-height: 0;
      }

      .dock__item {
        display: grid;
        grid-template-columns: auto 1fr auto;
        gap: 0.7rem;
        align-items: center;
        padding: 0.7rem 0.75rem;
        border-radius: 16px;
        border: 1px solid transparent;
        background: var(--bb-white);
        transition: transform 160ms var(--bb-ease), border-color 160ms var(--bb-ease);
      }

      .dock__item:hover {
        transform: translateX(2px);
        border-color: var(--bb-line-strong);
      }

      .dock__dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--bb-navy);
      }

      .dock__item[data-kind='tool'] .dock__dot {
        background: #2f6fed;
      }
      .dock__item[data-kind='game'] .dock__dot {
        background: #1f8a5b;
      }
      .dock__item[data-kind='chill'] .dock__dot {
        background: #c26b2d;
      }

      .dock__item[data-kind='tool'] {
        background: linear-gradient(135deg, #f4f7ff, #fffcf6);
      }
      .dock__item[data-kind='game'] {
        background: linear-gradient(135deg, #f0f8f3, #fffcf6);
      }
      .dock__item[data-kind='chill'] {
        background: linear-gradient(135deg, #fff5ec, #fffcf6);
      }

      .dock__item-copy {
        display: grid;
        gap: 0.1rem;
        min-width: 0;
      }

      .dock__item-copy strong {
        font-family: var(--bb-font-display);
        font-size: 1.15rem;
        color: var(--bb-navy);
        line-height: 1.15;
      }

      .dock__item-copy small {
        color: var(--bb-muted);
        font-size: 0.78rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .dock__mins {
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--bb-muted);
      }

      .dock__all {
        display: grid;
        place-items: center;
        padding: 0.75rem;
        border-radius: 999px;
        background: var(--bb-navy);
        color: var(--bb-white);
        font-weight: 700;
      }

      @media (max-width: 820px) {
        .dock {
          inset: auto 0 0 0;
          width: 100%;
          height: 72px;
          grid-template-rows: 1fr;
          grid-template-columns: auto 1fr;
          align-items: center;
          padding: 0.55rem 0.75rem;
          gap: 0.75rem;
        }

        .dock__nav {
          display: flex;
          justify-content: space-around;
          align-items: center;
          gap: 0.15rem;
        }

        .dock__tab {
          padding: 0.4rem 0.25rem;
          min-width: 52px;
        }

        .dock__backdrop {
          left: 0;
          bottom: 72px;
        }

        .dock__panel {
          top: auto;
          left: 0.65rem;
          right: 0.65rem;
          bottom: calc(72px + 0.65rem);
          width: auto;
          max-height: min(68vh, 520px);
          border-radius: 24px;
        }
      }
    `,
  ],
})
export class DockComponent {
  readonly surprise = inject(SurpriseService);
  private readonly catalog = inject(ToyCatalogService);
  readonly open = signal<DockSection>(null);

  toggle(section: Exclude<DockSection, null>): void {
    this.open.update((current) => (current === section ? null : section));
  }

  close(): void {
    this.open.set(null);
  }

  surpriseAndClose(): void {
    this.close();
    this.surprise.go();
  }

  itemsFor(section: Exclude<DockSection, null>): Toy[] {
    const kind: ToyKind = section === 'tools' ? 'tool' : section === 'games' ? 'game' : 'chill';
    return this.catalog.getByKind(kind);
  }

  panelTitle(section: Exclude<DockSection, null>): string {
    switch (section) {
      case 'tools':
        return 'Desk tools';
      case 'games':
        return 'Games';
      case 'chill':
        return 'Chill';
      default: {
        const unhandled: never = section;
        return unhandled;
      }
    }
  }

  panelEyebrow(section: Exclude<DockSection, null>): string {
    return `${this.itemsFor(section).length} ready to open`;
  }

  panelCopy(section: Exclude<DockSection, null>): string {
    switch (section) {
      case 'tools':
        return 'Timers, notes, passwords, converters — open one and get back to work.';
      case 'games':
        return 'Words, puzzles, arcade, sort, and idle — scores stay on this device.';
      case 'chill':
        return 'Fidgets, trivia bites, facts, and tiny distractions.';
      default: {
        const unhandled: never = section;
        return unhandled;
      }
    }
  }

  sectionFragment(section: Exclude<DockSection, null>): string {
    switch (section) {
      case 'tools':
        return 'useful';
      case 'games':
        return 'games';
      case 'chill':
        return 'chill';
      default: {
        const unhandled: never = section;
        return unhandled;
      }
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }
}
