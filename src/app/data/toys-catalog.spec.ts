import { TestBed } from '@angular/core/testing';
import { CATEGORIES } from './categories';
import { DAILY_GAME_IDS, TOYS } from './toys';
import { TOY_COMPONENT_MAP } from '../toys/toy-registry';
import { ProgressService } from '../core/progress.service';
import { SoundService } from '../core/sound.service';
import { ToyCatalogService } from '../core/toy-catalog.service';
import { ToyArtComponent } from '../shared/toy-art/toy-art.component';
import { ToyPreviewComponent } from '../shared/toy-preview/toy-preview.component';

describe('BoreBro Catalog, Core Services & All 61 Toys', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('has unique valid metadata for every toy and 1:1 parity with TOY_COMPONENT_MAP', () => {
    expect(TOYS.length).toBe(61);
    const categoryMap = new Map(CATEGORIES.map((c) => [c.slug, c]));
    const ids = new Set<string>();

    for (const toy of TOYS) {
      expect(ids.has(toy.id)).withContext(`Duplicate toy id: ${toy.id}`).toBeFalse();
      ids.add(toy.id);

      const cat = categoryMap.get(toy.category);
      expect(cat).withContext(`Missing category "${toy.category}" for ${toy.id}`).toBeDefined();
      expect(toy.name.trim().length).toBeGreaterThan(0);
      expect(toy.tagline.trim().length).toBeGreaterThan(0);
      expect(toy.minutes).toBeGreaterThan(0);
      expect(toy.howTo.length).toBeGreaterThanOrEqual(2);
      expect(TOY_COMPONENT_MAP[toy.id]).withContext(`Missing registry component for ${toy.id}`).toBeDefined();
    }

    for (const key of Object.keys(TOY_COMPONENT_MAP)) {
      expect(ids.has(key)).withContext(`Orphan component in registry: ${key}`).toBeTrue();
    }

    for (const dailyId of DAILY_GAME_IDS) {
      const found = TOYS.find((t) => t.id === dailyId);
      expect(found).withContext(`Missing DAILY_GAME_ID: ${dailyId}`).toBeDefined();
      expect(found?.kind).toBe('game');
    }
  });

  it('tracks focus rounds and best scores reactively in ProgressService', () => {
    TestBed.configureTestingModule({});
    const progress = TestBed.inject(ProgressService);

    expect(progress.focusRounds()).toBe(0);
    expect(progress.recordFocusRound()).toBe(1);
    expect(progress.focusRounds()).toBe(1);

    expect(progress.reportScore('twenty48', 128, 'high')).toBeTrue();
    expect(progress.reportScore('twenty48', 64, 'high')).toBeFalse();
    expect(progress.getBest('twenty48')).toBe(128);

    expect(progress.reportScore('memory-grid', 20, 'low')).toBeTrue();
    expect(progress.reportScore('memory-grid', 14, 'low')).toBeTrue();
    expect(progress.reportScore('memory-grid', 18, 'low')).toBeFalse();
    expect(progress.getBest('memory-grid')).toBe(14);
  });

  it('persists mute state safely in SoundService', () => {
    TestBed.configureTestingModule({});
    const sound = TestBed.inject(SoundService);

    expect(sound.muted()).toBeFalse();
    sound.toggleMute();
    expect(sound.muted()).toBeTrue();
    expect(localStorage.getItem('bb-muted')).toBe('1');
    sound.setMuted(false);
    expect(sound.muted()).toBeFalse();
    expect(() => {
      sound.click();
      sound.pop();
      sound.good();
      sound.bad();
      sound.chime();
    }).not.toThrow();
  });

  it('resolves catalog filtering and surprise picks in ToyCatalogService', () => {
    TestBed.configureTestingModule({});
    const catalog = TestBed.inject(ToyCatalogService);

    expect(catalog.toys.length).toBe(61);
    expect(catalog.getByKind('tool').length).toBe(12);
    expect(catalog.getByKind('game').length).toBe(29);
    expect(catalog.getByKind('chill').length).toBe(20);
    expect(catalog.getRandom('twenty48').id).not.toBe('twenty48');
  });

  it('renders ToyArt and ToyPreview for every toy without throwing', () => {
    for (const toy of TOYS) {
      const artFix = TestBed.createComponent(ToyArtComponent);
      artFix.componentInstance.id = toy.id;
      artFix.detectChanges();
      expect(artFix.nativeElement.querySelector('svg')).withContext(`ToyArt SVG for ${toy.id}`).toBeTruthy();
      artFix.destroy();

      const prevFix = TestBed.createComponent(ToyPreviewComponent);
      prevFix.componentInstance.toy = toy;
      prevFix.detectChanges();
      expect(prevFix.nativeElement.innerHTML.length).withContext(`ToyPreview for ${toy.id}`).toBeGreaterThan(0);
      prevFix.destroy();
    }
  });

  it('instantiates and destroys every one of the 61 toy components cleanly', () => {
    for (const toy of TOYS) {
      const Comp = TOY_COMPONENT_MAP[toy.id]!;
      const fixture = TestBed.createComponent(Comp);
      expect(() => {
        fixture.detectChanges();
        fixture.destroy();
      })
        .withContext(`Lifecycle error in toy "${toy.id}"`)
        .not.toThrow();
    }
  });
});
