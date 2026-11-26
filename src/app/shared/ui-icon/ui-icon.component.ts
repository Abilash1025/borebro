import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type UiIconName =
  | 'home'
  | 'tools'
  | 'games'
  | 'chill'
  | 'browse'
  | 'shuffle'
  | 'search'
  | 'star'
  | 'play'
  | 'clock'
  | 'trophy'
  | 'flame'
  | 'arrow'
  | 'back'
  | 'chevron-left'
  | 'chevron-right'
  | 'expand'
  | 'collapse'
  | 'close'
  | 'link'
  | 'check'
  | 'sparkle'
  | 'enter'
  | 'lock'
  | 'volume-on'
  | 'volume-off';

/** BoreBro UI icon set: 24px grid, 1.8 stroke, inherits currentColor. */
@Component({
  selector: 'app-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      [attr.width]="size"
      [attr.height]="size"
      viewBox="0 0 24 24"
      [attr.fill]="filled ? 'currentColor' : 'none'"
      stroke="currentColor"
      [attr.stroke-width]="stroke"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      @switch (name) {
        @case ('home') {
          <path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M10 21v-6h4v6" />
        }
        @case ('tools') {
          <path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L3.5 17.5l3 3 5.7-5.7a4 4 0 0 0 5.3-5.3l-2.6 2.6-2.4-.6-.6-2.4z" />
        }
        @case ('games') {
          <rect x="2.5" y="7" width="19" height="11" rx="5.5" /><path d="M7.5 10.5v4M5.5 12.5h4" />
          <circle cx="15.5" cy="11.5" r=".9" fill="currentColor" /><circle cx="17.8" cy="13.8" r=".9" fill="currentColor" />
        }
        @case ('chill') {
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
        }
        @case ('browse') {
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" />
        }
        @case ('shuffle') {
          <path d="M16 3h5v5" /><path d="M4 20 21 3" /><path d="M21 16v5h-5" /><path d="m15 15 6 6" /><path d="M4 4l5 5" />
        }
        @case ('search') {
          <circle cx="11" cy="11" r="7" /><path d="m20.5 20.5-4.5-4.5" />
        }
        @case ('star') {
          <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z" />
        }
        @case ('play') {
          <path d="M7 4.5v15l12.5-7.5z" />
        }
        @case ('clock') {
          <circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" />
        }
        @case ('trophy') {
          <path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4" />
          <path d="M12 13v4M8.5 20.5h7M9.5 17h5v3.5h-5z" />
        }
        @case ('flame') {
          <path d="M12 21a6.5 6.5 0 0 0 6.5-6.5c0-4.5-4-6.5-4.5-10.5-2.5 1.8-3.5 4.3-3.2 6.6C9.3 10 8.4 8.8 8.2 7.5 6.3 9.3 5.5 11.8 5.5 14.5A6.5 6.5 0 0 0 12 21z" />
        }
        @case ('arrow') {
          <path d="M5 12h14" /><path d="m13 6 6 6-6 6" />
        }
        @case ('back') {
          <path d="M19 12H5" /><path d="m11 6-6 6 6 6" />
        }
        @case ('chevron-left') {
          <path d="m15 5-7 7 7 7" />
        }
        @case ('chevron-right') {
          <path d="m9 5 7 7-7 7" />
        }
        @case ('expand') {
          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
        }
        @case ('collapse') {
          <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
        }
        @case ('close') {
          <path d="M6 6l12 12M18 6 6 18" />
        }
        @case ('link') {
          <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2" />
          <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2" />
        }
        @case ('check') {
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        }
        @case ('sparkle') {
          <path d="M12 3.5c.6 4.3 1.9 5.6 6.2 6.2-4.3.6-5.6 1.9-6.2 6.2-.6-4.3-1.9-5.6-6.2-6.2 4.3-.6 5.6-1.9 6.2-6.2z" />
          <path d="M18.5 15.5c.3 1.8.8 2.3 2.5 2.5-1.7.3-2.2.8-2.5 2.5-.3-1.7-.8-2.2-2.5-2.5 1.7-.2 2.2-.7 2.5-2.5z" />
        }
        @case ('enter') {
          <path d="M20 5v6a3 3 0 0 1-3 3H5" /><path d="m9 10-4 4 4 4" />
        }
        @case ('lock') {
          <rect x="5" y="10.5" width="14" height="10" rx="2.5" /><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
        }
        @case ('volume-on') {
          <path d="M11 5 6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" />
        }
        @case ('volume-off') {
          <path d="M11 5 6 9H3v6h3l5 4z" /><path d="m22 9-6 6M16 9l6 6" />
        }
      }
    </svg>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        flex-shrink: 0;
        line-height: 0;
      }
    `,
  ],
})
export class UiIconComponent {
  @Input({ required: true }) name!: UiIconName;
  @Input() size = 20;
  @Input() stroke = 1.8;
  @Input() filled = false;
}
