import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { SoundService } from '../../core/sound.service';

const SAVE_KEY = 'bb-pixel-pet';

interface PetSave {
  hunger: number;
  mood: number;
  energy: number;
  xp: number;
  asleep: boolean;
}

@Component({
  selector: 'app-pixel-pet-toy',
  standalone: true,
  template: `
    <div class="toy-shell toy-shell--tool stage">
      <div class="pet toy-panel toy-panel--flat" [class.sleep]="asleep" [class.happy]="mood > 70" [class.sad]="mood < 30">
        <span class="level bb-mono">Lvl {{ level }}</span>
        <div class="face">{{ face }}</div>
        <p class="bubble">{{ speech }}</p>
      </div>

      <div class="meters">
        <div><span>Fullness</span><div class="toy-meter"><i [style.width.%]="100 - hunger"></i></div></div>
        <div><span>Mood</span><div class="toy-meter"><i [style.width.%]="mood"></i></div></div>
        <div><span>Energy</span><div class="toy-meter"><i [style.width.%]="energy"></i></div></div>
      </div>

      <div class="toy-actions">
        <button type="button" class="bb-btn" (click)="feed()">Feed</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="pet()">Pet</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="play()">Play</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="treat()">Treat ★</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="nap()">{{ asleep ? 'Wake up' : 'Nap' }}</button>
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
        width: min(290px, 100%);
        min-height: 186px;
        display: grid;
        place-items: center;
        position: relative;
        transition: transform 180ms var(--bb-ease), opacity 180ms var(--bb-ease);
      }
      .level {
        position: absolute;
        top: 0.75rem;
        right: 0.85rem;
        padding: 0.2rem 0.55rem;
        border-radius: 999px;
        background: var(--bb-bg-deep);
        color: var(--bb-navy);
        font-size: 0.72rem;
        font-weight: 700;
      }
      .pet.happy {
        transform: scale(1.03);
      }
      .pet.sad {
        transform: scale(0.97);
      }
      .pet.sleep {
        opacity: 0.82;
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
  private readonly sound = inject(SoundService);

  hunger = 35;
  mood = 60;
  energy = 70;
  xp = 0;
  asleep = false;
  speech = 'stares politely';
  log = 'Your pixel pet awaits instructions.';
  private timer?: ReturnType<typeof setInterval>;

  get level(): number {
    return 1 + Math.floor(this.xp / 60);
  }

  get face(): string {
    if (this.asleep) return 'ᶻz (－‿－)';
    if (this.mood > 75) return '◉‿◉';
    if (this.mood < 30) return 'ಥ_ಥ';
    if (this.hunger > 70) return '◕︵◕';
    return '•ᴗ•';
  }

  ngOnInit(): void {
    this.load();
    this.timer = setInterval(() => this.tick(), 2600);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
    this.save();
  }

  feed(): void {
    this.asleep = false;
    this.hunger = Math.max(0, this.hunger - 26);
    this.mood = Math.min(100, this.mood + 8);
    this.xp += 10;
    this.speech = 'nom nom';
    this.log = 'Fed. The void is quieter.';
    this.sound.pop(500);
    this.save();
  }

  pet(): void {
    this.asleep = false;
    this.mood = Math.min(100, this.mood + 15);
    this.xp += 8;
    this.speech = 'boop accepted';
    this.log = 'Pet logged in the emotional ledger.';
    this.sound.good();
    this.save();
  }

  play(): void {
    this.asleep = false;
    this.mood = Math.min(100, this.mood + 12);
    this.energy = Math.max(0, this.energy - 12);
    this.hunger = Math.min(100, this.hunger + 8);
    this.xp += 14;
    this.speech = 'tiny chaos!';
    this.log = 'Play session complete. Sparkles imagined.';
    this.sound.pop(640);
    this.save();
  }

  treat(): void {
    this.asleep = false;
    this.hunger = Math.max(0, this.hunger - 14);
    this.mood = Math.min(100, this.mood + 22);
    this.energy = Math.min(100, this.energy + 10);
    this.xp += 20;
    this.speech = '★ snack acquired ★';
    this.log = 'Bonus star treat boosted XP!';
    this.sound.chime();
    this.save();
  }

  nap(): void {
    this.asleep = !this.asleep;
    if (this.asleep) {
      this.energy = Math.min(100, this.energy + 18);
      this.speech = 'zz';
      this.log = 'Nap mode. Recharging energy.';
    } else {
      this.speech = 'wide awake!';
      this.log = 'Back on desk duty.';
    }
    this.sound.click();
    this.save();
  }

  private tick(): void {
    if (this.asleep) {
      this.energy = Math.min(100, this.energy + 5);
      this.save();
      return;
    }
    this.hunger = Math.min(100, this.hunger + 3);
    this.energy = Math.max(0, this.energy - 2);
    this.mood = Math.max(0, this.mood - (this.hunger > 70 ? 5 : 2));
    if (this.energy < 15) this.speech = 'needs nap';
    this.save();
  }

  private save(): void {
    const state: PetSave = {
      hunger: this.hunger,
      mood: this.mood,
      energy: this.energy,
      xp: this.xp,
      asleep: this.asleep,
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('[BoreBro] Could not save Pixel Pet state.', error);
    }
  }

  private load(): void {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw) as Partial<PetSave>;
      this.hunger = Math.max(0, Math.min(100, s.hunger ?? 35));
      this.mood = Math.max(0, Math.min(100, s.mood ?? 60));
      this.energy = Math.max(0, Math.min(100, s.energy ?? 70));
      this.xp = Math.max(0, s.xp ?? 0);
      this.asleep = Boolean(s.asleep);
    } catch (error) {
      console.warn('[BoreBro] Could not load Pixel Pet state.', error);
    }
  }
}
