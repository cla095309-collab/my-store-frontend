import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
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
export class AdminSettings implements OnInit, OnDestroy {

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
  { code: 'Oum El Bouaghi', name: 'أم البواقي' },
  { code: 'Batna', name: 'باتنة' },
  { code: 'Béjaïa', name: 'بجاية' },
  { code: 'Biskra', name: 'بسكرة' },
  { code: 'Béchar', name: 'بشار' },
  { code: 'Blida', name: 'البليدة' },
  { code: 'Bouira', name: 'البويرة' },
  { code: 'Tamanrasset', name: 'تمنراست' },
  { code: 'Tébessa', name: 'تبسة' },
  { code: 'Tlemcen', name: 'تلمسان' },
  { code: 'Tiaret', name: 'تيارت' },
  { code: 'Tizi Ouzou', name: 'تيزي وزو' },
  { code: 'Alger', name: 'الجزائر' },
  { code: 'Djelfa', name: 'الجلفة' },
  { code: 'Jijel', name: 'جيجل' },
  { code: 'Sétif', name: 'سطيف' },
  { code: 'Saïda', name: 'سعيدة' },
  { code: 'Skikda', name: 'سكيكدة' },
  { code: 'Sidi Bel Abbès', name: 'سيدي بلعباس' },
  { code: 'Annaba', name: 'عنابة' },
  { code: 'Guelma', name: 'قالمة' },
  { code: 'Constantine', name: 'قسنطينة' },
  { code: 'Médéa', name: 'المدية' },
  { code: 'Mostaganem', name: 'مستغانم' },
  { code: "M'Sila", name: 'المسيلة' },
  { code: 'Mascara', name: 'معسكر' },
  { code: 'Ouargla', name: 'ورقلة' },
  { code: 'Oran', name: 'وهران' },
  { code: 'El Bayadh', name: 'البيض' },
  { code: 'Illizi', name: 'إليزي' },
  { code: 'Bordj Bou Arreridj', name: 'برج بوعريريج' },
  { code: 'Boumerdès', name: 'بومرداس' },
  { code: 'El Tarf', name: 'الطارف' },
  { code: 'Tindouf', name: 'تندوف' },
  { code: 'Tissemsilt', name: 'تيسمسيلت' },
  { code: 'El Oued', name: 'الوادي' },
  { code: 'Khenchela', name: 'خنشلة' },
  { code: 'Souk Ahras', name: 'سوق أهراس' },
  { code: 'Tipaza', name: 'تيبازة' },
  { code: 'Mila', name: 'ميلة' },
  { code: 'Aïn Defla', name: 'عين الدفلة' },
  { code: 'Naâma', name: 'النعامة' },
  { code: 'Aïn Témouchent', name: 'عين تيموشنت' },
  { code: 'Ghardaïa', name: 'غرداية' },
  { code: 'Relizane', name: 'غليزان' },
  { code: 'Timimoun', name: 'تيميمون' },
  { code: 'Bordj Badji Mokhtar', name: 'برج باجي مختار' },
  { code: 'Ouled Djellal', name: 'أولاد جلال' },
  { code: 'Béni Abbès', name: 'بني عباس' },
  { code: 'In Salah', name: 'عين صالح' },
  { code: 'In Guezzam', name: 'عين قزام' },
  { code: 'Touggourt', name: 'تقرت' },
  { code: 'Djanet', name: 'جانت' },
  { code: 'El Meghaier', name: 'المغير' },
  { code: 'El Menia', name: 'المنيعة' }
  ];

  // Translation keys use canonical names, while the shipping data contains
  // legacy spellings/encoded names for some wilayas. Keep the data codes
  // unchanged and resolve their labels through this ordered key list.
  private readonly wilayaTranslationKeys = [
    'Adrar', 'Chlef', 'Laghouat', 'OumElBouaghi', 'Batna', 'Bejaia',
    'Biskra', 'Bechar', 'Blida', 'Bouira', 'Tamanrasset', 'Tbessa',
    'Tlemcen', 'Tiaret', 'TiziOuzou', 'Algiers', 'Djelfa', 'Jijel',
    'Setif', 'Saida', 'Skikda', 'SidiBelAbbes', 'Annaba', 'Guelma',
    'Constantine', 'Medea', 'Mostaganem', 'Msila', 'Mascara', 'Ouargla',
    'Oran', 'ElBayadh', 'Illizi', 'BordjBouArreridj', 'Boumerdes', 'ElTarf',
    'Tindouf', 'Tissemsilt', 'ElOued', 'Khenchela', 'SoukAhras', 'Tipaza',
    'Mila', 'AinDefla', 'Naama', 'AinTemouchent', 'Ghardaia', 'Relizane',
    'Timimoun', 'BordjBadjiMokhtar', 'OuledDjellal', 'BeniAbbes', 'InSalah',
    'InGuezzam', 'Touggourt', 'Djanet', 'ElMghair', 'ElMeniaa'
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

  /* ============== TOAST ============== */
  toastMessage = '';
  toastType: 'success' | 'error' = 'success';
  private toastTimer?: ReturnType<typeof setTimeout>;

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

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  private showToast(message: string, type: 'success' | 'error' = 'success'): void {
    this.toastMessage = message;
    this.toastType = type;

    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.closeToast(), 5000);
    this.cdr.detectChanges();
  }

  closeToast(): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
      this.toastTimer = undefined;
    }
    this.toastMessage = '';
    this.cdr.detectChanges();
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
          const savedKey = Object.keys(savedSettings.shippingPrices ?? {}).find(key =>
            key === wilaya.code ||
            this.normalizeWilayaName(key) === this.normalizeWilayaName(wilaya.code)
          );
          const savedPrice = savedKey
            ? savedSettings.shippingPrices?.[savedKey]
            : undefined;

          shippingPrices[wilaya.code] = {
            home: savedPrice?.home ?? 0,
            desk: savedPrice?.desk ?? 0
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
        this.showToast(
          err.error?.message || this.translateService.translate('settingsLoadFailed'),
          'error'
        );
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
        this.showToast(response.message || this.translateService.translate('settingsSaved'));
        this.isSaving = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.showToast(this.translateService.translate('settingsSaveFailed'), 'error');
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
      this.showToast(this.translateService.translate('fillAllFields'), 'error');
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

        const message =
          response?.message ||
          this.translateService.translate('verifyEmailSentMessage');
        this.showToast(message);
        this.cdr.detectChanges();
      },
      error: (err) => {
        const message =
          err.error?.message ||
          this.translateService.translate('updateEmailFailed');
        this.showToast(message, 'error');
        this.cdr.detectChanges();
      }
    });
  }

  updatePassword(): void {
    this.passwordMessage = '';
    this.passwordError = '';

    if (!this.passwordCurrentPassword || !this.newPassword || !this.confirmPassword) {
      this.showToast(this.translateService.translate('fillAllFields'), 'error');
      this.cdr.detectChanges();
      return;
    }

    if (this.newPassword.length < 12) {
      this.showToast(this.translateService.translate('passwordMinLength'), 'error');
      this.cdr.detectChanges();
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.showToast(this.translateService.translate('passwordsMismatch'), 'error');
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
        this.showToast(response.message);
        this.isUpdatingPassword = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        const message =
          err.error?.message ||
          this.translateService.translate('updatePasswordFailed');
        this.showToast(message, 'error');
        this.isUpdatingPassword = false;
        this.cdr.detectChanges();
      }
    });
  }

  wilayaLabel(code: string, fallback: string): string {
  const index = this.shippingWilayas.findIndex(wilaya => wilaya.code === code);
  const suffix = index >= 0 ? this.wilayaTranslationKeys[index] : undefined;
  const key = suffix
    ? 'wilaya_' + suffix
    : 'wilaya_' + code.replace(/\s+/g, '');
  const val = this.translateService.translate(key);
  return val && val !== key ? val : fallback;
}

  private normalizeWilayaName(value: string): string {
    const normalized = value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');

    return ({
      algiers: 'alger',
      elmeniaa: 'elmenia',
      elmeghair: 'elmeghaier'
    } as Record<string, string>)[normalized] ?? normalized;
  }
}
