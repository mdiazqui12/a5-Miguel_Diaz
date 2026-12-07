import { Component, inject} from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { ReminderService } from './services/reminder.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  //creating the reminder service when the app starts makes it schedule the return reminders right away
  private reminders = inject(ReminderService);
}
