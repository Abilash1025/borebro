import { Injectable, computed, inject, signal } from '@angular/core';
import { ToyCatalogService } from './toy-catalog.service';
import { ScoreMeta, ScoreUnit, Toy } from '../data/toys';

interface RecentEntry {
  id: string;
  at: number;
}

const RECENTS_KEY = 'bb-recents';
const FAVORITES_KEY = 'bb-favorites';
const BESTS_KEY = 'bb-bests';
const MAX_RECENTS = 8;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch (error) {
    console.warn(`[BoreBro] Could not read "${key}" from localStorage; using defaults.`, error);
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`[BoreBro] Could not save "${key}" to localStorage.`, error);
  }
}

export function formatScore(value: number, unit: ScoreUnit): string {
  switch (unit) {
    case 'pts':
      return value.toLocaleString();
    case 'ms':
      return `${value} ms`;
    case 's': {
      if (value < 60) return `${value}s`;
      const m = Math.floor(value / 60);
      const s = value % 60;
      return `${m}:${String(s).padStart(2, '0')}`;
    }
    case 'wpm':
      return `${value} wpm`;
    case 'round':
      return `Round ${value}`;
    case 'wins':
      return `${value} ${value === 1 ? 'win' : 'wins'}`;
    case 'streak':
      return `${value} in a row`;
    case 'moves':
      return `${value} moves`;
    default: {
      const unhandled: never = unit;
      return String(unhandled);
    }
  }
}

/** Stores recents, favorites, and best scores on this device only. */
@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly catalog = inject(ToyCatalogService);

  private readonly recentsState = signal<RecentEntry[]>(readJson<RecentEntry[]>(RECENTS_KEY, []));
  private readonly favoritesState = signal<string[]>(readJson<string[]>(FAVORITES_KEY, []));
  private readonly bestsState = signal<Record<string, number>>(readJson<Record<string, number>>(BESTS_KEY, {}));

  readonly recentToys = computed<Toy[]>(() =>
    this.recentsState()
      .map((entry) => this.catalog.getById(entry.id))
      .filter((toy): toy is Toy => !!toy)
  );

  readonly favoriteToys = computed<Toy[]>(() =>
    this.favoritesState()
      .map((id) => this.catalog.getById(id))
      .filter((toy): toy is Toy => !!toy)
  );

  readonly favoriteIds = computed(() => new Set(this.favoritesState()));

  recordVisit(id: string): void {
    if (!this.catalog.getById(id)) return;
    const next = [{ id, at: Date.now() }, ...this.recentsState().filter((entry) => entry.id !== id)].slice(0, MAX_RECENTS);
    this.recentsState.set(next);
    writeJson(RECENTS_KEY, next);
  }

  clearRecents(): void {
    this.recentsState.set([]);
    writeJson(RECENTS_KEY, []);
  }

  isFavorite(id: string): boolean {
    return this.favoriteIds().has(id);
  }

  toggleFavorite(id: string): void {
    const current = this.favoritesState();
    const next = current.includes(id) ? current.filter((item) => item !== id) : [id, ...current];
    this.favoritesState.set(next);
    writeJson(FAVORITES_KEY, next);
  }

  /** Best score for a toy (or a toy variant key like "minesweeper:easy"). */
  getBest(key: string, meta?: ScoreMeta): number | null {
    const stored = this.bestsState()[key];
    if (typeof stored === 'number') return stored;
    if (meta?.legacyKey) {
      try {
        const legacy = Number(localStorage.getItem(meta.legacyKey));
        if (Number.isFinite(legacy) && legacy > 0) return legacy;
      } catch (error) {
        console.warn(`[BoreBro] Could not read legacy score "${meta.legacyKey}".`, error);
      }
    }
    return null;
  }

  /** Saves the score if it beats the stored best. Returns true for a new record. */
  reportScore(key: string, value: number, better: 'high' | 'low'): boolean {
    if (!Number.isFinite(value)) return false;
    const baseId = key.split(':')[0];
    const meta = this.catalog.getById(baseId)?.score;
    const current = this.getBest(key, key === baseId ? meta : undefined);
    const isRecord = current === null || (better === 'high' ? value > current : value < current);
    if (!isRecord) return false;
    const next = { ...this.bestsState(), [key]: value };
    this.bestsState.set(next);
    writeJson(BESTS_KEY, next);
    return true;
  }

  bestLabel(toy: Toy): string | null {
    if (!toy.score) return null;
    const best = this.getBest(toy.id, toy.score);
    return best === null ? null : formatScore(best, toy.score.unit);
  }
}
