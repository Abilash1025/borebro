import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-bb-icon',
  standalone: true,
  template: `
    <svg viewBox="0 0 64 64" aria-hidden="true" [attr.width]="size" [attr.height]="size">
      @switch (name) {
        @case ('spark') {
          <circle cx="32" cy="32" r="28" fill="#FFE566" />
          <path d="M32 14l4 12h12l-10 7 4 12-10-7-10 7 4-12-10-7h12z" fill="#1A1A1A" />
        }
        @case ('game') {
          <rect x="8" y="18" width="48" height="30" rx="10" fill="#00D4FF" stroke="#1A1A1A" stroke-width="3" />
          <circle cx="22" cy="33" r="4" fill="#1A1A1A" />
          <rect x="38" y="28" width="12" height="4" rx="2" fill="#1A1A1A" />
          <rect x="42" y="24" width="4" height="12" rx="2" fill="#1A1A1A" />
        }
        @case ('blob') {
          <path d="M18 36c0-14 10-22 22-20 10 2 16 12 14 22-2 12-16 18-26 14-8-3-10-10-10-16z" fill="#B8F200" stroke="#1A1A1A" stroke-width="3" />
        }
        @case ('eye') {
          <ellipse cx="32" cy="32" rx="24" ry="16" fill="#7B5CFF" stroke="#1A1A1A" stroke-width="3" />
          <circle cx="32" cy="32" r="8" fill="#FFFEF7" />
          <circle cx="32" cy="32" r="4" fill="#1A1A1A" />
        }
        @case ('smash') {
          <circle cx="32" cy="32" r="26" fill="#FF4D6D" />
          <path d="M20 24l8 8-8 8M44 24l-8 8 8 8" stroke="#FFF" stroke-width="4" stroke-linecap="round" />
        }
        @case ('brain') {
          <path d="M22 20c-6 2-8 10-4 16 2 4 0 8 4 10h20c4-2 2-6 4-10 4-6 2-14-4-16-2-6-10-6-14 0-2-2-4-2-6 0z" fill="#FFE566" stroke="#1A1A1A" stroke-width="3" />
        }
        @case ('cat') {
          <path d="M16 28l8-12 8 8 8-8 8 12v18c0 6-8 10-16 10s-16-4-16-10V28z" fill="#FF4D6D" stroke="#1A1A1A" stroke-width="3" />
          <circle cx="26" cy="36" r="3" fill="#1A1A1A" />
          <circle cx="38" cy="36" r="3" fill="#1A1A1A" />
        }
        @case ('brush') {
          <rect x="28" y="8" width="8" height="28" rx="3" fill="#00D4FF" stroke="#1A1A1A" stroke-width="3" />
          <path d="M20 40h24l-4 14H24z" fill="#7B5CFF" stroke="#1A1A1A" stroke-width="3" />
        }
        @case ('scale') {
          <path d="M32 12v36M18 24h28" stroke="#1A1A1A" stroke-width="3" stroke-linecap="round" />
          <path d="M18 24l-8 14h16zM46 24l-8 14h16z" fill="#7B5CFF" stroke="#1A1A1A" stroke-width="3" />
        }
        @case ('fact') {
          <rect x="14" y="12" width="36" height="40" rx="6" fill="#B8F200" stroke="#1A1A1A" stroke-width="3" />
          <path d="M22 24h20M22 34h16M22 44h12" stroke="#1A1A1A" stroke-width="3" stroke-linecap="round" />
        }
        @case ('emoji') {
          <circle cx="32" cy="32" r="24" fill="#FFE566" stroke="#1A1A1A" stroke-width="3" />
          <circle cx="24" cy="28" r="3" fill="#1A1A1A" />
          <circle cx="40" cy="28" r="3" fill="#1A1A1A" />
          <path d="M22 38c4 6 16 6 20 0" fill="none" stroke="#1A1A1A" stroke-width="3" stroke-linecap="round" />
        }
        @case ('sound') {
          <rect x="12" y="24" width="14" height="16" rx="3" fill="#00D4FF" stroke="#1A1A1A" stroke-width="3" />
          <path d="M26 24l16-10v36L26 40" fill="#B8F200" stroke="#1A1A1A" stroke-width="3" />
        }
        @case ('pet') {
          <circle cx="32" cy="28" r="14" fill="#7B5CFF" stroke="#1A1A1A" stroke-width="3" />
          <rect x="22" y="40" width="20" height="12" rx="6" fill="#FF4D6D" stroke="#1A1A1A" stroke-width="3" />
          <circle cx="28" cy="26" r="2" fill="#FFF" />
          <circle cx="36" cy="26" r="2" fill="#FFF" />
        }
        @case ('logo') {
          <rect x="6" y="10" width="52" height="44" rx="14" fill="#FFE566" stroke="#1A1A1A" stroke-width="3" />
          <circle cx="24" cy="30" r="5" fill="#1A1A1A" />
          <circle cx="40" cy="30" r="5" fill="#1A1A1A" />
          <path d="M22 40c4 6 16 6 20 0" fill="none" stroke="#FF4D6D" stroke-width="3" stroke-linecap="round" />
        }
        @case ('tool') {
          <rect x="10" y="10" width="44" height="44" rx="10" fill="#F4F0E6" stroke="#1A1A1A" stroke-width="3" />
          <path d="M22 40l20-20M34 18l8 8" stroke="#1A1A1A" stroke-width="4" stroke-linecap="round" />
          <circle cx="24" cy="40" r="5" fill="#1A1A1A" />
        }
        @default {
          <circle cx="32" cy="32" r="26" fill="#FFE566" stroke="#1A1A1A" stroke-width="3" />
        }
      }
    </svg>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        line-height: 0;
      }
    `,
  ],
})
export class BbIconComponent {
  @Input() name = 'spark';
  @Input() size = 40;
}
