import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { AnalyticsService } from './analytics.service';
import { API_BASE_URL } from '../config/api-base-url';

@Injectable({
  providedIn: 'root',
})
export class VisitTrackingService {
  private readonly visitIdKey = 'visit_id';
  private started = false;
  private ended = false;
  private readonly apiBaseUrl: string;

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    private analyticsService: AnalyticsService,
    @Inject(API_BASE_URL) apiBaseUrl: string
  ) {
    this.apiBaseUrl = apiBaseUrl.replace(/\/$/, '');
    if (isPlatformBrowser(this.platformId)) {
      this.start();
    }
  }

  start(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.started) return;

    this.started = true;

    const existing = sessionStorage.getItem(this.visitIdKey);
    if (existing) {
      this.attachEndListeners();
      return;
    }

    const payload = {
      country: this.getCountry(),
      device: this.getDevice(),
    };

    this.analyticsService.startVisit(payload).subscribe({
      next: ({ visitId }) => {
        sessionStorage.setItem(this.visitIdKey, visitId);
        this.attachEndListeners();
      },
      error: () => {
        // Ignore tracking errors
      },
    });
  }

  private attachEndListeners(): void {
    const end = () => this.endVisit();

    // More reliable than beforeunload/unload in modern browsers.
    window.addEventListener('pagehide', end);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') end();
    });
  }

  private endVisit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.ended) return;

    const visitId = sessionStorage.getItem(this.visitIdKey);
    if (!visitId) return;

    this.ended = true;

    // Use fetch keepalive for best effort delivery during page close/navigation.
    try {
      fetch(`${this.apiBaseUrl}/api/visit/end`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ visitId }),
        keepalive: true,
      });
    } catch {
      // Fallback to HttpClient (may be cancelled on unload)
      this.analyticsService.endVisit(visitId).subscribe({ error: () => {} });
    }
  }

  private getDevice(): string {
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes('ipad') || ua.includes('tablet')) return 'tablet';
    if (ua.includes('mobi') || ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) {
      return 'mobile';
    }
    return 'desktop';
  }

  private getCountry(): string {
    // Best-effort only (no external geo lookup): returns region code from locale when available.
    const lang = navigator.language || '';
    const parts = lang.split('-');
    if (parts.length >= 2 && parts[1]) return parts[1].toUpperCase();
    return 'Unknown';
  }
}
