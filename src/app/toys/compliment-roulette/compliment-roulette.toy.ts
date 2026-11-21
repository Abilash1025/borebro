import { Component } from '@angular/core';

@Component({
  selector: 'app-compliment-roulette-toy',
  standalone: true,
  template: `
    <div class="stage">
      <p class="eyebrow">{{ isRoast ? 'Roast chamber' : 'Compliment vault' }}</p>
      <div class="reel" [class.spinning]="spinning">
        <h2>{{ line }}</h2>
      </div>
      <div class="meter">
        <span>Luck</span>
        <i [style.width.%]="luck"></i>
      </div>
      <button type="button" class="bb-btn" (click)="spin()" [disabled]="spinning">Spin the social fate</button>
      <p class="history">{{ history.join(' · ') }}</p>
    </div>
  `,
  styles: [
    `
      .stage {
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-panel);
        padding: 1.4rem;
        display: grid;
        gap: 1rem;
        text-align: center;
      }
      .eyebrow {
        margin: 0;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        font-size: 0.72rem;
        font-weight: 650;
        color: var(--bb-muted);
      }
      .reel {
        min-height: 120px;
        display: grid;
        place-items: center;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        border-radius: 16px;
        padding: 1rem;
      }
      .reel.spinning h2 {
        filter: blur(2px);
        opacity: 0.55;
      }
      h2 {
        margin: 0;
        max-width: 22ch;
        font-size: clamp(1.35rem, 3vw, 1.9rem);
      }
      .meter {
        display: grid;
        gap: 0.35rem;
        text-align: left;
      }
      .meter span {
        font-size: 0.72rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 650;
      }
      .meter i {
        display: block;
        height: 8px;
        background: var(--bb-ink);
      }
      .history {
        margin: 0;
        color: var(--bb-muted);
        font-size: 0.86rem;
        min-height: 1.2em;
        overflow-wrap: anywhere;
      }
      @media (max-width: 640px) {
        .stage {
          padding: 1.1rem;
        }
        .reel {
          min-height: 100px;
        }
        .bb-btn {
          width: 100%;
        }
      }
    `,
  ],
})
export class ComplimentRouletteToy {
  private readonly compliments = [
    'You have main-character posture today.',
    'Your snack timing is elite.',
    'People wish they had your pause button.',
    'You make boredom look curated.',
  ];
  private readonly roasts = [
    'Your to-do list just filed a complaint.',
    'Even your browser tabs look tired.',
    'That idea? Bold. Incorrect. Memorable.',
    'You refresh email like it’s cardio.',
  ];

  line = this.compliments[0];
  isRoast = false;
  spinning = false;
  luck = 50;
  history: string[] = [];

  spin(): void {
    this.spinning = true;
    let ticks = 0;
    const timer = window.setInterval(() => {
      this.isRoast = Math.random() > 0.5;
      const pool = this.isRoast ? this.roasts : this.compliments;
      this.line = pool[Math.floor(Math.random() * pool.length)];
      ticks += 1;
      if (ticks > 10) {
        clearInterval(timer);
        this.spinning = false;
        this.luck = this.isRoast ? Math.max(5, this.luck - 8) : Math.min(100, this.luck + 10);
        this.history = [this.isRoast ? 'Roast' : 'Compliment', ...this.history].slice(0, 6);
      }
    }, 70);
  }
}
