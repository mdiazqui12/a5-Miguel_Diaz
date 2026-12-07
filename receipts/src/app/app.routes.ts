import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    //the tab bar page, with one child page for each tab
    path: 'tabs',
    loadComponent: () => import('./tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      {
        path: 'receipts',
        loadComponent: () => import('./receipts/receipts.page').then((m) => m.ReceiptsPage),
      },
      {
        path: 'stores',
        loadComponent: () => import('./stores/stores.page').then((m) => m.StoresPage),
      },
      {
        path: 'spending',
        loadComponent: () => import('./spending/spending.page').then((m) => m.SpendingPage),
      },
      {
        path: '',
        redirectTo: 'receipts',
        pathMatch: 'full',
      },
    ],
  },
  //add a receipt, or edit one (the "new" route has to come before the ":id" routes)
  {
    path: 'receipt/new',
    loadComponent: () => import('./receipt-form/receipt-form.page').then((m) => m.ReceiptFormPage),
  },
  {
    path: 'receipt/:id/edit',
    loadComponent: () => import('./receipt-form/receipt-form.page').then((m) => m.ReceiptFormPage),
  },
  {
    path: 'receipt/:id',
    loadComponent: () => import('./receipt-detail/receipt-detail.page').then((m) => m.ReceiptDetailPage),
  },
  {
    //the full screen "show this receipt" mode
    path: 'show/:id',
    loadComponent: () => import('./show-receipt/show-receipt.page').then((m) => m.ShowReceiptPage),
  },
  {
    path: 'store/:key',
    loadComponent: () => import('./store-detail/store-detail.page').then((m) => m.StoreDetailPage),
  },
  {
    path: 'reminders',
    loadComponent: () => import('./reminders/reminders.page').then((m) => m.RemindersPage),
  },
  {
    //opening the app goes straight to the receipts tab
    path: '',
    redirectTo: 'tabs/receipts',
    pathMatch: 'full',
  },
];