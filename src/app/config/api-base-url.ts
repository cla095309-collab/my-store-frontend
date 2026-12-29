import { InjectionToken } from '@angular/core';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => {
    const fromWindow = (globalThis as any).__API_BASE_URL__;
    if (typeof fromWindow === 'string' && fromWindow.trim() !== '') return fromWindow.trim();
    return 'https://my-store-backend-rkls.onrender.com/';
  },
});

