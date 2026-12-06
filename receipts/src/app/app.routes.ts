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
      {
        path: 'receipt/new',
        loadComponent: () => import('./receipt-form/receipt-form.page').then((m) => m.ReceiptFormPage),
      },
      {
        path: 'receipt/:id/edit',
        loadComponent: () => import('./receipt-form/receipt-form.page').then((m) => m.ReceiptFormPage),
      },
      { path: '', redirectTo: 'receipts', pathMatch: 'full' },
    ],
  },
  { path: '', redirectTo: 'tabs/receipts', pathMatch: 'full' },
];