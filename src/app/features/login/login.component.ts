import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-teal-50 flex items-center justify-center p-6">

      <div class="bg-white border border-stone-200 rounded-3xl p-10 w-full max-w-md shadow-lg">

        <h1 class="text-4xl font-bold text-teal-700 text-center mb-8">
          {{ t.loginTitle }}
        </h1>

        <form
          (ngSubmit)="login()"
          class="space-y-6"
        >

          <input
            [(ngModel)]="email"
            name="email"
            type="email"
            placeholder="{{ t.email }}"
            [disabled]="loginLoading()"
            class="w-full px-5 py-4 rounded-xl bg-white text-stone-900 border border-stone-300 disabled:cursor-not-allowed disabled:opacity-50"
          >

          <input
            [(ngModel)]="password"
            name="password"
            type="password"
            placeholder="{{ t.password }}"
            [disabled]="loginLoading()"
            class="w-full px-5 py-4 rounded-xl bg-white text-stone-900 border border-stone-300 disabled:cursor-not-allowed disabled:opacity-50"
          >

          <button
            type="submit"
            [disabled]="!canSubmit"
            class="w-full bg-teal-700 hover:bg-teal-800 py-4 rounded-xl text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ loginLoading() ? t.signingIn : t.loginButton }}
          </button>

          @if (errorMessage()) {
            <p class="text-red-600 text-sm text-center">
              {{ errorMessage() }}
            </p>
          }
        </form>
      </div>
    </div>
  `
})
export class LoginComponent {

  private authService = inject(AuthService);
  private router = inject(Router);
  private langService = inject(LanguageService);

  email = '';
  password = '';
  // signals, so the page updates after the awaited sign-in fails
  loginLoading = signal(false);

  errorMessage = signal('');

  protected get t() {
    return this.langService.getTranslations();
  }

  get canSubmit() {
    return !this.loginLoading() && this.email.trim() !== '' && this.password.trim() !== '';
  }

  async login() {
    if (!this.canSubmit) {
      return;
    }

    try {
      this.loginLoading.set(true);
      this.errorMessage.set('');

      await this.authService.login(
        this.email,
        this.password
      );

      await this.router.navigate(['/admin']);

    } catch (error) {
      this.errorMessage.set(this.t.invalidCredentials);
    } finally {
      this.loginLoading.set(false);
    }
  }
}