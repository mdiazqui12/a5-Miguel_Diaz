//one saved receipt (the picture is saved separately, so this stays small)
export interface Receipt {
  id: string;
  store: string;      //the store name as the person typed it, like "Target"
  storeKey: string;   //a cleaned up version used to group receipts, like "target"
  date: string;       //the purchase date, like "2026-11-29"
  total: number;      //the total in dollars
  category: string;   //one of the CATEGORIES below
  notes: string;
  important: boolean; //pinned, so it shows up first
  returnBy: string;   //the last day to return the items, like "2026-12-29" (empty if there is none)
  hasImage: boolean;  //true if a picture of the receipt is saved
  createdAt: string;  //when the receipt was saved
}

//all of the receipts from one store (a "folder")
export interface StoreGroup {
  key: string;
  name: string;
  receipts: Receipt[];
  total: number;
}

//one slice of a pie chart
export interface SpendingSlice {
  label: string;
  total: number;
}

export const CATEGORIES: string[] = [
  'Groceries',
  'Food and Dining',
  'Shopping',
  'Games and Fun',
  'Gas and Transit',
  'Health',
  'Home',
  'Other'
];

//one color for each category, used in the charts and on the receipt cards
export const CATEGORY_COLORS: Record<string, string> = {
  'Groceries': '#1E8E5A',
  'Food and Dining': '#E2703A',
  'Shopping': '#7B5EA7',
  'Games and Fun': '#2F80C1',
  'Gas and Transit': '#C9A227',
  'Health': '#D6455D',
  'Home': '#4F7C82',
  'Other': '#7C8089'
};

//makes a unique id for a new receipt
export function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  //older or non secure browsers do not have randomUUID, so build one from the time and a random number
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

//cleans up a store name so receipts from the same store land together:
//"TARGET #1234", "Target", and "target store" all become "target"
export function normalizeStore(name: string): string {
  return name
    .toLowerCase()
    .replace(/['’`]/g, '')                 //trader joe's becomes trader joes
    .replace(/#\s*\d+/g, ' ')              //store numbers like #1234
    .replace(/\b(store|inc|llc|corp|ltd)\b\.?/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')           //punctuation
    .replace(/\s+\d{3,}\s*$/, ' ')         //a store number at the end, like "target 1234"
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------- Dates and money ----------

//turns a Date into text like "2026-11-29" in the person's own time zone
export function toDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return date.getFullYear() + '-' + month + '-' + day;
}

export function todayString(): string {
  return toDateString(new Date());
}

//adds days to a date like "2026-11-29" and returns text in the same form
export function addDays(dateString: string, days: number): string {
  const [year, month, day] = dateString.split('-').map(Number);
  return toDateString(new Date(year, month - 1, day + days));
}

//shows a date like "2026-11-29" as "Sun, Nov 29, 2026"
export function formatDate(dateString: string): string {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
  });
}

//shows 12.5 as "$12.50"
export function formatMoney(amount: number): string {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}