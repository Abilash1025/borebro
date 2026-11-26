import { ToyCatalogService } from '../../core/toy-catalog.service';
import { Toy } from '../../data/toys';
import { SHELL_NAV, ShellNavItem } from '../../layout/nav-items';

export interface LabNav {
  item: ShellNavItem;
  count: number | null;
  active: boolean;
}

export interface LabPin {
  toy: Toy;
  best: string | null;
  meta: string;
}

export interface LabSidebarData {
  nav: LabNav[];
  pins: LabPin[];
  streak: number;
}

/** Same sample pins in every mockup so the layouts compare fairly. */
const SAMPLE_PINS: [id: string, best: string | null][] = [
  ['twenty48', '4,096'],
  ['focus-timer', null],
  ['bubble-wrap', null],
  ['snake', '38'],
];

export function buildLabSidebar(catalog: ToyCatalogService): LabSidebarData {
  const nav = SHELL_NAV.map((item) => ({
    item,
    count: item.countOf === null ? null : item.countOf === 'all' ? catalog.getAll().length : catalog.getByKind(item.countOf).length,
    active: item.path === '/',
  }));

  const pins = SAMPLE_PINS.flatMap(([id, best]) => {
    const toy = catalog.getById(id);
    if (!toy) {
      console.warn(`[BoreBro] sidebar lab: sample toy "${id}" is missing from the catalog.`);
      return [];
    }
    return [{ toy, best, meta: `${catalog.kindLabel(toy.kind)} · ~${toy.minutes} min` }];
  });

  return { nav, pins, streak: 4 };
}
