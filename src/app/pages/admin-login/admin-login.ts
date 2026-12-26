import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { TranslateService } from '../../services/translate.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-login.html',
  styleUrl: './admin-login.css',
})
export class AdminLogin implements OnDestroy {
  email = '';
  password = '';

  isLoading = false;
  errorMessage = '';
  private destroyed = false;

  constructor(
    private auth: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    public translateService: TranslateService
  ) {}

  ngOnDestroy(): void {
    this.destroyed = true;
  }

  submit(): void {
    if (this.isLoading) return;
    this.errorMessage = '';

    const email = this.email.trim();
    const password = this.password;
    if (!email || !password) {
      this.errorMessage = this.translateService.translate('loginRequired');
      return;
    }

    this.isLoading = true;
    this.auth.login(email, password).subscribe({
      next: () => {
        this.isLoading = false;
        this.render();
        this.router.navigate(['/admin']);
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = this.translateService.translate('invalidCredentials');
        this.render();
      },
    });
  }

  private render(): void {
    if (!this.destroyed) {
      this.cdr.markForCheck();
    }
  }
}