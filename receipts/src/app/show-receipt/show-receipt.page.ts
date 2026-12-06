import { Component, OnDestroy, OnInit, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { IonContent, IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { close } from 'ionicons/icons';
import { ReceiptService } from '../services/receipt.service';
import { formatDate, formatMoney } from '../models/receipt';

//a full screen, high contrast view of a receipt, for showing at a store counter
@Component({
  selector: 'app-show-receipt',
  templateUrl: 'show-receipt.page.html',
  imports: [IonContent, IonButton, IonIcon],
})
export class ShowReceiptPage implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private location = inject(Location);
  private receiptService = inject(ReceiptService);

  readonly formatDate = formatDate;
  readonly formatMoney = formatMoney;

  readonly id = toSignal(this.route.paramMap.pipe(map((params) => params.get('id') ?? '')), { initialValue: '' });
  readonly receipt = computed(() => this.receiptService.getById(this.id()));
  readonly imageUrl = signal<string | undefined>(undefined);

  //keeps the screen from turning off while the receipt is showing
  private wakeLock: any;

  constructor() {
    addIcons({ close });

    effect(() => {
      const receipt = this.receipt();
      if (!receipt || !receipt.hasImage) {
        this.imageUrl.set(undefined);
        return;
      }
      this.receiptService.getImageUrl(receipt.id).then((url) => this.imageUrl.set(url));
    });
  }

  async ngOnInit() {
    try {
      this.wakeLock = await (navigator as any).wakeLock?.request('screen');
    } catch (error) {
      //not every browser or connection allows this, and the receipt still shows fine without it
    }
  }

  ngOnDestroy() {
    this.wakeLock?.release?.();
  }

  close() {
    this.location.back();
  }
}
