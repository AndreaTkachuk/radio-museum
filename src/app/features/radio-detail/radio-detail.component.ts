import { Component, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs/operators';

import { FirestoreRadioService } from '../../core/services/firestore-radio.service';
import { countryName } from '../../core/models/countries';
import { imageSrcset, imageUrl } from '../../core/models/image';
import { radioPhotos, radioTitle } from '../../core/models/radio';
import { LightboxComponent } from '../../shared/lightbox.component';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-radio-detail',
  standalone: true,
  imports: [RouterLink, AsyncPipe, LightboxComponent],
  template: `
    @if (radio$ | async; as radio) {
      <div class="min-h-screen bg-teal-50">

        @if (photos(radio); as list) {
          @if (list.length) {
            <button type="button" (click)="fullScreen.set(true)" [attr.aria-label]="t.enlarge"
              class="block w-full h-72 sm:h-96 lg:h-[480px] overflow-hidden cursor-zoom-in">
              <img sizes="(min-width: 1024px) 720px, 100vw" [srcset]="imageSrcset(list[selected()], [600, 1000, 1600])" [src]="imageUrl(list[selected()], 1000)" [alt]="title(radio)" class="w-full h-full object-contain">
            </button>
          }

          @if (list.length > 1) {
            <div class="flex justify-center flex-wrap gap-3 px-4 mt-4">
              @for (photo of list; track photo) {
                <button type="button" (click)="selected.set($index)"
                  class="rounded-xl overflow-hidden border-2 cursor-pointer"
                  [class.border-teal-700]="selected() === $index"
                  [class.border-transparent]="selected() !== $index">
                  <img [src]="imageUrl(photo, 200)" alt="" class="w-16 h-16 object-cover">
                </button>
              }
            </div>
          }

          @if (fullScreen()) {
            <app-lightbox [photos]="list" [alt]="title(radio)" [(index)]="selected" (closed)="fullScreen.set(false)" />
          }
        }

        <div class="max-w-4xl mx-auto px-6 py-14">

          <a
            routerLink="/"
            class="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-teal-700 tracking-wide transition mb-10"
            style="font-family: 'Lato',sans-serif;"
          >
            {{ t.backToHome }}
          </a>

          <div class="text-teal-600 text-xs tracking-[0.25em] uppercase mb-4" style="font-family: 'Lato',sans-serif;">
            {{ radio.year }}
          </div>
          <h1 class="text-5xl font-bold text-stone-900 leading-tight">
            {{ title(radio) }}
          </h1>
          <div class="mt-5 w-14 h-px bg-teal-600"></div>

          <div class="mt-8 bg-white border border-stone-200 rounded-2xl p-8 shadow-sm">
            <dl class="grid sm:grid-cols-2 gap-6" style="font-family: 'Lato',sans-serif;">
              @for (field of [
                [t.brand, radio.brand],
                [t.model, radio.model],
                [t.year, radio.year],
                [t.country, country(radio.country)]
              ]; track $index) {
                <div>
                  <dt class="text-xs tracking-widest uppercase text-stone-400">{{ field[0] }}</dt>
                  <dd class="text-2xl font-bold text-stone-900">{{ field[1] || '—' }}</dd>
                </div>
              }
            </dl>

            <a
              routerLink="/gallery"
              class="mt-8 block text-center border border-teal-700 text-teal-700 hover:bg-teal-700 hover:text-white px-6 py-3 rounded-full text-sm tracking-wide transition"
              style="font-family: 'Lato',sans-serif;"
            >
              {{ t.back }}
            </a>
          </div>
        </div>
      </div>
    } @else {
      <div class="min-h-screen bg-teal-50 flex items-center justify-center">
        <div class="text-center">
          <div class="text-5xl mb-4">📻</div>
          <p class="text-stone-500" style="font-family: 'Lato',sans-serif;">{{ t.loading }}</p>
        </div>
      </div>
    }
  `
})
export class RadioDetailComponent {
  private route = inject(ActivatedRoute);
  private radioService = inject(FirestoreRadioService);
  private langService = inject(LanguageService);

  radio$ = this.route.paramMap.pipe(
    switchMap(params => this.radioService.getRadioById(params.get('id')!))
  );

  protected title = radioTitle;
  protected photos = radioPhotos;
  protected selected = signal(0);
  protected fullScreen = signal(false);
  protected imageUrl = imageUrl;
  protected imageSrcset = imageSrcset;

  protected country(code: string) {
    return countryName(code, this.langService.getLanguage());
  }

  protected get t() {
    return this.langService.getTranslations();
  }
}
