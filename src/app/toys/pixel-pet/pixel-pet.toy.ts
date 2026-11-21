import { Component, OnDestroy, OnInit } from '@angular/core';

@Component({
  selector: 'app-pixel-pet-toy',
  standalone: true,
  template: `
    <div class="toy-shell toy-shell--tool stage">
      <div class="pet toy-panel toy-panel--flat" [class.sleep]="asleep" [class.happy]="mood > 70" [class.sad]="mood < 30">
        <div class="face">{{ face }}</div>
        <p class="bubble">{{ speech }}</p>
      </div>

      <div class="meters">
        <div><span>Hunger</span><div class="toy-meter"><i [style.width.%]="100 - hunger"></i></div></div>
        <div><span>Mood</span><div class="toy-meter"><i [style.width.%]="mood"></i></div></div>
        <div><span>Energy</span><div class="toy-meter"><i [style.width.%]="energy"></i></div></div>
      </div>

      <div class="toy-actions">
        <button type="button" class="bb-btn" (click)="feed()">Feed</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="pet()">Pet</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="play()">Play</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="nap()">Nap</button>
      </div>
      <p class="toy-hint log">{{ log }}</p>
    </div>
  `,
  styles: [
    `
      .stage {
        justify-items: center;
      }
      .pet {
        width: min(280px, 100%);
        min-height: 180px;
        display: grid;
        place-items: center;
        position: relative;
        transition: transform 180ms var(--bb-ease), opacity 180ms var(--bb-ease);
      }
      .pet.happy {
        transform: scale(1.03);
      }
      .pet.sad {
        transform: scale(0.97);
      }
      .pet.sleep {
        opacity: 0.8;
      }
      .face {
        font-size: 3rem;
        color: var(--bb-navy);
      }
      .bubble {
        position: absolute;
        bottom: 0.7rem;
        margin: 0;
        font-size: 0.85rem;
        color: var(--bb-muted);
        font-weight: 550;
      }
      .meters {
        width: min(420px, 100%);
        display: grid;
        gap: 0.55rem;
      }
      .meters span {
        font-size: 0.72rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        font-weight: 650;
        color: var(--bb-muted);
      }
      .toy-actions {
        justify-content: center;
      }
      .log {
        text-align: center;
      }
      @media (max-width: 520px) {
        .toy-actions .bb-btn {
          flex: 1 1 calc(50% - 0.5rem);
        }
      }
    `,
  ],
})
export class PixelPetToy implements OnInit, OnDestroy {
  hunger = 35;
  mood = 60;
  energy = 70;
  asleep = false;
  speech = 'stares politely';
  log = 'Your pixel pet awaits instructions.';
  private timer?: ReturnType<typeof setInterval>;

  get face(): string {
    if (this.asleep) return 'ᶻz';
    if (this.mood > 75) return '◉‿◉';
    if (this.mood < 30) return 'ಥ_ಥ';
    if (this.hunger > 70) return '◕︵◕';
    return '•ᴗ•';
  }

  ngOnInit(): void {
    this.timer = setInterval(() => this.tick(), 2500);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  feed(): void {
    this.asleep = false;
    this.hunger = Math.max(0, this.hunger - 24);
    this.mood = Math.min(100, this.mood + 8);
    this.speech = 'nom nom';
    this.log = 'Fed. The void is quieter.';
  }

  pet(): void {
    this.asleep = false;
    this.mood = Math.min(100, this.mood + 14);
    this.speech = 'boop accepted';
    this.log = 'Pet logged in the emotional ledger.';
  }

  play(): void {
    this.asleep = false;
    this.mood = Math.min(100, this.mood + 10);
    this.energy = Math.max(0, this.energy - 12);
    this.hunger = Math.min(100, this.hunger + 8);
    this.speech = 'tiny chaos';
    this.log = 'Play session complete. Sparkles imagined.';
  }

  nap(): void {
    this.asleep = true;
    this.energy = Math.min(100, this.energy + 20);
    this.speech = 'zz';
    this.log = 'Nap mode. Do not disturb the mythology.';
  }

  private tick(): void {
    if (this.asleep) {
      this.energy = Math.min(100, this.energy + 4);
      return;
    }
    this.hunger = Math.min(100, this.hunger + 4);
    this.energy = Math.max(0, this.energy - 3);
    this.mood = Math.max(0, this.mood - (this.hunger > 70 ? 6 : 2));
    if (this.energy < 15) this.speech = 'needs nap';
  }
}
