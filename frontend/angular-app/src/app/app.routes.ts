
import { Routes } from '@angular/router';

export const routes: Routes = [
  // Main application layout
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

  // Authentication layout
  {
    path: '',
    loadComponent: () =>
      import('./layout/auth-layout/auth-layout').then(
        (m) => m.AuthLayoutComponent
      ),
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/pages/login-page/login-page').then(
            (m) => m.LoginPageComponent
          ),
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/pages/register-page/register-page').then(
            (m) => m.RegisterPageComponent
          ),
      },
    ],
  },

  // Unknown routes
  {
    path: '**',
    redirectTo: 'movies',
  },
];
