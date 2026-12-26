import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Component, afterNextRender, Inject, ChangeDetectorRef } from '@angular/core';
import { API_BASE_URL } from '../../config/api-base-url';
import { TranslateService } from '../../services/translate.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.css',
})
export class VerifyEmail {
  isLoading = true;
  successMessage = '';
  errorMessage = '';

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
    public translateService: TranslateService,
    @Inject(API_BASE_URL) private apiUrl: string
  ) {
    afterNextRender(() => {
      this.verifyEmail();
    });
  }

  private verifyEmail(): void {
    const token = this.route.snapshot.queryParamMap.get('token');

    if (!token) {
      this.isLoading = false;
      this.errorMessage = this.translateService.translate('verifyEmailMissingToken');
      this.cdr.markForCheck();
      return;
    }

    this.http
      .get(`${this.apiUrl}api/admin-settings/verify-email`, {
        params: { token },
      })
      .subscribe({
        next: () => {
          this.successMessage = this.translateService.translate('verifyEmailSuccess');
          this.isLoading = false;
          this.cdr.markForCheck();
          setTimeout(() => {
            this.router.navigate(['/admin/settings']);
          }, 1500);
        },
        error: (err) => {
          this.isLoading = false;
          this.errorMessage =
            err.error?.message || this.translateService.translate('verifyEmailInvalidLink');
          this.cdr.markForCheck();
        },
      });
  }
}