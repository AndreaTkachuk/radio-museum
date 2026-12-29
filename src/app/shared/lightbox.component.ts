import { Component, computed, inject, input, model, output } from '@angular/core';

import { imageUrl } from '../core/models/image';
import { LanguageService } from '../core/services/language.service';

/** Full screen photo viewer: arrows, swipe and keyboard */
@Component({
  selector: 'app-lightbox',
  standalone: true,
  host: {
    '(document:keydown.escape)': 'closed.emit()',
    '(document:keydown.arrowleft)': 'step(-1)',
    '(document:keydown.arrowright)': 'step(1)'
  },
  template: `
    <div
      class="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center touch-none"
      role="dialog"
      aria-modal="true"
      (click)="closed.emit()"
      (touchstart)="onTouchStart($event)"
      (touchend)="onTouchEnd($event)"
    >
      <img [src]="src()" [alt]="alt()" class="max-w-full max-h-full object-contain" (click)="$event.stopPropagation()">

      <button type="button" [attr.aria-label]="t.close" (click)="closed.emit()"
        class="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/15 text-white text-2xl cursor-pointer">
        ✕
      </button>

      @if (photos().length > 1) {
        <button type="button" [attr.aria-label]="t.previous" (click)="step(-1); $event.stopPropagation()"
          class="absolute left-3 w-12 h-12 rounded-full bg-white/15 text-white text-3xl cursor-pointer">
          ‹
        </button>
        <button type="button" [attr.aria-label]="t.next" (click)="step(1); $event.stopPropagation()"
          class="absolute right-3 w-12 h-12 rounded-full bg-white/15 text-white text-3xl cursor-pointer">
          ›
        </button>
        <div class="absolute bottom-4 text-white/80 text-sm">{{ index() + 1 }} / {{ photos().length }}</div>
      }
    </div>
  `
})
export class LightboxComponent {
  private langService = inject(LanguageService);

  photos = input.required<string[]>();
  alt = input('');
  index = model(0);
  closed = output<void>();

  protected src = computed(() => imageUrl(this.photos()[this.index()], 2000));
  private touchX = 0;

  protected get t() {
    return this.langService.getTranslations();
  }

  step(delta: number): void {
    const count = this.photos().length;
    this.index.set((this.index() + delta + count) % count);
  }

  onTouchStart(event: TouchEvent): void {
    this.touchX = event.changedTouches[0].clientX;
  }

  onTouchEnd(event: TouchEvent): void {
    const distance = event.changedTouches[0].clientX - this.touchX;
    if (Math.abs(distance) > 50) {
      // the tap that would follow must not close the viewer
      event.preventDefault();
      this.step(distance > 0 ? -1 : 1);
    }
  }
}
