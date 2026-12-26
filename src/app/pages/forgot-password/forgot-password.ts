import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslateService } from '../../services/translate.service';
import { API_BASE_URL } from '../../config/api-base-url';
import { timeout, finalize } from 'rxjs';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css',
})
export class ForgotPassword {
  email = '';
  isLoading = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private http: HttpClient,
    public translateService: TranslateService,
    @Inject(API_BASE_URL) private apiUrl: string
  ) {}

  submit(): void {
    if (!this.email.trim()) {
      this.errorMessage = this.translateService.translate('forgotPasswordEmailRequired');
      return;
    }

    this.isLoading = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.http
      .post(`${this.apiUrl}api/admin-settings/forgot-password`, {
        email: this.email.trim(),
      })
      .pipe(
        timeout(15000),
        finalize(() => {
          this.isLoading = false;
        })
      )
      .subscribe({
        next: () => {
          this.successMessage = this.translateService.translate('forgotPasswordSuccessMessage');
        },
        error: (err) => {
          this.errorMessage =
            err.name === 'TimeoutError'
              ? this.translateService.translate('forgotPasswordTimeoutError')
              : this.translateService.translate('forgotPasswordGenericError');
        },
      });
  }
}