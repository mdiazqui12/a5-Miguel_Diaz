import { Component, computed, inject, signal } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonToggle, IonSelect,
  IonSelectOption, IonButton, IonIcon
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { notifications } from 'ionicons/icons';
import { ReceiptService } from '../services/receipt.service';
import { ReminderService } from '../services/reminder.service';
import { ReceiptCardComponent } from '../components/receipt-card/receipt-card.component';
import { todayString } from '../models/receipt';

@Component({
  selector: 'app-reminders',
  templateUrl: 'reminders.page.html',
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonToggle, IonSelect,
    IonSelectOption, IonButton, IonIcon, ReceiptCardComponent
  ],
})
export class RemindersPage {
  private receiptService = inject(ReceiptService);
  readonly reminders = inject(ReminderService);

  //a message under the test button
  readonly testMessage = signal('');

  //the receipts with a return window that is still open, soonest deadline first
  readonly deadlines = computed(() => {
    const today = todayString();
    return this.receiptService.receipts()
      .filter((receipt) => receipt.returnBy !== '' && receipt.returnBy >= today)
      .sort((a, b) => a.returnBy.localeCompare(b.returnBy));
  });

  constructor() {
    addIcons({ notifications });
  }

  //turns the reminders on or off
  async onToggle(event: any) {
    const worked = await this.reminders.setEnabled(event.detail.checked);
    if (!worked) {
      //put the switch back to off
      event.target.checked = false;
    }
  }

  async sendTest() {
    const worked = await this.reminders.sendTest();
    this.testMessage.set(worked
      ? 'A test reminder will appear in 5 seconds.'
      : 'Notifications are blocked. Allow them in your browser or phone settings, then try again.');
  }

  //"3 days left", "1 day left", or "Last day to return"
  daysLeftText(returnBy: string): string {
    const [year, month, day] = returnBy.split('-').map(Number);
    const [todayYear, todayMonth, todayDay] = todayString().split('-').map(Number);
    const msPerDay = 24 * 60 * 60 * 1000;
    const days = Math.round((new Date(year, month - 1, day).getTime() - new Date(todayYear, todayMonth - 1, todayDay).getTime()) / msPerDay);
    if (days === 0) {
      return 'Last day to return';
    }
    return days === 1 ? '1 day left' : days + ' days left';
  }
}
