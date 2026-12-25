import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { LibraryService } from './library.service';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canActivate: [() => !inject(LibraryService).library() || inject(Router).parseUrl('/shelf')],
    loadComponent: () => import('./import-page/import-page').then((m) => m.ImportPage),
  },
  {
    path: 'shelf',
    canActivate: [() => !!inject(LibraryService).library() || inject(Router).parseUrl('/')],
    loadComponent: () => import('./shelf-page/shelf-page').then((m) => m.ShelfPage),
    children: [
      {
        path: 'book/:bookId',
        loadComponent: () => import('./book-view/book-view').then((m) => m.BookView),
      },
    ],
  },
  // Among others the links people shared while shelves came from a Goodreads user ID
  { path: '**', redirectTo: '' },
];
