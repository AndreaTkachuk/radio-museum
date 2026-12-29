import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs/operators';

import { FirestoreRadioService } from '../../core/services/firestore-radio.service';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-radio-detail',
  standalone: true,
  imports: [RouterLink, AsyncPipe],
  template: `
    @if (radio$ | async; as radio) {
      <div class="min-h-screen bg-teal-50">

        <div class="w-full h-72 sm:h-96 lg:h-[480px] overflow-hidden">
          <img [src]="radio.image" [alt]="radio.name" class="w-full h-full object-contain">
        </div>

        <div class="max-w-4xl mx-auto px-6 py-14">

          <a
            routerLink="/"
            class="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-teal-700 tracking-wide transition mb-10"
            style="font-family: 'Lato',sans-serif;"
          >
            {{ t.backToHome }}
          </a>

          <div class="grid lg:grid-cols-[1fr_320px] gap-12 items-start">

            <div>
              <div class="text-teal-600 text-xs tracking-[0.25em] uppercase mb-4" style="font-family: 'Lato',sans-serif;">
                {{ radio.year }}
              </div>
              <h1 class="text-5xl font-bold text-stone-900 leading-tight">
                {{ radio.name }}
              </h1>
              <div class="mt-5 w-14 h-px bg-teal-600"></div>
              <p class="mt-8 text-stone-600 text-lg leading-9 font-light" style="font-family: 'Lato',sans-serif;">
                {{ radio.description }}
              </p>
            </div>

            <div class="bg-white border border-stone-200 rounded-2xl p-8 shadow-sm">
              <h2 class="text-lg font-bold text-teal-700 mb-6">
                {{ t.specs }}
              </h2>

              <dl class="space-y-4" style="font-family: 'Lato',sans-serif;">
                <div class="flex flex-col gap-1">
                  <dt class="text-xs tracking-widest uppercase text-stone-400">{{ t.year }}</dt>
                  <dd class="text-2xl font-bold text-stone-900">{{ radio.year }}</dd>
                </div>

                @if (radio.specs) {
                  <div class="pt-4 border-t border-stone-100">
                    <dt class="text-xs tracking-widest uppercase text-stone-400 mb-2">{{ t.specs }}</dt>
                    <dd class="text-stone-700 leading-relaxed text-sm">{{ radio.specs }}</dd>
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

  protected get t() {
    return this.langService.getTranslations();
  }
}
