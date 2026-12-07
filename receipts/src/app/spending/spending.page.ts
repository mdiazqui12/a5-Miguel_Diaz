import { Component, ElementRef, OnDestroy, computed, effect, inject, signal, viewChild } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonSegment, IonSegmentButton, IonLabel
} from '@ionic/angular';
import { Chart, registerables } from 'chart.js';
import { ReceiptService } from '../services/receipt.service';
import { CATEGORY_COLORS, formatMoney, todayString } from '../models/receipt';

//Chart.js needs to know which kinds of charts we use
Chart.register(...registerables);

//colors for the "by store" pie chart (stores do not have fixed colors like categories do)
const STORE_COLORS = [
  '#1E8E5A', '#2F80C1', '#E2703A', '#7B5EA7', '#C9A227',
  '#D6455D', '#4F7C82', '#8A6D3B', '#5B8C2A', '#7C8089'
];

@Component({
  selector: 'app-spending',
  templateUrl: 'spending.page.html',
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonSegment, IonSegmentButton, IonLabel],
})
export class SpendingPage implements OnDestroy {
  private receiptService = inject(ReceiptService);

  readonly formatMoney = formatMoney;

  //which pie chart is showing: spending by category, or by store
  readonly view = signal<string>('category');

  //the canvas the chart is drawn on
  private canvas = viewChild<ElementRef<HTMLCanvasElement>>('chartCanvas');
  private chart: Chart | undefined;

  //the slices for the chart that is showing
  private readonly slices = computed(() =>
    this.view() === 'category' ? this.receiptService.spendingByCategory() : this.receiptService.spendingByStore()
  );

  readonly grandTotal = computed(() => this.receiptService.receipts().reduce((sum, receipt) => sum + receipt.total, 0));

  //how much was spent in the current month
  readonly monthTotal = computed(() => {
    const thisMonth = todayString().slice(0, 7);
    return this.receiptService.receipts()
      .filter((receipt) => receipt.date.startsWith(thisMonth))
      .reduce((sum, receipt) => sum + receipt.total, 0);
  });

  //one row for each slice: the name, the amount, the share of the total, and its color
  readonly rows = computed(() => {
    const total = this.grandTotal();
    return this.slices().map((slice, index) => ({
      label: slice.label,
      total: slice.total,
      percent: total > 0 ? (slice.total / total) * 100 : 0,
      color: this.view() === 'category'
        ? (CATEGORY_COLORS[slice.label] ?? CATEGORY_COLORS['Other'])
        : STORE_COLORS[index % STORE_COLORS.length]
    }));
  });

  //a sentence a screen reader can read instead of the picture of the chart
  readonly chartSummary = computed(() => {
    const rows = this.rows();
    if (rows.length === 0) {
      return 'No spending to show yet.';
    }
    return 'Pie chart of spending by ' + this.view() + '. ' + rows[0].label + ' is the biggest at ' + rows[0].percent.toFixed(0) + ' percent.';
  });

  constructor() {
    //draw the chart, and redraw it whenever the receipts or the selected view change
    effect(() => {
      const canvas = this.canvas();
      const rows = this.rows();
      if (!canvas) {
        this.chart?.destroy();
        this.chart = undefined;
        return;
      }
      this.drawChart(canvas.nativeElement, rows);
    });
  }

  ngOnDestroy() {
    this.chart?.destroy();
  }

  private drawChart(canvas: HTMLCanvasElement, rows: { label: string; total: number; color: string }[]) {
    const labels = rows.map((row) => row.label);
    const data = rows.map((row) => Math.round(row.total * 100) / 100);
    const colors = rows.map((row) => row.color);

    //if the chart already exists on this canvas, just give it the new data
    if (this.chart && this.chart.canvas === canvas) {
      this.chart.data.labels = labels;
      this.chart.data.datasets[0].data = data;
      this.chart.data.datasets[0].backgroundColor = colors;
      this.chart.update();
      return;
    }

    this.chart?.destroy();
    const style = getComputedStyle(document.documentElement);
    const ink = style.getPropertyValue('--ink').trim() || '#1f2430';
    const paper = style.getPropertyValue('--paper-card').trim() || '#ffffff';

    this.chart = new Chart(canvas, {
      type: 'pie',
      data: {
        labels: labels,
        datasets: [{ data: data, backgroundColor: colors, borderColor: paper, borderWidth: 2 }]
      },
      options: {
        plugins: {
          legend: { position: 'bottom', labels: { color: ink, font: { family: 'Space Mono' } } },
          tooltip: {
            callbacks: {
              label: (context) => context.label + ': ' + formatMoney(context.parsed)
            }
          }
        }
      }
    });
  }
}
