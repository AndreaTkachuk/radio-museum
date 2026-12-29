import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LanguageService, Language } from './core/services/language.service';
import { AuthService } from './core/services/auth.service';
import { InactivityService } from './core/services/inactivity.service';

/**
 * Main application component
 * Contains navigation, routing, and language selector
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  // Inject language service for managing languages
  protected langService = inject(LanguageService);
  protected authService = inject(AuthService);
  // Injected only to start the automatic logout on inactivity
  private _inactivity = inject(InactivityService);

  mobileMenuOpen = false;

  protected get t() {
    return this.langService.getTranslations();
  }

  /**
   * Changes the current application language
   * @param lang - Language to set (it, en)
   */
  changeLanguage(lang: Language): void {
    this.langService.setLanguage(lang);
  }

  /**
   * Gets the current language
   * @returns Current language code
   */
  getCurrentLanguage(): Language {
    return this.langService.getLanguage();
  }
}
