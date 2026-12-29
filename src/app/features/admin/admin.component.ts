import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';

import { countryName } from '../../core/models/countries';
import { imageSrcset, imageUrl } from '../../core/models/image';
import { radioTitle } from '../../core/models/radio';
import { FirestoreRadioService } from '../../core/services/firestore-radio.service';

import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    AsyncPipe
  ],

  template: `
    <div class="min-h-screen bg-teal-50 text-stone-900 py-12">

      <div class="container mx-auto px-4">

        <div class="flex items-center justify-between mb-10">

          <div>
            <h1 class="text-4xl font-bold text-teal-700">
              {{ t.adminTitle }}
            </h1>

            <p class="text-stone-600 mt-2">
              {{ t.adminDescription }}
            </p>
          </div>

          <div class="flex items-center gap-3">
            <button
              (click)="logout()"
              [disabled]="logoutLoading()"
              class="px-5 py-3 bg-red-700 hover:bg-red-600 text-white disabled:opacity-50 rounded-xl transition"
            >
              {{ logoutLoading() ? t.signingOut : t.logout }}
            </button>

            <a
              routerLink="/"
              class="px-5 py-3 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-xl transition"
            >
              {{ t.back }}
            </a>
          </div>
        </div>

        <div class="bg-white border border-stone-200 rounded-3xl p-8 shadow-lg">

          <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <h2 class="text-2xl font-bold text-teal-700">
                {{ t.radioList }}
              </h2>
              <div class="text-sm text-stone-500">
                {{ (radios$ | async)?.length || 0 }} {{ t.items }}
              </div>
            </div>

            <a
              routerLink="/admin/new"
              class="px-6 py-3 bg-teal-700 hover:bg-teal-800 text-white rounded-full tracking-wide transition"
            >
              {{ t.addButton }}
            </a>
          </div>

          <div class="space-y-4">

            @for (radio of (radios$ | async); track radio.id) {

              <div class="bg-teal-50 border border-stone-200 rounded-2xl p-5 flex flex-wrap items-center gap-4">

                <img
                  loading="lazy"
                  [src]="imageUrl(radio.image, 200)"
                  [alt]="title(radio)"
                  class="w-24 h-24 rounded-xl object-cover"
                >

                <div class="flex-1">
                  <h3 class="text-xl font-bold text-stone-900">
                    {{ title(radio) }}
                  </h3>
                  <p class="text-teal-600 text-sm mt-1">
                    {{ radio.year }}
                  </p>
                  <p class="text-stone-600 text-sm">
                    {{ country(radio.country) }}
                  </p>
                </div>

                <a
                  [routerLink]="['/admin/edit', radio.id]"
                  class="border border-teal-700 text-teal-700 hover:bg-teal-700 hover:text-white px-4 py-2 rounded-xl transition"
                >
                  {{ t.edit }}
                </a>

                <button
                  (click)="deleteRadio(radio.id!)"
                  class="bg-red-700 hover:bg-red-600 text-white px-4 py-2 rounded-xl transition"
                >
                  {{ t.delete }}
                </button>
              </div>
            }

            @if ((radios$ | async)?.length === 0) {
              <div class="text-center py-20 text-stone-500">
                <div class="text-6xl mb-4">
                  📻
                </div>
                <p>
                  {{ t.noRadios }}
                </p>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,

  styles: []
})
export class AdminComponent {
  private radioService = inject(FirestoreRadioService);
  private langService = inject(LanguageService);
  private authService = inject(AuthService);
  private router = inject(Router);

  radios$ = this.radioService.radios$;
  protected logoutLoading = signal(false);
  protected title = radioTitle;
  protected imageUrl = imageUrl;
  protected imageSrcset = imageSrcset;

  protected get t() {
    return this.langService.getTranslations();
  }

  protected country(code: string) {
    return countryName(code, this.langService.getLanguage());
  }

  async deleteRadio(id: string) {
    if (confirm(this.t.deleteConfirm)) {
      await this.radioService.deleteRadio(id);
    }
  }

  async logout() {
    try {
      this.logoutLoading.set(true);
      await this.authService.logout();
      await this.router.navigate(['/login']);
    } finally {
      this.logoutLoading.set(false);
    }
  }
}