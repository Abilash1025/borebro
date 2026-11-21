import { Injectable } from '@angular/core';
import { CATEGORIES, Category, ToyKind } from '../data/categories';
import { DAILY_GAME_IDS, TOYS, Toy } from '../data/toys';

export type { ToyKind } from '../data/categories';

@Injectable({ providedIn: 'root' })
export class ToyCatalogService {
  readonly toys = TOYS;
  readonly categories = CATEGORIES;

  getAll(): Toy[] {
    return this.toys;
  }

  getById(id: string): Toy | undefined {
    return this.toys.find((toy) => toy.id === id);
  }

  getByCategory(slug: string): Toy[] {
    return this.toys.filter((toy) => toy.category === slug);
  }

  getCategory(slug: string): Category | undefined {
    return this.categories.find((category) => category.slug === slug);
  }

  getByKind(kind: ToyKind): Toy[] {
    return this.toys.filter((toy) => toy.kind === kind);
  }

  getKind(toy: Toy): ToyKind {
    return toy.kind;
  }

  getFeatured(): Toy[] {
    const picks = [
      'focus-timer',
      'daily-word',
      'hangman',
      'desk-clicker',
      'color-sort',
      'bubble-wrap',
      'snake',
      'mole-mash',
    ];
    return picks.map((id) => this.getById(id)).filter((toy): toy is Toy => !!toy);
  }

  getNew(): Toy[] {
    return this.toys.filter((toy) => toy.isNew);
  }

  kindLabel(kind: ToyKind): string {
    switch (kind) {
      case 'tool':
        return 'Tool';
      case 'game':
        return 'Game';
      case 'chill':
        return 'Chill';
      default: {
        const unhandled: never = kind;
        return unhandled;
      }
    }
  }

  kindCta(kind: ToyKind): string {
    switch (kind) {
      case 'tool':
        return 'Open';
      case 'game':
        return 'Play';
      case 'chill':
        return 'Try';
      default: {
        const unhandled: never = kind;
        return unhandled;
      }
    }
  }

  search(query: string, kind: ToyKind | 'all' = 'all'): Toy[] {
    const q = query.trim().toLowerCase();
    return this.toys.filter((toy) => {
      if (kind !== 'all' && toy.kind !== kind) return false;
      if (!q) return true;
      const category = this.getCategory(toy.category)?.name ?? '';
      return `${toy.name} ${toy.tagline} ${category}`.toLowerCase().includes(q);
    });
  }

  getRelated(id: string, limit = 3): Toy[] {
    const current = this.getById(id);
    if (!current) return this.toys.slice(0, limit);
    const sameCategory = this.getByCategory(current.category).filter((toy) => toy.id !== id);
    const sameKind = this.toys.filter((toy) => toy.id !== id && toy.kind === current.kind && toy.category !== current.category);
    return [...sameCategory, ...sameKind].slice(0, limit);
  }

  /** Previous / next item within the same kind, wrapping around. */
  getNeighbours(id: string): { prev?: Toy; next?: Toy } {
    const current = this.getById(id);
    if (!current) return {};
    const list = this.getByKind(current.kind);
    const index = list.findIndex((toy) => toy.id === id);
    if (list.length < 2 || index < 0) return {};
    return {
      prev: list[(index - 1 + list.length) % list.length],
      next: list[(index + 1) % list.length],
    };
  }

  getDailyGame(date = new Date()): Toy {
    const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
    const id = DAILY_GAME_IDS[dayNumber % DAILY_GAME_IDS.length];
    return this.getById(id) ?? this.toys[0];
  }

  getRandom(excludeId?: string): Toy {
    const pool = excludeId ? this.toys.filter((toy) => toy.id !== excludeId) : this.toys;
    const index = Math.floor(Math.random() * pool.length);
    return pool[index] ?? this.toys[0];
  }
}
