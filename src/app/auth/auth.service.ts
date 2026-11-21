import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { map, Observable, tap } from 'rxjs';
import { RealtimeService } from '../services/realtime.service';
import { API_BASE_URL } from '../config/api-base-url';

export type AuthState = {
  token: string | null;
  expiresAtMs: number | null;
};

type LoginResponse = {
  token: string;
  expiresInSeconds: number;
};

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly storageKey = 'admin_jwt';
  private readonly apiBase: string;

  private state: AuthState = { token: null, expiresAtMs: null };

  constructor(
    private http: HttpClient,
    private router: Router,
    private realtime: RealtimeService,
    @Inject(API_BASE_URL) apiBaseUrl: string,
    @Inject(PLATFORM_ID) private platformId: object
  ) {
    this.apiBase = `${apiBaseUrl.replace(/\/$/, '')}/api`;
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem(this.storageKey);
      if (token && this.isTokenValid(token)) {
        this.setToken(token);
      } else {
        this.clearToken();
      }
    }
  }

  get token(): string | null {
    return this.state.token;
  }

  isLoggedIn(): boolean {
    return !!this.state.token && this.isTokenValid(this.state.token);
  }

  login(email: string, password: string): Observable<void> {
    return this.http
      .post<LoginResponse>(`${this.apiBase}/auth/login`, { email, password })
      .pipe(
        tap((res) => {
          if (!res?.token) throw new Error('Invalid login response');
          this.setToken(res.token);
        }),
        map(() => void 0)
      );
  }

  logout(redirectToLogin = true): void {
    this.clearToken();
    if (redirectToLogin) {
      this.router.navigate(['/admin/login']);
    }
  }

  private setToken(token: string): void {
    const expMs = decodeJwtExpMs(token);
    this.state = { token, expiresAtMs: expMs };

    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.storageKey, token);
    }

    this.realtime.connectAsAdmin(token);
  }

  private clearToken(): void {
    this.state = { token: null, expiresAtMs: null };
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.storageKey);
    }
    this.realtime.connectAsVisitor();
  }

  private isTokenValid(token: string): boolean {
    const expMs = decodeJwtExpMs(token);
    if (!expMs) return false;
    return Date.now() < expMs - 10_000; // small clock skew
  }
}

function decodeJwtExpMs(token: string): number | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const payloadJson = base64UrlDecodeToString(parts[1]);
    const payload = JSON.parse(payloadJson) as any;
    const expSeconds = Number(payload?.exp);
    if (!Number.isFinite(expSeconds) || expSeconds <= 0) return null;
    return expSeconds * 1000;
  } catch {
    return null;
  }
}

function base64UrlDecodeToString(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(padLen);
  if (typeof atob === 'function') {
    const bytes = atob(padded);
    // atob returns latin-1; convert to UTF-8
    const buf = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) buf[i] = bytes.charCodeAt(i);
    return new TextDecoder().decode(buf);
  }

  // SSR (Node.js): Buffer is available.
  const b = (globalThis as any).Buffer;
  if (typeof b?.from === 'function') {
    return b.from(padded, 'base64').toString('utf8');
  }

  throw new Error('No base64 decoder available');
}
