
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./layout/main-layout/main-layout').then(
        (m) => m.MainLayoutComponent
      ),
    children: [
      {
        path: '',
        redirectTo: 'movies',
        pathMatch: 'full',
      },
      {
        path: 'movies',
        loadComponent: () =>
          import('./features/movies/pages/movie-list-page/movie-list-page').then(
            (m) => m.MovieListPageComponent
          ),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'movies',
  },
];
