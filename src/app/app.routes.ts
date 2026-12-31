import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home').then((m) => m.HomeComponent),
  },
  {
    path: 'menu',
    loadComponent: () => import('./features/menu/menu').then((m) => m.MenuPageComponent),
  },
  {
    path: 'story',
    loadComponent: () => import('./features/story/story').then((m) => m.StoryPageComponent),
  },
  {
    path: 'experience',
    loadComponent: () =>
      import('./features/experience/experience').then((m) => m.ExperiencePageComponent),
  },
  {
    path: 'gallery',
    loadComponent: () => import('./features/gallery/gallery').then((m) => m.GalleryPageComponent),
  },
  {
    path: 'reservation',
    loadComponent: () =>
      import('./features/reservation/reservation').then((m) => m.ReservationPageComponent),
  },
  {
    path: 'contact',
    loadComponent: () => import('./features/contact/contact').then((m) => m.ContactPageComponent),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found').then((m) => m.NotFoundComponent),
  },
];
