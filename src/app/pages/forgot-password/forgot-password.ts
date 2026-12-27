import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, Inject } from '@angular/core';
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
    private cdr: ChangeDetectorRef,
    public translateService: TranslateService,
    @Inject(API_BASE_URL) private apiUrl: string
  ) {}

  submit(): void {
    const email = this.email.trim().toLowerCase();

    if (!email) {
      this.errorMessage = this.translateService.translate('forgotPasswordEmailRequired');
      this.successMessage = '';
      this.cdr.detectChanges();
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.errorMessage = this.translateService.translate('forgotPasswordInvalidEmail');
      this.successMessage = '';
      this.cdr.detectChanges();
      return;
    }

    if (this.isLoading) {
      return;
    }

    this.isLoading = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.http
      .post(`${this.apiUrl.replace(/\/+$/, '')}/api/admin-settings/forgot-password`, {
        email,
      })
      .pipe(
        timeout(15000),
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.successMessage = this.translateService.translate('forgotPasswordSuccessMessage');
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.errorMessage =
            err.status === 404
              ? this.translateService.translate('forgotPasswordEmailNotFound')
              : err.name === 'TimeoutError'
              ? this.translateService.translate('forgotPasswordTimeoutError')
              : this.translateService.translate('forgotPasswordGenericError');
          this.cdr.detectChanges();
        },
      });
  }
}
