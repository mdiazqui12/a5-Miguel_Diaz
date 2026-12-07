import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar, IonButton, IonInput, IonSelect,
  IonSelectOption, IonChip, IonLabel, IonIcon, IonFab, IonFabButton, IonButtons
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, star, notifications  } from 'ionicons/icons';
import { ReceiptService } from '../services/receipt.service';
import { ReceiptCardComponent } from '../components/receipt-card/receipt-card.component';
import { CATEGORIES, Receipt, formatDate } from '../models/receipt';

@Component({
  selector: 'app-receipts',
  templateUrl: 'receipts.page.html',
  imports: [
    RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonSearchbar, IonButton, IonInput, IonSelect,
    IonSelectOption, IonChip, IonLabel, IonIcon, IonFab, IonFabButton, ReceiptCardComponent, IonButtons
  ],
})
export class ReceiptsPage {
  private receiptService = inject(ReceiptService);

  readonly categories = CATEGORIES;
  readonly loaded = this.receiptService.loaded;

  //what the person typed and picked to narrow down the list
  readonly searchText = signal('');
  readonly fromDate = signal('');
  readonly toDate = signal('');
  readonly category = signal('');
  readonly pinnedOnly = signal(false);
  readonly showFilters = signal(false);

  readonly totalReceipts = computed(() => this.receiptService.receipts().length);

  //how many of the filters (not counting the search box) are turned on
  readonly activeFilters = computed(() => {
    let count = 0;
    if (this.fromDate()) { count++; }
    if (this.toDate()) { count++; }
    if (this.category()) { count++; }
    if (this.pinnedOnly()) { count++; }
    return count;
  });

  //the receipts that match the search and the filters, with pinned receipts first
  readonly results = computed(() => {
    const text = this.searchText().trim().toLowerCase();
    const from = this.fromDate();
    const to = this.toDate();
    const category = this.category();
    const pinnedOnly = this.pinnedOnly();

    const matches = this.receiptService.receipts().filter((receipt) => {
      if (text && !this.searchableText(receipt).includes(text)) { return false; }
      if (from && receipt.date < from) { return false; }
      if (to && receipt.date > to) { return false; }
      if (category && receipt.category !== category) { return false; }
      if (pinnedOnly && !receipt.important) { return false; }
      return true;
    });

    //the list is already newest first, and this keeps that order inside the pinned and unpinned groups
    return matches.sort((a, b) => Number(b.important) - Number(a.important));
  });

  constructor() {
    addIcons({ add, star, notifications });
  }

  //everything a person might search for in one receipt: the store, category, notes, date, and amount
  private searchableText(receipt: Receipt): string {
    return [
      receipt.store, receipt.category, receipt.notes, receipt.date,
      formatDate(receipt.date), receipt.total.toFixed(2)
    ].join(' ').toLowerCase();
  }

  clearAll() {
    this.searchText.set('');
    this.fromDate.set('');
    this.toDate.set('');
    this.category.set('');
    this.pinnedOnly.set(false);
  }
}
