import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, Injector, OnDestroy, OnInit, PLATFORM_ID, ViewChild, runInInjectionContext, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalyticsResponse, AnalyticsService } from '../../services/analytics.service';
import { RealtimeService } from '../../services/realtime.service';
import { Subscription } from 'rxjs';
import { afterNextRender } from '@angular/core';
import Chart from 'chart.js/auto';
import { TranslateService } from '../../services/translate.service';

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-analytics.html',
  styleUrl: './admin-analytics.css',
})
export class AdminAnalytics implements OnInit, AfterViewInit, OnDestroy {
  data = signal<AnalyticsResponse | undefined>(undefined);
isLoading = signal(false);
errorMessage = signal('');
onlineVisitors = signal(0);
  private viewReady = false;
  private charts: any[] = [];
  private subs = new Subscription();
  private destroyed = false;

  @ViewChild('visitorsCanvas') visitorsCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('ordersCanvas') ordersCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('productsCanvas') productsCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('sourceCanvas') sourceCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('ordersSourceCanvas') ordersSourceCanvas?: ElementRef<HTMLCanvasElement>;

  constructor(
    private analyticsService: AnalyticsService,
    private realtime: RealtimeService,
    public translateService: TranslateService,
    private injector: Injector,
    @Inject(PLATFORM_ID) private platformId: object,
    
  ) {}

  ngOnInit(): void {
  this.load();

  this.subs.add(
    this.realtime.visitorsCount$.subscribe((count) => {
      this.onlineVisitors.set(count);
    })
  );
}

  ngAfterViewInit(): void {
  this.viewReady = true;

  if (this.data()) {
    this.renderCharts();
  }
}

  ngOnDestroy(): void {
    this.destroyed = true;
    this.subs.unsubscribe();
    this.destroyCharts();
  }

  refresh(): void {
    this.load();
  }

  formatDuration(seconds: number): string {
    if (!Number.isFinite(seconds) || seconds <= 0) return '-';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}${this.translateService.translate('analyticsUnitMinutesShort')} ${secs}${this.translateService.translate('analyticsUnitSecondsShort')}`;
  }

 private load(): void {
  
  this.isLoading.set(true);
  this.errorMessage.set('');

  this.analyticsService.getAnalytics().subscribe({
    next: (data) => {
      this.data.set(data);
      this.isLoading.set(false);

      runInInjectionContext(this.injector, () => {
        afterNextRender(() => {
          this.renderCharts();
        });
      });
    },
    error: () => {
      this.errorMessage.set(
       this.translateService.translate('analyticsErrorLoadFailed')
      );
      this.isLoading.set(false);
    },
  });
}

private renderCharts(): void {
  const data = this.data();
  if (!this.viewReady || !data) return;
  if (!isPlatformBrowser(this.platformId)) return;

  const chartCtor = (globalThis as any).Chart ?? Chart;
  if (!chartCtor) return;

  this.destroyCharts();

  const visitorsCtx     = this.visitorsCanvas?.nativeElement.getContext('2d');
  const ordersCtx       = this.ordersCanvas?.nativeElement.getContext('2d');
  const productsCtx     = this.productsCanvas?.nativeElement.getContext('2d');
  const sourceCtx       = this.sourceCanvas?.nativeElement.getContext('2d');
  const ordersSourceCtx = this.ordersSourceCanvas?.nativeElement.getContext('2d');
  if (!visitorsCtx || !ordersCtx || !productsCtx || !sourceCtx || !ordersSourceCtx) return;

  // ===== لوحة ألوان هادئة (Champagne / Bronze / Slate) بدل النيون =====
  const C = {
    gold:        '#d4a574',   // شامبانيا ذهبي هادئ
    goldLight:   '#e6c59c',
    bronze:      '#a17b43',   // برونز
    copper:      '#c97a5e',   // نحاسي
    text:        '#f5f5f0',
    muted:       '#8a9ba8',
    grid:        'rgba(255,255,255,0.05)',
    surface:     '#131a26',   // خلفية الكارت الداكنة
  };

  const FONT = "Inter, 'Segoe UI', Roboto, Arial, sans-serif";
  const arr = (x: any) => (Array.isArray(x) ? x : []);

  const fmt = (n: number) => {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
    if (n >= 1_000) return (n / 1_000).toFixed(1) + 'k';
    return String(n);
  };

  const grad = (chart: any, stops: [number, string][]) => {
    const { ctx, chartArea } = chart;
    if (!chartArea) return stops[0][1];
    const g = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    stops.forEach(([p, col]) => g.addColorStop(p, col));
    return g;
  };

  // ===== ألوان تصنيفية هادئة ومتناسقة (بدون نيون / قوس قزح صارخ) =====
  const palette = [
    '#d4a574', // Champagne Gold
    '#c97a5e', // Copper
    '#5b7fa6', // Slate Blue
    '#4f8a7c', // Muted Sage/Teal
    '#9a6b8f', // Muted Mauve
    '#7d756b', // Warm Gray
    '#4b5578', // Deep Indigo
  ];

  // ===== Center text =====
  const centerText = {
    id: 'centerText',
    afterDraw: (chart: any) => {
      const { ctx, chartArea, data: cd } = chart;
      if (!chartArea) return;
      const ds = cd.datasets[0];
      if (!ds?.data) return;
      const total = (ds.data as number[]).reduce((a, b) => a + b, 0);
      if (!total) return;
      const cx = (chartArea.left + chartArea.right) / 2;
      const cy = (chartArea.top + chartArea.bottom) / 2;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 22px ${FONT}`;
      ctx.fillStyle = C.text;
      ctx.fillText(fmt(total), cx, cy - 6);
      ctx.font = `600 9px ${FONT}`;
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillText(this.translateService.translate('analyticsTotal'), cx, cy + 14);
      ctx.restore();
    },
  };

  // ===== Tooltip =====
  const tooltip = {
    backgroundColor: 'rgba(19, 26, 38, 0.97)',
    titleColor: C.text,
    bodyColor: '#cbd5e1',
    titleFont: { family: FONT, size: 12, weight: 700 as const },
    bodyFont:  { family: FONT, size: 12, weight: 500 as const },
    borderColor: 'rgba(212,165,116,0.35)',
    borderWidth: 1,
    padding: 12,
    cornerRadius: 10,
    boxWidth: 8,
    boxHeight: 8,
    usePointStyle: true,
  };

  const scales = () => ({
    x: {
      ticks: { color: C.muted, font: { family: FONT, size: 11, weight: 600 as const }, maxRotation: 0, autoSkipPadding: 16 },
      grid: { display: false },
      border: { display: false },
    },
    y: {
      beginAtZero: true,
      ticks: { precision: 0, color: C.muted, font: { family: FONT, size: 11, weight: 600 as const }, padding: 10, callback: (v: any) => fmt(Number(v)) },
      grid: { color: C.grid },
      border: { display: false },
    },
  });

  // ===== Legend مختصر ونظيف (يمنع التداخل) =====
  const makeLegend = (maxLen = 10) => ({
    position: 'bottom' as const,
    labels: {
      color: C.text,
      font: { family: FONT, size: 10, weight: 600 as const },
      padding: 10,
      usePointStyle: true,
      pointStyle: 'circle' as const,
      boxWidth: 8,
      boxHeight: 8,
      generateLabels: (chart: any) => {
        const cd = chart.data;
        const ds = cd.datasets[0];
        const total = (ds.data as number[]).reduce((a, b) => a + b, 0);
        return cd.labels.map((label: string, i: number) => {
          const value = ds.data[i] as number;
          const pct = total > 0 ? Math.round((value / total) * 100) : 0;
          const short = (label || '').length > maxLen ? (label || '').slice(0, maxLen - 1) + '…' : label;
          return {
            text: `${short} ${pct}%`,
            fillStyle: Array.isArray(ds.backgroundColor) ? ds.backgroundColor[i % ds.backgroundColor.length] : ds.backgroundColor,
            strokeStyle: 'transparent',
            lineWidth: 0,
            pointStyle: 'circle',
            hidden: !chart.getDataVisibility(i),
            index: i,
          };
        });
      },
    },
  });

  const anim = { duration: 700, easing: 'easeOutQuart' as const };

  const visitorsPerDay = arr(data.visitorsPerDay);
  const ordersPerWeek  = arr(data.ordersPerWeek);
  const topProducts    = arr(data.topProducts);
  const sourceTraffic  = arr(data.sourceTraffic);
  const ordersBySource = arr(data.ordersBySource);

  // 1) Visitors per day — خط هادئ بتعبئة خفيفة
  this.createChart(chartCtor, visitorsCtx, {
    type: 'line',
    data: {
      labels: visitorsPerDay.map((d: any) => d.date),
      datasets: [{
        label: this.translateService.translate('analyticsSeriesVisitors'),
        data: visitorsPerDay.map((d: any) => d.count),
        borderColor: C.gold,
        backgroundColor: (ctx: any) =>
          grad(ctx.chart, [
            [0, 'rgba(212,165,116,0.22)'],
            [1, 'rgba(212,165,116,0)'],
          ]),
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: C.gold,
        pointHoverBorderColor: C.surface,
        pointHoverBorderWidth: 2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: anim,
      interaction: { mode: 'index', intersect: false },
      font: { family: FONT },
      layout: { padding: { top: 8, right: 8, left: 0, bottom: 0 } },
      plugins: { legend: { display: false }, tooltip },
      scales: scales(),
    },
  });

  // 2) Orders per week — أعمدة برونزية هادئة
  this.createChart(chartCtor, ordersCtx, {
    type: 'bar',
    data: {
      labels: ordersPerWeek.map((w: any) => w.label),
      datasets: [{
        label: this.translateService.translate('analyticsSeriesOrders'),
        data: ordersPerWeek.map((w: any) => w.count),
        backgroundColor: (ctx: any) =>
          grad(ctx.chart, [
            [0, C.goldLight],
            [1, C.bronze],
          ]),
        hoverBackgroundColor: C.gold,
        borderRadius: 8,
        borderSkipped: false,
        maxBarThickness: 42,
        categoryPercentage: 0.7,
        barPercentage: 0.85,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: anim,
      font: { family: FONT },
      layout: { padding: { top: 8, right: 8, left: 0, bottom: 0 } },
      plugins: { legend: { display: false }, tooltip },
      scales: scales(),
    },
  });

  // 3) Top products — Doughnut هادئ
  this.createChart(chartCtor, productsCtx, {
    type: 'doughnut',
    data: {
      labels: topProducts.map((p: any) => p.product),
      datasets: [{
        data: topProducts.map((p: any) => p.count),
        backgroundColor: palette,
        borderColor: C.surface,
        borderWidth: 3,
        hoverOffset: 6,
        hoverBorderColor: C.surface,
        spacing: 3,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: anim,
      cutout: '75%',
      font: { family: FONT },
      layout: { padding: 8 },
      plugins: {
        legend: makeLegend(11),
        tooltip: {
          ...tooltip,
          callbacks: {
            label: (ctx: any) => {
              const total = (ctx.dataset.data as number[]).reduce((a, b) => a + b, 0);
              const pct = total ? ((ctx.parsed / total) * 100).toFixed(1) : '0';
              return ` ${ctx.label}: ${fmt(ctx.parsed)} (${pct}%)`;
            },
          },
        },
      },
    },
    plugins: [centerText],
  });

  // 4) Traffic Sources — Doughnut هادئ
  this.createChart(chartCtor, sourceCtx, {
    type: 'doughnut',
    data: {
      labels: sourceTraffic.map((s: any) => s.source),
      datasets: [{
        data: sourceTraffic.map((s: any) => s.count),
        backgroundColor: palette,
        borderColor: C.surface,
        borderWidth: 3,
        hoverOffset: 6,
        hoverBorderColor: C.surface,
        spacing: 3,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: anim,
      cutout: '75%',
      font: { family: FONT },
      layout: { padding: 8 },
      plugins: {
        legend: makeLegend(11),
        tooltip: {
          ...tooltip,
          callbacks: {
            label: (ctx: any) => {
              const total = (ctx.dataset.data as number[]).reduce((a, b) => a + b, 0);
              const pct = total ? ((ctx.parsed / total) * 100).toFixed(1) : '0';
              return ` ${ctx.label}: ${fmt(ctx.parsed)} (${pct}%)`;
            },
          },
        },
      },
    },
    plugins: [centerText],
  });

  // 5) Orders by Source — أعمدة أفقية هادئة
  this.createChart(chartCtor, ordersSourceCtx, {
    type: 'bar',
    data: {
      labels: ordersBySource.map((s: any) => s.source),
      datasets: [{
        label: 'Orders',
        data: ordersBySource.map((s: any) => s.count),
        backgroundColor: palette,
        hoverBackgroundColor: palette,
        borderRadius: 8,
        borderSkipped: false,
        maxBarThickness: 26,
        categoryPercentage: 0.7,
        barPercentage: 0.85,
      }],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      animation: anim,
      font: { family: FONT },
      layout: { padding: { top: 8, right: 8, left: 0, bottom: 0 } },
      plugins: { legend: { display: false }, tooltip },
      scales: {
        x: {
          beginAtZero: true,
          ticks: { precision: 0, color: C.muted, font: { family: FONT, size: 11, weight: 600 as const }, padding: 8, callback: (v: any) => fmt(Number(v)) },
          grid: { color: C.grid },
          border: { display: false },
        },
        y: {
          ticks: { color: C.muted, font: { family: FONT, size: 11, weight: 600 as const }, padding: 8 },
          grid: { display: false },
          border: { display: false },
        },
      },
    },
  });
}




  private createChart(chartCtor: any, context: CanvasRenderingContext2D, config: any): void {
    try {
      this.charts.push(new chartCtor(context, config));
    } catch (error) {
      console.error('Failed to render analytics chart', error);
    }
  }

  private destroyCharts(): void {
    for (const c of this.charts) {
      try {
        c?.destroy?.();
      } catch {
        // ignore
      }
    }
    this.charts = [];
  }

 
}
