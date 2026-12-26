
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { LanguageService, Language } from '../../services/language.service';
import { TranslateService } from '../../services/translate.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  languageService = inject(LanguageService);
  translateService = inject(TranslateService);

  constructor(
    public auth: AuthService,
    private settingsService: SettingsService
  ) {}

  changeLanguage(lang: Language): void {
    this.languageService.setLanguage(lang);

    // Only the administrator may change the shared store language.
    if (this.auth.isLoggedIn()) {
      this.settingsService.updateLanguage(lang).subscribe({
        error: (error) => console.error('Failed to save store language:', error),
      });
    }
  }

  logout(): void {
    this.auth.logout(true);
  }
}
