import { ToyKind } from '../data/categories';
import { UiIconName } from '../shared/ui-icon/ui-icon.component';

export interface ShellNavItem {
  label: string;
  path: string;
  icon: UiIconName;
  exact: boolean;
  /** Kind used for the count badge; `null` = no count, `'all'` = whole catalog. */
  countOf: ToyKind | 'all' | null;
}

export const SHELL_NAV: readonly ShellNavItem[] = [
  { label: 'Home', path: '/', icon: 'home', exact: true, countOf: null },
  { label: 'Tools', path: '/tools', icon: 'tools', exact: false, countOf: 'tool' },
  { label: 'Games', path: '/games', icon: 'games', exact: false, countOf: 'game' },
  { label: 'Chill', path: '/chill', icon: 'chill', exact: false, countOf: 'chill' },
  { label: 'Browse all', path: '/browse', icon: 'browse', exact: false, countOf: 'all' },
];
