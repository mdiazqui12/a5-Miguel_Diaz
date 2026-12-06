import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { folder, chevronForward } from 'ionicons/icons';
import { ReceiptService } from '../services/receipt.service';
import { formatDate, formatMoney } from '../models/receipt';

@Component({
  selector: 'app-stores',
  templateUrl: 'stores.page.html',
  imports: [RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonIcon],
})
export class StoresPage {
  private receiptService = inject(ReceiptService);

  //the folders, one for each store
  readonly stores = this.receiptService.stores;
  readonly loaded = this.receiptService.loaded;

  readonly formatDate = formatDate;
  readonly formatMoney = formatMoney;

  constructor() {
    addIcons({ folder, chevronForward });
  }
}
