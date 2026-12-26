
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api-base-url';
import { Inject } from '@angular/core';

export interface AdminAccountResponse {
  success: boolean;
  data: {
    email: string;
    pendingEmail?: string | null;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AdminAccountService {

  private apiUrl: string;

  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) apiBaseUrl: string
  ) {
    this.apiUrl = `${apiBaseUrl.replace(/\/$/, '')}/api/admin-settings`;
  }

  getAccount(): Observable<AdminAccountResponse> {
    return this.http.get<AdminAccountResponse>(this.apiUrl);
  }

  updateEmail(email: string, currentPassword: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/email`, {
      email,
      currentPassword
    });
  }

  updatePassword(
    currentPassword: string,
    newPassword: string
  ): Observable<any> {
    return this.http.put(`${this.apiUrl}/password`, {
      currentPassword,
      newPassword
    });
  }
}
