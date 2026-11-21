import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Inject, OnDestroy, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalyticsResponse, AnalyticsService } from '../../services/analytics.service';
import { RealtimeService } from '../../services/realtime.service';
import { Subscription } from 'rxjs';

declare const Chart: any;

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-analytics.html',
  styleUrl: './admin-analytics.css',
})
export class AdminAnalytics implements OnInit, AfterViewInit, OnDestroy {
  data?: AnalyticsResponse;
  isLoading = false;
  errorMessage = '';
  onlineVisitors = 0;

  private viewReady = false;
  private charts: any[] = [];
  private subs = new Subscription();
  private destroyed = false;

  @ViewChild('visitorsCanvas') visitorsCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('ordersCanvas') ordersCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('productsCanvas') productsCanvas?: ElementRef<HTMLCanvasElement>;

  constructor(
    private analyticsService: AnalyticsService,
    private realtime: RealtimeService,
    @Inject(PLATFORM_ID) private platformId: object,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.load();
    this.subs.add(
      this.realtime.visitorsCount$.subscribe((count) => {
        
        this.onlineVisitors = count;
        this.render();
      })
    );
    this.isLoading = true;
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.render();
    this.renderCharts();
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
    return `${mins}m ${secs}s`;
  }

  private load(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.analyticsService.getAnalytics().subscribe({
      next: (data) => {
        this.data = data;
        this.isLoading = false;
        this.render();
        this.renderCharts();
      },
      error: () => {
        this.errorMessage =
          'Failed to load analytics. Check that the backend is running on http://localhost:3000.';
        this.isLoading = false;
        this.render();
      },
    });
  }

  private renderCharts(): void {
    if (!this.viewReady || !this.data) return;
    if (!isPlatformBrowser(this.platformId)) return;

    const chartCtor = (globalThis as any).Chart ?? Chart;
    if (!chartCtor) {
      this.errorMessage = 'Chart.js is not loaded. Check that it is included in index.html.';
      return;
    }

    this.destroyCharts();

    const visitorsCtx = this.visitorsCanvas?.nativeElement.getContext('2d');
    const ordersCtx = this.ordersCanvas?.nativeElement.getContext('2d');
    const productsCtx = this.productsCanvas?.nativeElement.getContext('2d');
    if (!visitorsCtx || !ordersCtx || !productsCtx) return;

    const axisColor = '#e8f0f2';
    const gridColor = 'rgba(255, 255, 255, 0.08)';
    const tooltipOptions = {
      backgroundColor: 'rgba(7, 18, 30, 0.96)',
      titleColor: axisColor,
      bodyColor: axisColor,
      borderColor: 'rgba(255, 255, 255, 0.14)',
      borderWidth: 1,
    };

    const visitorLabels = this.data.visitorsPerDay.map((d) => d.date);
    const visitorCounts = this.data.visitorsPerDay.map((d) => d.count);

    this.charts.push(
      new chartCtor(visitorsCtx, {
        type: 'line',
        data: {
          labels: visitorLabels,
          datasets: [
            {
              label: 'Visitors',
              data: visitorCounts,
              borderColor: '#00d2ff',
              backgroundColor: 'rgba(0, 210, 255, 0.12)',
              tension: 0.35,
              fill: true,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: tooltipOptions,
          },
          scales: {
            x: {
              ticks: { color: axisColor },
              grid: { color: gridColor },
            },
            y: {
              beginAtZero: true,
              ticks: { precision: 0, color: axisColor },
              grid: { color: gridColor },
            },
          },
        },
      })
    );

    const orderLabels = this.data.ordersPerWeek.map((w) => w.label);
    const orderCounts = this.data.ordersPerWeek.map((w) => w.count);

    this.charts.push(
      new chartCtor(ordersCtx, {
        type: 'bar',
        data: {
          labels: orderLabels,
          datasets: [
            {
              label: 'Orders',
              data: orderCounts,
              backgroundColor: 'rgba(58, 123, 213, 0.45)',
              borderColor: '#7fb8ff',
              borderWidth: 1,
              borderRadius: 8,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: tooltipOptions,
          },
          scales: {
            x: {
              ticks: { color: axisColor },
              grid: { color: gridColor },
            },
            y: {
              beginAtZero: true,
              ticks: { precision: 0, color: axisColor },
              grid: { color: gridColor },
            },
          },
        },
      })
    );

    const productLabels = this.data.topProducts.map((p) => p.product);
    const productCounts = this.data.topProducts.map((p) => p.count);

    this.charts.push(
      new chartCtor(productsCtx, {
        type: 'doughnut',
        data: {
          labels: productLabels,
          datasets: [
            {
              label: 'Top Products',
              data: productCounts,
              backgroundColor: [
                'rgba(0, 210, 255, 0.35)',
                'rgba(58, 123, 213, 0.35)',
                'rgba(56, 239, 125, 0.25)',
                'rgba(255, 217, 61, 0.35)',
                'rgba(241, 39, 17, 0.28)',
                'rgba(236, 72, 153, 0.28)',
                'rgba(168, 85, 247, 0.28)',
              ],
              borderColor: 'rgba(255,255,255,0.12)',
              borderWidth: 1,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '62%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: '#e8f0f2' },
            },
            tooltip: tooltipOptions,
          },
        },
      })
    );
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

  private render(): void {
    if (!this.destroyed) {
      this.cdr.markForCheck();
    }
  }
}
