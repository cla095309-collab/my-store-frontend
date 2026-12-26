import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { SettingsService, StoreSettings } from '../../services/settings.service';
import { AdminAccountService } from '../../services/admin-account.service';
import { TranslateService } from '../../services/translate.service';

interface ShippingPrice {
  home: number;
  desk: number;
}

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-settings.html',
  styleUrl: './admin-settings.css'
})
export class AdminSettings implements OnInit {

  settings: StoreSettings = {
    storeName: '',
    phone: '',
    address: '',
    currency: 'DZD',
    language: 'ar',
    logoUrl: '',
    shippingPrices: {}
  };

  shippingWilayas: { code: string; name: string }[] = [
    { code: 'Adrar', name: 'أدرار' },
    { code: 'Chlef', name: 'الشلف' },
    { code: 'Laghouat', name: 'الأغواط' },
    { code: 'OumElBouaghi', name: 'أم البواقي' },
    { code: 'Batna', name: 'باتنة' },
    { code: 'Bejaia', name: 'بجاية' },
    { code: 'Biskra', name: 'بسكرة' },
    { code: 'Bechar', name: 'بشار' },
    { code: 'Blida', name: 'البليدة' },
    { code: 'Bouira', name: 'البويرة' },
    { code: 'Tamanrasset', name: 'تمنراست' },
    { code: 'Tbessa', name: 'تبسة' },
    { code: 'Tlemcen', name: 'تلمسان' },
    { code: 'Tiaret', name: 'تيارت' },
    { code: 'TiziOuzou', name: 'تيزي وزو' },
    { code: 'Algiers', name: 'الجزائر' },
    { code: 'Djelfa', name: 'الجلفة' },
    { code: 'Jijel', name: 'جيجل' },
    { code: 'Setif', name: 'سطيف' },
    { code: 'Saida', name: 'سعيدة' },
    { code: 'Skikda', name: 'سكيكدة' },
    { code: 'SidiBelAbbes', name: 'سيدي بلعباس' },
    { code: 'Annaba', name: 'عنابة' },
    { code: 'Guelma', name: 'قالمة' },
    { code: 'Constantine', name: 'قسنطينة' },
    { code: 'Medea', name: 'المدية' },
    { code: 'Mostaganem', name: 'مستغانم' },
    { code: 'Msila', name: 'المسيلة' },
    { code: 'Mascara', name: 'معسكر' },
    { code: 'Ouargla', name: 'ورقلة' },
    { code: 'Oran', name: 'وهران' },
    { code: 'ElBayadh', name: 'البيض' },
    { code: 'Illizi', name: 'إليزي' },
    { code: 'BordjBouArreridj', name: 'برج بوعريريج' },
    { code: 'Boumerdes', name: 'بومرداس' },
    { code: 'ElTarf', name: 'الطارف' },
    { code: 'Tindouf', name: 'تندوف' },
    { code: 'Tissemsilt', name: 'تيسمسيلت' },
    { code: 'ElOued', name: 'الوادي' },
    { code: 'Khenchela', name: 'خنشلة' },
    { code: 'SoukAhras', name: 'سوق أهراس' },
    { code: 'Tipaza', name: 'تيبازة' },
    { code: 'Mila', name: 'ميلة' },
    { code: 'AinDefla', name: 'عين الدفلى' },
    { code: 'Naama', name: 'النعامة' },
    { code: 'AinTemouchent', name: 'عين تموشنت' },
    { code: 'Ghardaia', name: 'غرداية' },
    { code: 'Relizane', name: 'غليزان' },
    { code: 'Timimoun', name: 'تيميمون' },
    { code: 'BordjBadjiMokhtar', name: 'برج باجي مختار' },
    { code: 'OuledDjellal', name: 'أولاد جلال' },
    { code: 'BeniAbbes', name: 'بني عباس' },
    { code: 'In Salah', name: 'عين صالح' },
    { code: 'In Guezzam', name: 'عين قزام' },
    { code: 'Touggourt', name: 'تقرت' },
    { code: 'Djanet', name: 'جانت' },
    { code: 'ElMghair', name: 'المغير' },
    { code: 'ElMeniaa', name: 'المنيعة' }
  ];

  adminEmail = '';
  newEmail = '';
  emailCurrentPassword = '';

  emailVerificationPending = false;
  pendingEmail = '';

  passwordCurrentPassword = '';
  newPassword = '';
  confirmPassword = '';

  isLoading = false;
  isSaving = false;
  isUpdatingEmail = false;
  isUpdatingPassword = false;

  successMessage = '';
  errorMessage = '';

  emailMessage = '';
  emailError = '';

  passwordMessage = '';
  passwordError = '';

  /* ---------- Shipping pagination ---------- */
  currentPage = 1;
  pageSize = 7;

  activeTab: 'email' | 'password' | 'shipping' = 'email';

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.shippingWilayas.length / this.pageSize));
  }

  get paginatedWilayas() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.shippingWilayas.slice(start, start + this.pageSize);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  get pageStart(): number {
    return this.shippingWilayas.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get pageEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.shippingWilayas.length);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.cdr.detectChanges();
  }

  prevPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  setPageSize(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.cdr.detectChanges();
  }

  constructor(
    private settingsService: SettingsService,
    private adminAccountService: AdminAccountService,
    private cdr: ChangeDetectorRef,
    public translateService: TranslateService
  ) {}

  ngOnInit(): void {
    this.loadSettings();
    this.loadAdminAccount();
  }

  /* ===================== Settings ===================== */
  loadSettings(): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.settingsService.getSettings().subscribe({
      next: (response) => {
        const savedSettings = response.data;
        const shippingPrices: Record<string, ShippingPrice> = {};

        for (const wilaya of this.shippingWilayas) {
          shippingPrices[wilaya.code] = {
            home: savedSettings.shippingPrices?.[wilaya.code]?.home ?? 0,
            desk: savedSettings.shippingPrices?.[wilaya.code]?.desk ?? 0
          };
        }

        this.settings = {
          ...savedSettings,
          shippingPrices
        };

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Settings API Error:', err);
        this.errorMessage =
          err.error?.message ||
          this.translateService.translate('settingsLoadFailed');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  saveSettings(): void {
    this.isSaving = true;
    this.successMessage = '';
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.settingsService.updateSettings(this.settings).subscribe({
      next: (response) => {
        this.settings = {
          ...response.data,
          shippingPrices: response.data.shippingPrices ?? this.settings.shippingPrices
        };
        this.successMessage = response.message;
        this.isSaving = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = this.translateService.translate('settingsSaveFailed');
        this.isSaving = false;
        this.cdr.detectChanges();
      }
    });
  }

  /* ===================== Admin Account ===================== */
  loadAdminAccount(): void {
    this.adminAccountService.getAccount().subscribe({
      next: (response) => {
        this.adminEmail = response.data.email;
        this.pendingEmail = response.data.pendingEmail ?? '';
        this.emailVerificationPending = !!this.pendingEmail;
        this.newEmail = this.pendingEmail || response.data.email;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Admin account error:', err);
        this.cdr.detectChanges();
      }
    });
  }

  updateEmail(): void {
    this.emailMessage = '';
    this.emailError = '';

    if (!this.newEmail.trim() || !this.emailCurrentPassword) {
      this.emailError = this.translateService.translate('fillAllFields');
      this.cdr.detectChanges();
      return;
    }

    const requestedEmail = this.newEmail.trim();
    this.isUpdatingEmail = true;
    this.cdr.detectChanges();

    this.adminAccountService.updateEmail(
      requestedEmail,
      this.emailCurrentPassword
    )
    .pipe(
      finalize(() => {
        this.isUpdatingEmail = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: (response) => {
        this.pendingEmail = requestedEmail;
        this.emailVerificationPending = true;
        this.newEmail = requestedEmail;
        this.emailCurrentPassword = '';

        this.emailMessage =
          response?.message ||
          this.translateService.translate('verifyEmailSentMessage');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.emailError =
          err.error?.message ||
          this.translateService.translate('updateEmailFailed');
        this.cdr.detectChanges();
      }
    });
  }

  updatePassword(): void {
    this.passwordMessage = '';
    this.passwordError = '';

    if (!this.passwordCurrentPassword || !this.newPassword || !this.confirmPassword) {
      this.passwordError = this.translateService.translate('fillAllFields');
      this.cdr.detectChanges();
      return;
    }

    if (this.newPassword.length < 12) {
      this.passwordError = this.translateService.translate('passwordMinLength');
      this.cdr.detectChanges();
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.passwordError = this.translateService.translate('passwordsMismatch');
      this.cdr.detectChanges();
      return;
    }

    this.isUpdatingPassword = true;
    this.cdr.detectChanges();

    this.adminAccountService.updatePassword(
      this.passwordCurrentPassword,
      this.newPassword
    ).subscribe({
      next: (response) => {
        this.passwordCurrentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.passwordMessage = response.message;
        this.isUpdatingPassword = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.passwordError =
          err.error?.message ||
          this.translateService.translate('updatePasswordFailed');
        this.isUpdatingPassword = false;
        this.cdr.detectChanges();
      }
    });
  }

  wilayaLabel(code: string, fallback: string): string {
  const key = 'wilaya_' + code.replace(/\s+/g, '');
  const val = this.translateService.translate(key);
  return val && val !== key ? val : fallback;
}
}