import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'tabs',
    loadComponent: () => import('./tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      {
        path: 'receipts',
        loadComponent: () => import('./receipts/receipts.page').then((m) => m.ReceiptsPage),
      },
      { path: '', redirectTo: 'receipts', pathMatch: 'full' },
    ],
  },
  { path: '', redirectTo: 'tabs/receipts', pathMatch: 'full' },
];