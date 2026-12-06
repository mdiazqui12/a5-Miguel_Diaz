import { Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonButton, IonInput,
  IonTextarea, IonSelect, IonSelectOption, IonToggle, IonChip, IonLabel, IonIcon, ToastController
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { camera, image } from 'ionicons/icons';
import { ReceiptService } from '../services/receipt.service';
import {
  CATEGORIES, Receipt, addDays, makeId, normalizeStore, todayString
} from '../models/receipt';
import { resizeImage } from '../utils/image';

@Component({
  selector: 'app-receipt-form',
  templateUrl: 'receipt-form.page.html',
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonButton, IonInput,
    IonTextarea, IonSelect, IonSelectOption, IonToggle, IonChip, IonLabel, IonIcon
  ],
})
export class ReceiptFormPage {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private receiptService = inject(ReceiptService);
  private toastController = inject(ToastController);

  readonly categories = CATEGORIES;
  readonly today = todayString();

  //the return windows a person can pick
  private readonly baseReturnChoices = [
    { label: 'No return window', days: 0 },
    { label: '14 days', days: 14 },
    { label: '30 days', days: 30 },
    { label: '60 days', days: 60 },
    { label: '90 days', days: 90 }
  ];

  //if this is an edit, this is the id of the receipt being edited (null when adding a new one)
  readonly editingId: string | null = this.route.snapshot.paramMap.get('id');

  //the form fields
  readonly store = signal('');
  readonly date = signal(todayString());
  readonly total = signal('');
  readonly category = signal('Groceries');
  readonly returnDays = signal(0);
  readonly notes = signal('');
  readonly important = signal(false);

  //the photo: a new one the person picked, and the link used to show it
  readonly photo = signal<Blob | undefined>(undefined);
  readonly photoUrl = signal<string | undefined>(undefined);

  readonly saving = signal(false);

  //if the person picks a category themselves, we stop guessing it from the store
  private categoryTouched = false;
  private filled = false;

  //the total as a number
  readonly totalNumber = computed(() => parseFloat(this.total()));

  //the first thing wrong with the form, or empty if it is fine (the Save button stays off until it is empty)
  readonly formError = computed(() => {
    if (!normalizeStore(this.store())) {
      return 'Enter the store name.';
    }
    if (!(this.totalNumber() > 0)) {
      return 'Enter the total, more than $0.';
    }
    if (!this.date() || this.date() > this.today) {
      return 'Pick a date that is not in the future.';
    }
    return '';
  });

  readonly canSave = computed(() => this.formError() === '' && !this.saving());

  //the return choices, plus the current one if it is a custom number of days (from an older receipt)
  readonly returnChoices = computed(() => {
    const days = this.returnDays();
    if (days > 0 && !this.baseReturnChoices.some((choice) => choice.days === days)) {
      return [...this.baseReturnChoices, { label: days + ' days', days: days }];
    }
    return this.baseReturnChoices;
  });

  //the folder this receipt will go into, if the store already has one
  readonly matchedStore = computed(() => {
    const key = normalizeStore(this.store());
    return this.receiptService.stores().find((group) => group.key === key);
  });

  //names of saved stores that look like what the person is typing, so they can tap one instead of retyping
  readonly suggestions = computed(() => {
    const key = normalizeStore(this.store());
    if (!key) {
      return [];
    }
    return this.receiptService.stores().filter((group) => group.key.includes(key) && group.key !== key).slice(0, 4);
  });

  constructor() {
    addIcons({ camera, image });

    //when editing, fill the form with the saved receipt once the receipts have loaded
    effect(() => {
      if (!this.editingId || this.filled || !this.receiptService.loaded()) {
        return;
      }
      const saved = this.receiptService.getById(this.editingId);
      if (!saved) {
        return;
      }
      this.filled = true;
      this.categoryTouched = true;
      this.store.set(saved.store);
      this.date.set(saved.date);
      this.total.set(String(saved.total));
      this.category.set(saved.category);
      this.notes.set(saved.notes);
      this.important.set(saved.important);
      if (saved.returnBy) {
        const msPerDay = 24 * 60 * 60 * 1000;
        this.returnDays.set(Math.round((new Date(saved.returnBy).getTime() - new Date(saved.date).getTime()) / msPerDay));
      }
      if (saved.hasImage) {
        this.receiptService.getImageUrl(saved.id).then((url) => this.photoUrl.set(url));
      }
    });
  }

  // ---------- Store name ----------

  onStoreInput(value: string) {
    this.store.set(value);
    this.guessCategory();
  }

  chooseStore(name: string) {
    this.store.set(name);
    this.guessCategory();
  }

  //if the store already has receipts, use the category of its latest one (unless the person already chose)
  private guessCategory() {
    if (this.categoryTouched) {
      return;
    }
    const match = this.matchedStore();
    if (match) {
      this.category.set(match.receipts[0].category);
    }
  }

  onCategoryChange(value: string) {
    this.categoryTouched = true;
    this.category.set(value);
  }

  // ---------- Photo ----------

  async onPhotoChosen(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    const blob = await resizeImage(file);
    this.photo.set(blob);
    this.photoUrl.set(URL.createObjectURL(blob));
    //clear the input so the same photo can be picked again
    input.value = '';
  }

  // ---------- Saving ----------

  async save() {
    if (!this.canSave()) {
      return;
    }
    this.saving.set(true);

    const existing = this.editingId ? this.receiptService.getById(this.editingId) : undefined;
    const photo = this.photo();
    const date = this.date();

    const receipt: Receipt = {
      id: existing?.id ?? makeId(),
      store: this.store().trim(),
      storeKey: normalizeStore(this.store()),
      date: date,
      total: Math.round(this.totalNumber() * 100) / 100,
      category: this.category(),
      notes: this.notes().trim(),
      important: this.important(),
      returnBy: this.returnDays() > 0 ? addDays(date, this.returnDays()) : '',
      hasImage: !!photo || (existing?.hasImage ?? false),
      createdAt: existing?.createdAt ?? new Date().toISOString()
    };

    await this.receiptService.save(receipt, photo);
    this.saving.set(false);

    const toast = await this.toastController.create({
      message: existing ? 'Receipt updated' : 'Receipt saved',
      duration: 1500,
      color: 'success'
    });
    await toast.present();

    //go to the saved receipt (and replace this page, so the back button does not return to the form)
    await this.router.navigate(['/receipt', receipt.id], { replaceUrl: true });
  }
}
