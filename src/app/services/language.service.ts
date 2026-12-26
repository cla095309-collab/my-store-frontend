
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { API_BASE_URL } from '../config/api-base-url';

export type Language = 'ar' | 'fr' | 'en';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {

  private readonly storageKey = 'store_language';

  language = signal<Language>('en');

  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) apiBaseUrl: string,
    @Inject(PLATFORM_ID) private platformId: object
  ) {
    if (typeof localStorage !== 'undefined') {
      const savedLanguage = localStorage.getItem(this.storageKey);

      if (savedLanguage === 'ar' || savedLanguage === 'fr' || savedLanguage === 'en') {
        this.language.set(savedLanguage);
      }
    }

    this.updateDirection(this.language());

    // The store setting is authoritative. localStorage is only used as the
    // initial value while the public settings request is being loaded.
    if (isPlatformBrowser(this.platformId)) {
      const apiUrl = `${apiBaseUrl.replace(/\/$/, '')}/api/settings`;
      this.http.get<{ data?: { language?: string } }>(apiUrl).subscribe({
        next: (response) => {
          const language = response.data?.language;
          if (this.isLanguage(language) && language !== this.language()) {
            this.applyLanguage(language);
          }
        },
        error: (error) => console.error('Failed to load store language:', error),
      });
    }
  }

  setLanguage(lang: Language): void {
    this.applyLanguage(lang);
  }

  private applyLanguage(lang: Language): void {
    this.language.set(lang);

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.storageKey, lang);
    }

    this.updateDirection(lang);
  }

  private isLanguage(value: unknown): value is Language {
    return value === 'ar' || value === 'fr' || value === 'en';
  }

  private updateDirection(lang: Language): void {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    }
  }
}
