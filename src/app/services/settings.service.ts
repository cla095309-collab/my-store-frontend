
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';
import type { Language } from './language.service';


export interface ShippingPrice {
  home: number;
  desk: number;
}

export interface StoreSettings {
  _id?: string;
  storeName: string;
  phone: string;
  address: string;
  currency: string;
  language: string;
  logoUrl: string;
  shippingPrices: Record<string, ShippingPrice>;

}

@Injectable({
  providedIn: 'root'
})
export class SettingsService {

  private apiUrl = 'https://my-store-backend-vfoj.onrender.com/api/settings';

  constructor(private http: HttpClient) {}

  getSettings(): Observable<{ success: boolean; data: StoreSettings }> {
    return this.http.get<{ success: boolean; data: StoreSettings }>(
      this.apiUrl
    );
  }

  updateSettings(data: StoreSettings): Observable<{
    success: boolean;
    message: string;
    data: StoreSettings;
  }> {
    return this.http.put<{
      success: boolean;
      message: string;
      data: StoreSettings;
    }>(this.apiUrl, data);
  }

  updateLanguage(language: Language): Observable<{
    success: boolean;
    message: string;
    data: StoreSettings;
  }> {
    return this.getSettings().pipe(
      switchMap((response) => this.updateSettings({
        ...response.data,
        language,
      }))
    );
  }
}
