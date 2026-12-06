import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton
} from '@ionic/angular';
import { ReceiptService } from '../services/receipt.service';
import { ReceiptCardComponent } from '../components/receipt-card/receipt-card.component';
import { formatMoney } from '../models/receipt';

@Component({
  selector: 'app-store-detail',
  templateUrl: 'store-detail.page.html',
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, ReceiptCardComponent],
})
export class StoreDetailPage {
  private route = inject(ActivatedRoute);
  private receiptService = inject(ReceiptService);

  readonly formatMoney = formatMoney;

  //the store key from the address, like /store/target
  readonly key = toSignal(this.route.paramMap.pipe(map((params) => params.get('key') ?? '')), { initialValue: '' });

  //this store's folder
  readonly group = computed(() => this.receiptService.stores().find((item) => item.key === this.key()));

  readonly average = computed(() => {
    const group = this.group();
    return group ? group.total / group.receipts.length : 0;
  });

  //spending by month for the bar chart (the last 6 months this store was visited)
  readonly months = computed(() => {
    const group = this.group();
    if (!group) {
      return [];
    }
    const totals = new Map<string, number>();
    for (const receipt of group.receipts) {
      const month = receipt.date.slice(0, 7);
      totals.set(month, (totals.get(month) ?? 0) + receipt.total);
    }
    const entries = [...totals.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-6);
    const biggest = Math.max(...entries.map((entry) => entry[1]), 1);
    return entries.map(([month, total]) => {
      const [year, number] = month.split('-').map(Number);
      return {
        label: new Date(year, number - 1, 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        total: total,
        percent: (total / biggest) * 100
      };
    });
  });
}
