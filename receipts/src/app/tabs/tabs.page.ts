import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { receipt, folder, pieChart } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <!--the tab bar sits at the bottom of the screen, which is easy to reach with a thumb-->
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="receipts" href="/tabs/receipts">
          <ion-icon name="receipt"></ion-icon>
          <ion-label>Receipts</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="stores" href="/tabs/stores">
          <ion-icon name="folder"></ion-icon>
          <ion-label>Stores</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="spending" href="/tabs/spending">
          <ion-icon name="pie-chart"></ion-icon>
          <ion-label>Spending</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {
  constructor() {
    //tell Ionic which icons the tab bar uses
    addIcons({ receipt, folder, pieChart });
  }
}
