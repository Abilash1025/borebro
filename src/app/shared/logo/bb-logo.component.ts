import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-bb-logo',
  standalone: true,
  template: `
    <span class="mark" [style.width.px]="size" [style.height.px]="size" [attr.aria-hidden]="decorative ? true : null">
      <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="8" y="8" width="104" height="104" rx="28" fill="#F4F0E6" />
        <path
          d="M34 24h34c16 0 28 8 28 22 0 8-4 14-11 18 10 4 16 12 16 22 0 16-14 26-34 26H34V24z"
          fill="#141414"
        />
        <path
          d="M52 40v16h14c6 0 10-3 10-8s-4-8-10-8H52zm0 28v18h16c8 0 13-4 13-9s-5-9-13-9H52z"
          fill="#F4F0E6"
        />
        <!-- Left eye (half-lidded bored) -->
        <path d="M57 45h10" stroke="#141414" stroke-width="3.5" stroke-linecap="round" />
        <circle cx="62" cy="50" r="2.6" fill="#141414" />
        <!-- Right eye (wink) -->
        <path d="M68 49c2.5 3 8 3 11 0" stroke="#141414" stroke-width="3.2" stroke-linecap="round" />
        <!-- Smirk -->
        <path d="M60 78c5 6 16 6 20-1" stroke="#141414" stroke-width="3.5" stroke-linecap="round" />
        <!-- Skeptical brow -->
        <path d="M55 37c6-5 16-4 22 2" stroke="#141414" stroke-width="3" stroke-linecap="round" />
        <!-- Tiny sweat drop = chronically bored -->
        <path d="M92 34c0 4-3 7-3 7s-3-3-3-7a3 3 0 016 0z" fill="#141414" opacity="0.85" />
      </svg>
    </span>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        line-height: 0;
      }

      .mark {
        display: inline-flex;
        border: 1px solid var(--bb-line, rgba(20, 20, 20, 0.12));
        border-radius: 22%;
        overflow: hidden;
        background: #f4f0e6;
        transition: transform 180ms var(--bb-ease, ease);
      }

      :host:hover .mark {
        transform: rotate(-6deg) scale(1.04);
      }

      svg {
        width: 100%;
        height: 100%;
        display: block;
      }
    `,
  ],
})
export class BbLogoComponent {
  @Input() size = 40;
  @Input() decorative = true;
}
