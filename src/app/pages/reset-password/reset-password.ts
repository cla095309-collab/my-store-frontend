import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Component, Inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import { API_BASE_URL } from '../../config/api-base-url';
import { TranslateService } from '../../services/translate.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css',
})
export class ResetPassword {
  token = '';
  newPassword = '';
  confirmPassword = '';

  isLoading = false;
  successMessage = '';
  errorMessage = '';

  private readonly endpoint: string;

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    public translateService: TranslateService,
    @Inject(API_BASE_URL) private apiUrl: string
  ) {
    this.endpoint =
      `${this.apiUrl.replace(/\/+$/, '')}/api/admin-settings/reset-password`;

    this.route.queryParamMap.subscribe((params) => {
      this.token = params.get('token')?.trim() || '';

      if (!this.token) {
        this.errorMessage = this.translateService.translate('resetPasswordInvalidToken');
      } else {
        this.errorMessage = '';
      }
    });
  }

  submit(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.token) {
      this.errorMessage = this.translateService.translate('resetPasswordInvalidToken');
      return;
    }

    if (this.newPassword.length < 12) {
      this.errorMessage = this.translateService.translate('resetPasswordMinLength');
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = this.translateService.translate('resetPasswordMismatch');
      return;
    }

    this.isLoading = true;

    const payload = {
      token: this.token,
      newPassword: this.newPassword,
    };

    this.http
      .post(this.endpoint, payload)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.successMessage = this.translateService.translate('resetPasswordSuccess');
          this.newPassword = '';
          this.confirmPassword = '';
        },
        error: (err) => {
          this.errorMessage =
            err.error?.message ||
            this.translateService.translate('resetPasswordExpiredError');
        },
      });
  }
}