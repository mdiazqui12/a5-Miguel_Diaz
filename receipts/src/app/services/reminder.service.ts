import { Injectable, effect, inject, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications, LocalNotificationSchema } from '@capacitor/local-notifications';
import { ReceiptService } from './receipt.service';
import { Receipt, addDays, formatDate, formatMoney } from '../models/receipt';

//the name the reminder settings are saved under in the browser
const SETTINGS_KEY = 'receipt-keeper-reminders';

//the id of the test notification (the receipt reminders get bigger ids, made from the receipt id)
const TEST_ID = 1;

//a browser timer cannot wait longer than about 24 days, so on the web we only schedule reminders inside that window
const WEB_MAX_DELAY_MS = 24 * 24 * 60 * 60 * 1000;

//turns a receipt id like "983b3617-6a72-..." into a whole number, because every notification needs a number id
function notificationId(receiptId: string): number {
  let hash = 0;
  for (let i = 0; i < receiptId.length; i++) {
    hash = (hash * 31 + receiptId.charCodeAt(i)) | 0;
  }
  return (Math.abs(hash) % 2000000000) + 10;
}

@Injectable({
  providedIn: 'root'
})
export class ReminderService {
  private receiptService = inject(ReceiptService);

  //is the reminder feature turned on, and how many days before the deadline should it remind
  readonly enabled = signal(false);
  readonly daysBefore = signal(3);

  //true if the person did not allow notifications
  readonly blocked = signal(false);

  //reminders are scheduled one batch at a time, so two batches never run over each other
  private queue: Promise<void> = Promise.resolve();

  constructor() {
    this.loadSettings();

    //schedule the reminders when the app starts, and again whenever the receipts or the settings change
    effect(() => {
      const receipts = this.receiptService.receipts();
      const enabled = this.enabled();
      const daysBefore = this.daysBefore();
      if (!this.receiptService.loaded()) {
        return;
      }
      this.queue = this.queue.then(() => this.scheduleAll(receipts, enabled, daysBefore));
    });
  }

  // ---------- Settings ----------

  //turns the reminders on or off (turning them on asks the person to allow notifications).
  //Returns false if they were not allowed.
  async setEnabled(enabled: boolean): Promise<boolean> {
    if (enabled) {
      const allowed = await this.requestPermission();
      this.blocked.set(!allowed);
      if (!allowed) {
        this.enabled.set(false);
        this.saveSettings();
        return false;
      }
    }
    this.enabled.set(enabled);
    this.saveSettings();
    return true;
  }

  setDaysBefore(days: number) {
    this.daysBefore.set(days);
    this.saveSettings();
  }

  //shows a notification in 5 seconds, so the feature is easy to see in the demo video
  async sendTest(): Promise<boolean> {
    const allowed = await this.requestPermission();
    this.blocked.set(!allowed);
    if (!allowed) {
      return false;
    }
    await LocalNotifications.schedule({
      notifications: [{
        id: TEST_ID,
        title: 'Return deadline coming up',
        body: 'This is a test. Your return reminders will look like this.',
        schedule: { at: new Date(Date.now() + 5000) }
      }]
    });
    return true;
  }

  private loadSettings() {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) {
        const settings = JSON.parse(saved);
        this.enabled.set(!!settings.enabled);
        this.daysBefore.set(Number(settings.daysBefore) || 3);
      }
    } catch (error) {
      console.log('Could not load the reminder settings', error);
    }
  }

  private saveSettings() {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ enabled: this.enabled(), daysBefore: this.daysBefore() }));
  }

  // ---------- Scheduling ----------

  //asks the browser or phone to allow notifications, and returns true if the person said yes
  private async requestPermission(): Promise<boolean> {
    try {
      const result = await LocalNotifications.requestPermissions();
      return result.display === 'granted';
    } catch (error) {
      return false;
    }
  }

  //when to remind about a return: at 9:00 AM, a few days before the last day (or on the last day, if that is too late)
  private reminderTime(returnBy: string, daysBefore: number, now: Date): Date | undefined {
    const nineAm = (dateString: string) => {
      const [year, month, day] = dateString.split('-').map(Number);
      return new Date(year, month - 1, day, 9, 0, 0);
    };
    const early = nineAm(addDays(returnBy, -daysBefore));
    if (early.getTime() > now.getTime()) {
      return early;
    }
    const lastDay = nineAm(returnBy);
    return lastDay.getTime() > now.getTime() ? lastDay : undefined;
  }

  //clears the old reminders and schedules a fresh one for every receipt that has an open return window
  private async scheduleAll(receipts: Receipt[], enabled: boolean, daysBefore: number): Promise<void> {
    try {
      const pending = await LocalNotifications.getPending();
      if (pending.notifications.length > 0) {
        await LocalNotifications.cancel({ notifications: pending.notifications.map((item) => ({ id: item.id })) });
      }
      if (!enabled) {
        return;
      }

      const permission = await LocalNotifications.checkPermissions();
      if (permission.display !== 'granted') {
        this.blocked.set(true);
        return;
      }

      const now = new Date();
      const notifications: LocalNotificationSchema[] = [];
      for (const receipt of receipts) {
        if (!receipt.returnBy) {
          continue;
        }
        const when = this.reminderTime(receipt.returnBy, daysBefore, now);
        if (!when) {
          continue;
        }
        //in a browser, wait to schedule far away reminders until the app is opened again closer to the date
        if (Capacitor.getPlatform() === 'web' && when.getTime() - now.getTime() > WEB_MAX_DELAY_MS) {
          continue;
        }
        notifications.push({
          id: notificationId(receipt.id),
          title: 'Return deadline coming up',
          body: receipt.store + ' (' + formatMoney(receipt.total) + ') can be returned until ' + formatDate(receipt.returnBy) + '.',
          schedule: { at: when }
        });
      }

      if (notifications.length > 0) {
        await LocalNotifications.schedule({ notifications: notifications });
      }
    } catch (error) {
      console.log('Could not schedule the return reminders', error);
    }
  }
}
