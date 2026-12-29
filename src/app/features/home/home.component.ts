import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { countryName } from '../../core/models/countries';
import { imageSrcset, imageUrl } from '../../core/models/image';
import { radioTitle } from '../../core/models/radio';
import { LanguageService } from '../../core/services/language.service';
import { FirestoreRadioService } from '../../core/services/firestore-radio.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, AsyncPipe],
  template: `
    <div class="min-h-screen bg-teal-50 text-stone-900">

      <!-- HERO -->
      <section class="relative flex flex-col lg:flex-row lg:h-[580px] overflow-hidden">

        <div class="absolute inset-0">
          <img
            sizes="(min-width: 1024px) 60vw, 100vw"
            srcset="assets/images/hero-1200.webp 1200w, assets/images/hero-2000.webp 2000w"
            src="assets/images/hero-1200.webp"
            alt=""
            aria-hidden="true"
            class="w-full h-full object-cover"
          >
          <div class="absolute inset-0 bg-gradient-to-r from-teal-50 via-teal-50/90 to-teal-50/40"></div>
        </div>

        <div class="relative order-2 lg:order-1 lg:w-[42%] flex items-center px-8 py-16 lg:px-16 xl:px-20">
          <div class="max-w-md w-full">

            <span class="text-teal-600 text-xs tracking-[0.25em] uppercase" style="font-family: 'Lato',sans-serif;">
              {{ t.collectionLabel }}
            </span>

            <h1 class="mt-5 text-5xl xl:text-6xl font-bold text-stone-900 leading-tight">
              {{ t.museumTitle }}
            </h1>

            <div class="mt-6 w-14 h-px bg-teal-600"></div>

            <p class="mt-6 text-stone-500 font-light text-base leading-relaxed" style="font-family: 'Lato',sans-serif;">
              {{ t.museumSubtitle }}
            </p>

            <div class="mt-10 flex flex-wrap gap-4">
              <a
                routerLink="/gallery"
                class="bg-teal-700 hover:bg-teal-800 text-white px-8 py-3.5 text-sm tracking-wide transition duration-300"
                style="font-family: 'Lato',sans-serif;"
              >
                {{ t.viewGallery }}
              </a>

              <button
                type="button"
                (click)="contacts.scrollIntoView({ behavior: 'smooth' })"
                class="cursor-pointer border border-stone-300 text-stone-600 hover:border-teal-700 hover:text-teal-700 px-8 py-3.5 text-sm tracking-wide transition duration-300"
                style="font-family: 'Lato',sans-serif;"
              >
                {{ t.contact }}
              </button>
            </div>
          </div>
        </div>

        <div class="relative order-1 lg:order-2 lg:flex-1 h-72 sm:h-96 lg:h-auto overflow-hidden flex items-center justify-center">
          <div class="absolute w-[85%] h-[85%] rounded-full bg-amber-200/40 blur-3xl"></div>
          <img
            sizes="(min-width: 1024px) 60vw, 100vw"
            srcset="assets/images/hero-1200.webp 1200w, assets/images/hero-2000.webp 2000w"
            src="assets/images/hero-1200.webp"
            alt="Vintage Marconi radio"
            class="relative w-full h-full object-contain drop-shadow-2xl"
          >
        </div>
      </section>

      <!-- ABOUT -->
      <section class="bg-white py-24">
        <div class="container mx-auto px-6 max-w-4xl text-center">
          <h2 class="text-4xl font-bold text-teal-700 mb-8">
            {{ t.aboutMuseum }}
          </h2>
          <p class="text-lg leading-9 text-stone-600">
            {{ t.aboutText }}
          </p>
        </div>
      </section>

      <!-- FOUNDER -->
      <section class="py-24">
        <div class="container mx-auto px-6 max-w-4xl">
          <div class="flex flex-col sm:flex-row items-center gap-10">

            <div class="shrink-0 w-40 h-40 rounded-full bg-teal-100 border border-teal-200 flex items-center justify-center text-6xl">
              🎙️
            </div>

            <div class="text-center sm:text-left">
              <span class="text-teal-600 text-xs tracking-[0.25em] uppercase" style="font-family: 'Lato',sans-serif;">{{ t.founderTitle }}</span>
              <h2 class="mt-3 text-3xl font-bold text-stone-900">
                Stefano
              </h2>
              <div class="mt-2 text-teal-700 font-semibold">
                {{ t.founderRole }}
              </div>
              <p class="mt-5 text-stone-600 leading-relaxed">
                {{ t.founderPassion }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- FEATURED RADIOS -->
      <section class="container bg-white mx-auto px-6 py-20 rounded-3xl">
        <div class="text-center mb-16">
          <h2 class="text-4xl font-bold text-teal-700">
            {{ t.featuredTitle }}
          </h2>
          <p class="mt-4 text-stone-600 text-lg max-w-2xl mx-auto">
            {{ t.featuredDescription }}
          </p>
        </div>

        @if (radios$ | async; as radios) {
          <div class="grid md:grid-cols-3 gap-8">
            @for (radio of radios.slice(0, 3); track radio.id) {
              <a
                [routerLink]="['/gallery', radio.id]"
                class="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition duration-300 block"
              >
                <img
                  loading="lazy"
                  sizes="(min-width: 768px) 33vw, 100vw"
                  [srcset]="imageSrcset(radio.image)"
                  [src]="imageUrl(radio.image, 800)"
                  [alt]="title(radio)"
                  class="h-64 w-full object-cover group-hover:scale-105 transition duration-500"
                >
                <div class="p-6">
                  <div class="text-sm text-teal-600 font-semibold">
                    {{ radio.year }}
                  </div>
                  <h3 class="text-2xl font-bold mt-2 text-stone-800">
                    {{ title(radio) }}
                  </h3>
                  <p class="mt-4 text-stone-600">
                    {{ country(radio.country) }}
                  </p>
                </div>
              </a>
            }
          </div>

          @if (radios.length === 0) {
            <div class="text-center py-16 text-stone-500">
              {{ t.noRadios }}
            </div>
          }
        }
      </section>

      <!-- CONTACTS -->
      <section #contacts class="py-20 scroll-mt-20">
        <div class="container mx-auto px-6 max-w-3xl text-center">
          <h2 class="text-4xl font-bold text-teal-700">
            {{ t.contactTitle }}
          </h2>
          <p class="mt-4 text-stone-600 text-lg leading-relaxed">
            {{ t.contactDescription }}
          </p>

          <div class="mt-10 flex flex-col sm:flex-row justify-center gap-6 sm:gap-12">
            <div>
              <div class="text-xs tracking-[0.2em] uppercase text-teal-600">
                {{ t.email }}
              </div>
              <div class="mt-1 font-semibold text-stone-800">stefano&#64;esempio.it</div>
            </div>

            <div>
              <div class="text-xs tracking-[0.2em] uppercase text-teal-600">
                {{ t.address }}
              </div>
              <div class="mt-1 font-semibold text-stone-800">Mentana, {{ country('IT') }}</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `
})
export class HomeComponent {
  private langService = inject(LanguageService);
  private radioService = inject(FirestoreRadioService);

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
