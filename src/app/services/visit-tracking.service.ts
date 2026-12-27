
import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { AnalyticsService } from './analytics.service';
import { API_BASE_URL } from '../config/api-base-url';

@Injectable({
  providedIn: 'root',
})
export class VisitTrackingService {
  private readonly visitIdKey = 'visit_id';
  private readonly lastActivityKey = 'visit_last_activity';
private readonly sessionTimeout = 30 * 60 * 1000;
  private started = false;
  private ended = false;
  private startRequestInFlight = false;
  private startRequestVersion = 0;
  private readonly apiBaseUrl: string;
  private listenersAttached = false;

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    private analyticsService: AnalyticsService,
    private router: Router,
    @Inject(API_BASE_URL) apiBaseUrl: string
  ) {
    this.apiBaseUrl = apiBaseUrl.replace(/\/$/, '');

    if (isPlatformBrowser(this.platformId)) {
      this.router.events
        .pipe(filter(event => event instanceof NavigationEnd))
        .subscribe(event => {
          const url = (event as NavigationEnd).urlAfterRedirects;
          const path = url.split('?')[0].split('#')[0];

          // Keep all public/anonymous pages in the same visit session.
          // Only the authenticated admin area ends visitor tracking.
          if (path.startsWith('/admin') && path !== '/admin/login') {
            this.endVisit();
          } else {
            this.start();
          }
        });
    }
  }

  start(): void {
  if (!isPlatformBrowser(this.platformId)) return;
  if (this.started || this.startRequestInFlight) return;

  this.started = true;
  this.ended = false;

  const existing = sessionStorage.getItem(this.visitIdKey);
  const lastActivity = Number(
    sessionStorage.getItem(this.lastActivityKey) || 0
  );

  // Reuse the current visit if the session is still active
  if (
    existing &&
    lastActivity &&
    Date.now() - lastActivity < this.sessionTimeout
  ) {
    sessionStorage.setItem(
      this.lastActivityKey,
      Date.now().toString()
    );

    this.attachEndListeners();
    return;
  }

  // End the old visit if the session expired
  if (existing) {
    this.endVisit();
    this.started = true;
    this.ended = false;
  }

  const source = this.getTrafficSource();
  localStorage.setItem('traffic_source', source);

  const payload = {
    country: this.getCountry(),
    device: this.getDevice(),
    source,
    referrer: this.getReferrer(),
  };

  const requestVersion = ++this.startRequestVersion;
  this.startRequestInFlight = true;

  this.analyticsService.startVisit(payload).subscribe({
    next: ({ visitId }) => {
      this.startRequestInFlight = false;

      // A navigation may have ended this request while it was in flight.
      // Close the late-created visit immediately instead of storing it as a
      // second session in the browser.
      if (
        requestVersion !== this.startRequestVersion ||
        this.ended ||
        !this.started
      ) {
        this.analyticsService.endVisit(visitId).subscribe({ error: () => {} });
        return;
      }

      sessionStorage.setItem(this.visitIdKey, visitId);
      sessionStorage.setItem(
        this.lastActivityKey,
        Date.now().toString()
      );

      this.started = true;
      this.ended = false;

      this.attachEndListeners();
    },
    error: () => {
      if (requestVersion === this.startRequestVersion) {
        this.startRequestInFlight = false;
        this.started = false;
      }
    },
  });
}
  private attachEndListeners(): void {
  if (this.listenersAttached) return;

  this.listenersAttached = true;

  // Update activity time when the user interacts
  const updateActivity = () => {
    if (sessionStorage.getItem(this.visitIdKey)) {
      sessionStorage.setItem(
        this.lastActivityKey,
        Date.now().toString()
      );
    }
  };

  window.addEventListener('click', updateActivity);
  window.addEventListener('keydown', updateActivity);
  window.addEventListener('scroll', updateActivity);
  window.addEventListener('touchstart', updateActivity);

  // Do not end the visit when switching tabs or navigating
  window.addEventListener('pagehide', () => {
    updateActivity();
  });
}
  private endVisit(): void {
  if (!isPlatformBrowser(this.platformId)) return;

  // Invalidate any pending start request before clearing the current session.
  // This prevents a late response from recreating a visit after navigation.
  this.startRequestVersion++;
  this.startRequestInFlight = false;

  const visitId = sessionStorage.getItem(this.visitIdKey);

  this.ended = true;
  this.started = false;
  sessionStorage.removeItem(this.visitIdKey);
  sessionStorage.removeItem(this.lastActivityKey);

  if (!visitId) {
    return;
  }

  fetch(`${this.apiBaseUrl}/api/visit/end`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ visitId }),
    keepalive: true,
  }).catch(() => {
    this.analyticsService.endVisit(visitId).subscribe({
      error: () => {},
    });
  });
}
  private getDevice(): string {
    const ua = navigator.userAgent.toLowerCase();

    if (ua.includes('ipad') || ua.includes('tablet')) return 'tablet';

    if (
      ua.includes('mobi') ||
      ua.includes('mobile') ||
      ua.includes('android') ||
      ua.includes('iphone')
    ) {
      return 'mobile';
    }

    return 'desktop';
  }

  private getCountry(): string {
    const lang = navigator.language || '';
    const parts = lang.split('-');

    if (parts.length >= 2 && parts[1]) {
      return parts[1].toUpperCase();
    }

    return 'Unknown';
  }


private getTrafficSource(): string {
  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get('utm_source')?.toLowerCase();

  // 1. UTM has the highest priority
  const source = utmSource || document.referrer;
  const value = source.toLowerCase();

  if (value.includes('facebook') || value.includes('fb')) return 'Facebook';
  if (value.includes('tiktok')) return 'TikTok';
  if (value.includes('instagram')) return 'Instagram';
  if (value.includes('google')) return 'Google';
  if (value.includes('youtube')) return 'YouTube';

  // 2. If no external source was detected, keep the previous source
  const savedSource = localStorage.getItem('traffic_source');

  if (savedSource) {
    return savedSource;
  }

  // 3. If it's a first visit without a known source
  if (!source) return 'Direct';

  return 'Other';
}


private getReferrer(): string {
  const referrer = document.referrer;

  if (!referrer) return 'Direct';

  try {
    const url = new URL(referrer);

    // Ignore navigation inside the same store
    if (url.origin === window.location.origin) {
      return 'Direct';
    }

    return url.hostname.toLowerCase();
  } catch {
    return 'Direct';
  }
}



  
}


