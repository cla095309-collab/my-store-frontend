import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api-base-url';

export interface AnalyticsResponse {
  totals: {
    totalVisitors: number;
    visitorsToday: number;
    ordersToday: number;
    averageTimeOnSiteSeconds: number;
  };
  visitorsPerDay: { date: string; count: number }[];
  ordersPerWeek: { label: string; count: number }[];
  topProducts: { product: string; count: number }[];
  sourceTraffic: { source: string; count: number }[];
  ordersBySource: { source: string; count: number }[];
  referrerTraffic: { referrer: string; count: number }[];
}

@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private readonly apiBase: string;

  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) apiBaseUrl: string
  ) {
    this.apiBase = `${apiBaseUrl.replace(/\/$/, '')}/api`;
  }

  startVisit(payload: {
  country?: string;
  device?: string;
  source?: string;
  referrer?: string;
}): Observable<{ visitId: string }> {
  return this.http.post<{ visitId: string }>(
    `${this.apiBase}/visit/start`,
    payload
  );
}

  endVisit(visitId: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiBase}/visit/end`, { visitId });
  }

  getAnalytics(): Observable<AnalyticsResponse> {
    return this.http.get<AnalyticsResponse>(`${this.apiBase}/analytics`);
  }
}
