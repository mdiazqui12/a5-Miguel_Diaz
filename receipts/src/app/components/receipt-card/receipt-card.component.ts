import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { star } from 'ionicons/icons';
import { CATEGORY_COLORS, Receipt, formatDate, formatMoney, todayString } from '../../models/receipt';

//one receipt shown as a card. It is used in the Receipts list, in every store folder, and in search results.
@Component({
  selector: 'app-receipt-card',
  templateUrl: 'receipt-card.component.html',
  styleUrls: ['receipt-card.component.scss'],
  imports: [RouterLink, IonIcon],
})
export class ReceiptCardComponent {
  //the receipt to show (the page that uses this card passes it in)
  readonly receipt = input.required<Receipt>();

  readonly dateText = computed(() => formatDate(this.receipt().date));
  readonly totalText = computed(() => formatMoney(this.receipt().total));

  //each category has its own color
  readonly color = computed(() => CATEGORY_COLORS[this.receipt().category] ?? CATEGORY_COLORS['Other']);

  //true if the return window is still open
  readonly returnOpen = computed(() => {
    const returnBy = this.receipt().returnBy;
    return returnBy !== '' && returnBy >= todayString();
  });

  //text about the return window, or empty if the receipt has none
  readonly returnText = computed(() => {
    const returnBy = this.receipt().returnBy;
    if (!returnBy) {
      return '';
    }
    return this.returnOpen() ? 'Return by ' + formatDate(returnBy) : 'Return window closed';
  });

  //what a screen reader says for the whole card
  readonly label = computed(() => {
    const r = this.receipt();
    let text = r.store + ', ' + this.dateText() + ', ' + this.totalText() + ', ' + r.category;
    if (r.important) {
      text += ', pinned';
    }
    if (this.returnText()) {
      text += ', ' + this.returnText();
    }
    return text;
  });

  constructor() {
    addIcons({ star });
  }
}
