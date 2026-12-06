import { Injectable, computed, signal } from '@angular/core';
import { Receipt, SpendingSlice, StoreGroup } from '../models/receipt';

//the browser database (IndexedDB) where receipts and their pictures are saved
const DB_NAME = 'receipt-keeper';
const DB_VERSION = 1;
const RECEIPT_STORE = 'receipts';
const IMAGE_STORE = 'images';

@Injectable({
  providedIn: 'root'
})
export class ReceiptService {
  //every saved receipt, newest purchase first.
  //These are signals, which tell the screen to update by itself when the data changes.
  readonly receipts = signal<Receipt[]>([]);

  //false until the saved receipts have been read from the database
  readonly loaded = signal(false);

  //the receipts grouped by store, like folders (the biggest folders first)
  readonly stores = computed<StoreGroup[]>(() => {
    const groups = new Map<string, StoreGroup>();
    for (const receipt of this.receipts()) {
      let group = groups.get(receipt.storeKey);
      if (!group) {
        group = { key: receipt.storeKey, name: receipt.store, receipts: [], total: 0 };
        groups.set(receipt.storeKey, group);
      }
      group.receipts.push(receipt);
      group.total += receipt.total;
    }
    return [...groups.values()].sort((a, b) => b.receipts.length - a.receipts.length || a.name.localeCompare(b.name));
  });

  //the slices for the "spending by category" pie chart
  readonly spendingByCategory = computed<SpendingSlice[]>(() => {
    const totals = new Map<string, number>();
    for (const receipt of this.receipts()) {
      totals.set(receipt.category, (totals.get(receipt.category) ?? 0) + receipt.total);
    }
    return [...totals.entries()]
      .map(([label, total]) => ({ label, total }))
      .sort((a, b) => b.total - a.total);
  });

  //the slices for the "spending by store" pie chart
  readonly spendingByStore = computed<SpendingSlice[]>(() => {
    return this.stores()
      .map((group) => ({ label: group.name, total: group.total }))
      .sort((a, b) => b.total - a.total);
  });

  private dbPromise: Promise<IDBDatabase> | undefined;

  constructor() {
    //when the app starts, bring back the receipts saved last time
    this.loadAll();
  }

  // ---------- Public methods ----------

  //saves a new receipt (and its picture, if there is one), or updates one that already exists
  async save(receipt: Receipt, image?: Blob): Promise<void> {
    if (image) {
      await this.run(IMAGE_STORE, 'readwrite', (store) => store.put({ id: receipt.id, blob: image }));
    }
    await this.run(RECEIPT_STORE, 'readwrite', (store) => store.put(receipt));
    this.receipts.update((list) => this.sortNewestFirst([...list.filter((item) => item.id !== receipt.id), receipt]));
  }

  //deletes a receipt and its picture
  async remove(id: string): Promise<void> {
    await this.run(RECEIPT_STORE, 'readwrite', (store) => store.delete(id));
    await this.run(IMAGE_STORE, 'readwrite', (store) => store.delete(id));
    this.receipts.update((list) => list.filter((item) => item.id !== id));
  }

  //finds one receipt by its id
  getById(id: string): Receipt | undefined {
    return this.receipts().find((item) => item.id === id);
  }

  //gives back a link to the saved picture of a receipt, or undefined if there is none
  async getImageUrl(id: string): Promise<string | undefined> {
    const record = await this.run<any>(IMAGE_STORE, 'readonly', (store) => store.get(id));
    return record ? URL.createObjectURL(record.blob) : undefined;
  }
    //gives back the saved picture itself (used to undo a delete), or undefined if there is none
  async getImageBlob(id: string): Promise<Blob | undefined> {
    const record = await this.run<any>(IMAGE_STORE, 'readonly', (store) => store.get(id));
    return record ? record.blob : undefined;
  }

  // ---------- Database helpers ----------

  private async loadAll(): Promise<void> {
    try {
      const saved = await this.run<Receipt[]>(RECEIPT_STORE, 'readonly', (store) => store.getAll());
      this.receipts.set(this.sortNewestFirst(saved));
    } catch (error) {
      console.log('Could not load the saved receipts', error);
    }
    this.loaded.set(true);
  }

  private sortNewestFirst(list: Receipt[]): Receipt[] {
    return [...list].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }

  //opens the database (and creates the two "tables" the first time)
  private openDb(): Promise<IDBDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = () => {
          request.result.createObjectStore(RECEIPT_STORE, { keyPath: 'id' });
          request.result.createObjectStore(IMAGE_STORE, { keyPath: 'id' });
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }
    return this.dbPromise;
  }

  //runs one database request and waits until it has finished
  private async run<T>(storeName: string, mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await this.openDb();
    return new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(storeName, mode);
      const request = action(transaction.objectStore(storeName));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  }
}