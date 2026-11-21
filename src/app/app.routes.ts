import { Routes } from '@angular/router';
import { HomePage } from './pages/home/home.page';
import { CategoryPage } from './pages/category/category.page';
import { PlayPage } from './pages/play/play.page';

export const routes: Routes = [
  { path: '', component: HomePage },
  { path: 'category/:slug', component: CategoryPage },
  { path: 'play/:id', component: PlayPage },
  { path: '**', redirectTo: '' },
];
