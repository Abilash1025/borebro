import { Component, OnDestroy, OnInit } from '@angular/core';

interface Shape {
  id: number;
  x: number;
  y: number;
  rot: number;
  kind: 'box' | 'circle' | 'slash';
  hp: number;
}

interface Shard {
  id: number;
  x: number;
  y: number;
}

@Component({
  selector: 'app-rage-smash-toy',
  standalone: true,
  template: `
    <div class="shell">
      <div class="hud">
        <div><span>Smashed</span><strong>{{ smashed }}</strong></div>
        <div><span>Combo</span><strong>x{{ combo }}</strong></div>
        <div><span>Heat</span><strong>{{ heat }}</strong></div>
      </div>
      <div class="stage" [class.shake]="shaking">
        @for (shape of shapes; track shape.id) {
          <button
            type="button"
            class="shape"
            [class.box]="shape.kind === 'box'"
            [class.circle]="shape.kind === 'circle'"
            [class.slash]="shape.kind === 'slash'"
            [style.left.%]="shape.x"
            [style.top.%]="shape.y"
            [style.transform]="'translate(-50%, -50%) rotate(' + shape.rot + 'deg)'"
            (click)="hit(shape)"
            aria-label="Smash"
          ></button>
        }
        @for (shard of shards; track shard.id) {
          <span class="shard" [style.left.%]="shard.x" [style.top.%]="shard.y"></span>
        }
        <p>Click hard. Some shapes need two hits.</p>
      </div>
    </div>
  `,
  styles: [
    `
      .shell {
        display: grid;
        gap: 0.75rem;
      }
      .hud {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
      }
      .hud span {
        display: block;
        font-size: 0.68rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 650;
      }
      .hud strong {
        font-family: var(--bb-font-display);
        font-size: 1.4rem;
      }
      .stage {
        position: relative;
        min-height: min(52vh, 400px);
        height: min(58vh, 460px);
        border: 1px solid var(--bb-line);
        border-radius: var(--bb-radius);
        background: var(--bb-navy);
        overflow: hidden;
        touch-action: manipulation;
      }
      .stage.shake {
        animation: shake 220ms linear;
      }
      @keyframes shake {
        25% {
          transform: translateX(-3px);
        }
        75% {
          transform: translateX(3px);
        }
      }
      .shape {
        position: absolute;
        width: 58px;
        height: 58px;
        border: 0;
        background: var(--bb-panel);
        cursor: pointer;
      }
      .box {
        border-radius: 8px;
      }
      .circle {
        border-radius: 50%;
      }
      .slash {
        width: 70px;
        height: 16px;
        border-radius: 999px;
      }
      .shard {
        position: absolute;
        width: 8px;
        height: 8px;
        background: var(--bb-panel);
        transform: translate(-50%, -50%);
        animation: shard 380ms ease forwards;
        pointer-events: none;
      }
      @keyframes shard {
        to {
          transform: translate(-50%, -50%) scale(4);
          opacity: 0;
        }
      }
      p {
        position: absolute;
        left: 0.85rem;
        right: 0.85rem;
        bottom: 0.75rem;
        margin: 0;
        color: rgba(255, 252, 246, 0.7);
        font-weight: 550;
      }
      @media (max-width: 640px) {
        .stage {
          min-height: min(46vh, 300px);
          height: min(50vh, 340px);
        }
        .shape {
          width: 48px;
          height: 48px;
        }
        .slash {
          width: 58px;
          height: 14px;
        }
      }
    `,
  ],
})
export class RageSmashToy implements OnInit, OnDestroy {
  private nextId = 1;
  private spawnTimer?: ReturnType<typeof setInterval>;
  private comboTimer?: ReturnType<typeof setTimeout>;
  smashed = 0;
  combo = 1;
  heat = 0;
  shaking = false;
  shapes: Shape[] = [];
  shards: Shard[] = [];

  ngOnInit(): void {
    for (let i = 0; i < 6; i++) this.shapes.push(this.makeShape());
    this.spawnTimer = setInterval(() => {
      if (this.shapes.length < 14) this.shapes = [...this.shapes, this.makeShape()];
      this.heat = Math.max(0, this.heat - 1);
    }, 850);
  }

  ngOnDestroy(): void {
    if (this.spawnTimer) clearInterval(this.spawnTimer);
    if (this.comboTimer) clearTimeout(this.comboTimer);
  }

  hit(shape: Shape): void {
    if (shape.hp > 1) {
      this.shapes = this.shapes.map((item) => (item.id === shape.id ? { ...item, hp: item.hp - 1, rot: item.rot + 18 } : item));
      return;
    }
    this.shapes = this.shapes.filter((item) => item.id !== shape.id);
    this.shards = [...this.shards, { id: this.nextId++, x: shape.x, y: shape.y }].slice(-12);
    this.smashed += this.combo;
    this.combo = Math.min(9, this.combo + 1);
    this.heat = Math.min(100, this.heat + 8);
    this.shaking = true;
    window.setTimeout(() => (this.shaking = false), 220);
    if (this.comboTimer) clearTimeout(this.comboTimer);
    this.comboTimer = setTimeout(() => (this.combo = 1), 800);
  }

  private makeShape(): Shape {
    const kinds: Shape['kind'][] = ['box', 'circle', 'slash'];
    return {
      id: this.nextId++,
      x: 10 + Math.random() * 80,
      y: 14 + Math.random() * 70,
      rot: Math.random() * 40 - 20,
      kind: kinds[Math.floor(Math.random() * kinds.length)],
      hp: Math.random() > 0.7 ? 2 : 1,
    };
  }
}
