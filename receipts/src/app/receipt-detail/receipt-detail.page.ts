import { Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonButton, IonIcon,
  AlertController, ToastController
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { star, starOutline, expand } from 'ionicons/icons';
import { ReceiptService } from '../services/receipt.service';
import { Receipt, formatDate, formatMoney, todayString } from '../models/receipt';

@Component({
  selector: 'app-receipt-detail',
  templateUrl: 'receipt-detail.page.html',
  imports: [
    RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonButton, IonIcon
  ],
})
export class ReceiptDetailPage {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private receiptService = inject(ReceiptService);
  private alertController = inject(AlertController);
  private toastController = inject(ToastController);

  readonly formatDate = formatDate;
  readonly formatMoney = formatMoney;
  readonly loaded = this.receiptService.loaded;

  //the receipt id from the address, like /receipt/abc123
  readonly id = toSignal(this.route.paramMap.pipe(map((params) => params.get('id') ?? '')), { initialValue: '' });

  readonly receipt = computed(() => this.receiptService.getById(this.id()));

  //the link to the saved photo, once it has loaded
  readonly imageUrl = signal<string | undefined>(undefined);

  //true if the return window is still open
  readonly returnOpen = computed(() => {
    const returnBy = this.receipt()?.returnBy ?? '';
    return returnBy !== '' && returnBy >= todayString();
  });

  constructor() {
    addIcons({ star, starOutline, expand });

    //load the photo whenever the receipt changes
    effect(() => {
      const receipt = this.receipt();
      if (!receipt || !receipt.hasImage) {
        this.imageUrl.set(undefined);
        return;
      }
      this.receiptService.getImageUrl(receipt.id).then((url) => this.imageUrl.set(url));
    });
  }

  //pins or unpins the receipt
  async togglePin() {
    const receipt = this.receipt();
    if (receipt) {
      await this.receiptService.save({ ...receipt, important: !receipt.important });
    }
  }

  //asks "are you sure?" before deleting
  async confirmDelete() {
    const receipt = this.receipt();
    if (!receipt) {
      return;
    }
    const alert = await this.alertController.create({
      header: 'Delete this receipt?',
      message: receipt.store + ', ' + formatMoney(receipt.total),
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Delete', role: 'destructive', handler: () => { this.deleteReceipt(receipt); } }
      ]
    });
    await alert.present();
  }

  //deletes the receipt, and offers an Undo for a few seconds (the "uh-oh" safety net)
  private async deleteReceipt(receipt: Receipt) {
    const image = await this.receiptService.getImageBlob(receipt.id);
    await this.receiptService.remove(receipt.id);
    await this.router.navigateByUrl('/tabs/receipts', { replaceUrl: true });

    const toast = await this.toastController.create({
      message: 'Receipt deleted',
      duration: 6000,
      buttons: [{ text: 'Undo', handler: () => { this.receiptService.save(receipt, image); } }]
    });
    await toast.present();
  }
}
