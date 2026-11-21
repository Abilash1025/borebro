import { Injectable } from '@angular/core';
import { CATEGORIES, Category } from '../data/categories';
import { TOYS, Toy } from '../data/toys';

@Injectable({ providedIn: 'root' })
export class ToyCatalogService {
  readonly toys = TOYS;
  readonly categories = CATEGORIES;

  getAll(): Toy[] {
    return this.toys;
  }

  getFeatured(): Toy[] {
    return this.toys.filter((toy) => toy.featured);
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

  getRandom(excludeId?: string): Toy {
    const pool = excludeId ? this.toys.filter((toy) => toy.id !== excludeId) : this.toys;
    const index = Math.floor(Math.random() * pool.length);
    return pool[index] ?? this.toys[0];
  }
}
