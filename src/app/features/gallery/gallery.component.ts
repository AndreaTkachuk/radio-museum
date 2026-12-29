import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { FirestoreRadioService } from '../../core/services/firestore-radio.service';
import { countryName } from '../../core/models/countries';
import { imageSrcset, imageUrl } from '../../core/models/image';
import { radioTitle } from '../../core/models/radio';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [RouterLink, AsyncPipe],
  template: `
    <div class="min-h-screen bg-teal-50 py-16">
      <div class="container mx-auto px-4">

        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-14">
          <div>
            <h1 class="text-5xl font-bold text-teal-700">
              {{ t.galleryTitle }}
            </h1>
            <p class="mt-3 text-stone-600 text-lg">
              {{ t.galleryDescription }}
            </p>
          </div>

          <a
            routerLink="/"
            class="inline-flex items-center justify-center px-6 py-3 border border-teal-700 text-teal-700 hover:bg-teal-700 hover:text-white rounded-full tracking-wide text-sm transition"
          >
            {{ t.backToHome }}
          </a>
        </div>

        <div class="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
          @for (radio of (radios$ | async); track radio.id) {
            <a
              [routerLink]="['/gallery', radio.id]"
              class="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition duration-300 border border-stone-200 block"
            >
              <div class="relative overflow-hidden">
                <img
                  loading="lazy"
                  sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
                  [srcset]="imageSrcset(radio.image)"
                  [src]="imageUrl(radio.image, 800)"
                  [alt]="title(radio)"
                  class="w-full h-72 object-cover group-hover:scale-105 transition duration-500"
                >
                <div class="absolute top-4 left-4 bg-teal-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-lg">
                  {{ radio.year }}
                </div>
              </div>

              <div class="p-7">
                <h2 class="text-2xl font-bold text-stone-900">
                  {{ title(radio) }}
                </h2>
                <p class="mt-4 text-stone-600">
                    {{ country(radio.country) }}
                  </p>
                <div class="mt-8 w-full border border-teal-700 text-teal-700 group-hover:bg-teal-700 group-hover:text-white py-3 rounded-full tracking-wide text-sm transition text-center">
                  {{ t.details }}
                </div>
              </div>
            </a>
          }
        </div>

        @if ((radios$ | async)?.length === 0) {
          <div class="text-center py-32">
            <div class="text-8xl mb-6">
              📻
            </div>
            <h2 class="text-3xl font-bold text-teal-700">
              {{ t.noRadios }}
            </h2>
            <p class="mt-4 text-stone-500">
              {{ t.emptyCollection }}
            </p>
          </div>
        }
      </div>
    </div>
  `
})
export class GalleryComponent {
  private radioService = inject(FirestoreRadioService);
  private langService = inject(LanguageService);

  radios$ = this.radioService.radios$;

  protected title = radioTitle;
  protected imageUrl = imageUrl;
  protected imageSrcset = imageSrcset;

  protected country(code: string) {
    return countryName(code, this.langService.getLanguage());
  }

  protected get t() {
    return this.langService.getTranslations();
  }
}
