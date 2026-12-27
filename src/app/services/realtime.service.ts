import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, OnDestroy, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { Order } from '../models/order';
import { API_BASE_URL } from '../config/api-base-url';

declare const io: any;

type RealtimeState = 'disconnected' | 'connecting' | 'connected';

@Injectable({
  providedIn: 'root',
})
export class RealtimeService implements OnDestroy {
  private socket: any | null = null;
  private currentRole: 'visitor' | 'admin' = 'visitor';
  private currentToken: string | null = null;

  private readonly stateSubject = new BehaviorSubject<RealtimeState>('disconnected');
  readonly state$: Observable<RealtimeState> = this.stateSubject.asObservable();

  private readonly visitorsCountSubject = new BehaviorSubject<number>(0);
  readonly visitorsCount$: Observable<number> = this.visitorsCountSubject.asObservable();

  private readonly newOrderSubject = new Subject<Order>();
  readonly newOrder$: Observable<Order> = this.newOrderSubject.asObservable();

  private readonly backendUrl: string;

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    @Inject(API_BASE_URL) apiBaseUrl: string
  ) {
    this.backendUrl = apiBaseUrl.replace(/\/$/, '');
    if (isPlatformBrowser(this.platformId)) {
      // AuthService will establish the admin socket when an admin session
      // exists. Do not briefly connect that same tab as a visitor first.
      const adminToken = localStorage.getItem('admin_jwt');
      if (!adminToken) {
        this.connectAsVisitor();
      }
    }
  }

  connectAsVisitor(): void {
    this.connect('visitor', null);
  }

  connectAsAdmin(token: string): void {
    this.connect('admin', token);
  }

  disconnect(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      this.socket?.disconnect?.();
    } catch {
      // ignore
    }
    this.socket = null;
    this.stateSubject.next('disconnected');
  }

  ngOnDestroy(): void {
    this.disconnect();
  }

  private connect(role: 'visitor' | 'admin', token: string | null): void {
    if (!isPlatformBrowser(this.platformId)) return;

    if (this.currentRole === role && this.currentToken === token && this.socket) {
      return;
    }

    this.currentRole = role;
    this.currentToken = token;

    this.disconnect();

    if (typeof io !== 'function') {
      // socket.io client script not loaded
      return;
    }

    this.stateSubject.next('connecting');

    const auth = token ? { token } : undefined;
    const socket = io(this.backendUrl, {
      auth,
      transports: ['websocket', 'polling'],
    });

    this.socket = socket;

    socket.on('connect', () => {
      this.stateSubject.next('connected');
    });

    socket.on('disconnect', () => {
      this.stateSubject.next('disconnected');
    });

    socket.on('visitors:count', (payload: any) => {
      
      const count = Number(payload?.count);
      this.visitorsCountSubject.next(Number.isFinite(count) ? count : 0);
    });

    socket.on('orders:new', (payload: any) => {
      const order = payload?.order as Order | undefined;
      if (order && typeof (order as any)._id === 'string') {
        this.newOrderSubject.next(order);
      }
    });
  }
}
