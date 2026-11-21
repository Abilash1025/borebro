import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-bb-logo',
  standalone: true,
  template: `
    <span class="mark" [style.width.px]="size" [style.height.px]="size" [attr.aria-hidden]="decorative ? true : null">
      <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="8" y="8" width="104" height="104" rx="28" fill="#FBF7EF" />
        <path
          d="M34 24h34c16 0 28 8 28 22 0 8-4 14-11 18 10 4 16 12 16 22 0 16-14 26-34 26H34V24z"
          fill="#0B1F3A"
        />
        <path
          d="M52 40v16h14c6 0 10-3 10-8s-4-8-10-8H52zm0 28v18h16c8 0 13-4 13-9s-5-9-13-9H52z"
          fill="#FBF7EF"
        />
        <path d="M57 45h10" stroke="#0B1F3A" stroke-width="3.5" stroke-linecap="round" />
        <circle cx="62" cy="50" r="2.6" fill="#0B1F3A" />
        <path d="M68 49c2.5 3 8 3 11 0" stroke="#0B1F3A" stroke-width="3.2" stroke-linecap="round" />
        <path d="M60 78c5 6 16 6 20-1" stroke="#0B1F3A" stroke-width="3.5" stroke-linecap="round" />
        <path d="M55 37c6-5 16-4 22 2" stroke="#0B1F3A" stroke-width="3" stroke-linecap="round" />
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
        border-radius: 22%;
        overflow: hidden;
        background: #fbf7ef;
        transition: transform 180ms var(--bb-ease, ease);
      }

      :host:hover .mark {
        transform: rotate(-4deg) scale(1.03);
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
