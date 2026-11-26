import { Injectable, computed, inject, signal } from '@angular/core';
import { ToyCatalogService } from './toy-catalog.service';
import { ScoreMeta, ScoreUnit, Toy } from '../data/toys';

interface RecentEntry {
  id: string;
  at: number;
}

export interface RecentToy {
  toy: Toy;
  at: number;
}

const RECENTS_KEY = 'bb-recents';
const FAVORITES_KEY = 'bb-favorites';
const BESTS_KEY = 'bb-bests';
const VISIT_DAYS_KEY = 'bb-visit-days';
const FOCUS_ROUNDS_KEY = 'bb-focus-rounds';
const MAX_RECENTS = 8;
const MAX_VISIT_DAYS = 120;
const DAY_MS = 86_400_000;

/** Local calendar day as YYYY-MM-DD (so streaks follow the user's midnight, not UTC). */
function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Consecutive days visited, counting back from today. */
function countStreak(days: readonly string[], today = new Date()): number {
  const visited = new Set(days);
  let streak = 0;
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  while (visited.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function formatTimeAgo(timestamp: number, now = Date.now()): string {
  const diff = Math.max(0, now - timestamp);
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(diff / DAY_MS);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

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
  private readonly visitDaysState = signal<string[]>(readJson<string[]>(VISIT_DAYS_KEY, []));
  private readonly focusRoundsState = signal<number>(this.readFocusRounds());

  readonly recentEntries = computed<RecentToy[]>(() =>
    this.recentsState()
      .map((entry) => ({ toy: this.catalog.getById(entry.id), at: entry.at }))
      .filter((entry): entry is RecentToy => !!entry.toy)
  );

  readonly recentToys = computed<Toy[]>(() => this.recentEntries().map((entry) => entry.toy));

  /** Days in a row this device has opened BoreBro (today included). */
  readonly streak = computed(() => countStreak(this.visitDaysState()));

  /** Total focus rounds finished in the Focus Timer on this device. */
  readonly focusRounds = computed(() => this.focusRoundsState());

  constructor() {
    this.markVisitToday();
  }

  recordFocusRound(): number {
    const next = this.focusRoundsState() + 1;
    this.focusRoundsState.set(next);
    try {
      localStorage.setItem(FOCUS_ROUNDS_KEY, String(next));
    } catch (error) {
      console.warn(`[BoreBro] Could not save "${FOCUS_ROUNDS_KEY}" to localStorage.`, error);
    }
    return next;
  }

  private readFocusRounds(): number {
    try {
      const value = Number(localStorage.getItem(FOCUS_ROUNDS_KEY) ?? 0);
      return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
    } catch (error) {
      console.warn(`[BoreBro] Could not read "${FOCUS_ROUNDS_KEY}" from localStorage.`, error);
      return 0;
    }
  }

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

  private markVisitToday(): void {
    const today = dayKey(new Date());
    const days = this.visitDaysState();
    if (days.includes(today)) return;
    const next = [...days, today].slice(-MAX_VISIT_DAYS);
    this.visitDaysState.set(next);
    writeJson(VISIT_DAYS_KEY, next);
  }
}
