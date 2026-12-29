import { Component, OnDestroy, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { countryOptions } from '../../core/models/countries';
import { imageUrl } from '../../core/models/image';
import { MAX_PHOTOS, radioPhotos, radioTitle } from '../../core/models/radio';
import { CloudinaryService } from '../../core/services/cloudinary.service';
import { FirestoreRadioService } from '../../core/services/firestore-radio.service';
import { LanguageService } from '../../core/services/language.service';

interface Photo {
  url: string; // Cloudinary address, or a local preview of a new file
  file?: File;
}

/** One form for both adding (/admin/new) and editing (/admin/edit/:id) */
@Component({
  selector: 'app-radio-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-teal-50 text-stone-900 py-12">
      <div class="max-w-2xl mx-auto px-4">
        <div class="bg-white border border-stone-200 rounded-3xl p-8 shadow-lg">

          <h1 class="text-3xl font-bold text-teal-700 mb-8">
            {{ id ? t.editRadio : t.addNewRadio }}
          </h1>

          @if (state() === 'loading') {
            <p class="text-stone-500">{{ t.loading }}</p>
          } @else if (state() === 'notFound') {
            <p class="text-stone-500 mb-6">{{ t.radioNotFound }}</p>
            <a routerLink="/admin" class="text-teal-700">{{ t.back }}</a>
          } @else {
            <form (ngSubmit)="save()" class="space-y-6">

              @if (oldName) {
                <p class="text-sm text-stone-500">{{ t.oldName }}: <strong>{{ oldName }}</strong></p>
              }

              <label class="block">
                <span class="block text-sm mb-2 text-stone-600">{{ t.brand }} *</span>
                <input [(ngModel)]="form.brand" name="brand" type="text" required
                  class="w-full px-5 py-4 rounded-2xl bg-white border border-stone-300">
              </label>

              <label class="block">
                <span class="block text-sm mb-2 text-stone-600">{{ t.model }} *</span>
                <input [(ngModel)]="form.model" name="model" type="text" required
                  class="w-full px-5 py-4 rounded-2xl bg-white border border-stone-300">
              </label>

              <label class="block">
                <span class="block text-sm mb-2 text-stone-600">{{ t.year }}</span>
                <input [(ngModel)]="form.year" name="year" type="number" placeholder="1952"
                  class="w-full px-5 py-4 rounded-2xl bg-white border border-stone-300">
              </label>

              <label class="block">
                <span class="block text-sm mb-2 text-stone-600">{{ t.country }}</span>
                <select [(ngModel)]="form.country" name="country"
                  class="w-full px-5 py-4 rounded-2xl bg-white border border-stone-300">
                  <option value="">{{ t.selectCountry }}</option>
                  @for (country of countries; track country.code) {
                    <option [value]="country.code">{{ country.name }}</option>
                  }
                </select>
              </label>

              <div>
                <span class="block text-sm mb-2 text-stone-600">{{ t.photos }} ({{ photos().length }}/{{ maxPhotos }})</span>

                <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                  @for (photo of photos(); track photo.url) {
                    <div class="bg-teal-50 border border-stone-200 rounded-2xl p-2">
                      <img [src]="photo.file ? photo.url : imageUrl(photo.url, 400)" alt="" class="w-full h-32 object-contain">
                      <div class="flex items-center justify-between gap-2 mt-2 text-xs">
                        @if ($first) {
                          <span class="text-teal-700 font-semibold">{{ t.cover }}</span>
                        } @else {
                          <button type="button" (click)="makeCover(photo)" class="text-teal-700 underline cursor-pointer">{{ t.makeCover }}</button>
                        }
                        <button type="button" (click)="removePhoto(photo)" class="text-red-700 underline cursor-pointer">{{ t.delete }}</button>
                      </div>
                    </div>
                  }
                </div>

                @if (photos().length < maxPhotos) {
                  <input type="file" accept="image/*" multiple (change)="onFilesSelected($event)" [attr.aria-label]="t.photos"
                    class="w-full px-5 py-4 rounded-2xl bg-white border border-stone-300">
                }
              </div>

              <div class="flex gap-3">
                <button type="submit" [disabled]="saving()"
                  class="flex-1 py-4 bg-teal-700 hover:bg-teal-800 disabled:opacity-50 rounded-full text-white tracking-wide transition">
                  {{ saving() ? t.saving : id ? t.save : t.addButton }}
                </button>
                <a routerLink="/admin"
                  class="px-8 py-4 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-full transition">
                  {{ t.cancel }}
                </a>
              </div>
            </form>
          }
        </div>
      </div>
    </div>
  `
})
export class RadioFormComponent implements OnDestroy {
  private radioService = inject(FirestoreRadioService);
  private cloudinaryService = inject(CloudinaryService);
  private langService = inject(LanguageService);
  private router = inject(Router);

  protected id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  protected state = signal<'loading' | 'ready' | 'notFound'>(this.id ? 'loading' : 'ready');
  protected saving = signal(false);
  protected photos = signal<Photo[]>([]);
  protected maxPhotos = MAX_PHOTOS;
  protected oldName = '';

  protected form = {
    brand: '',
    model: '',
    year: null as number | null,
    country: ''
  };

  protected imageUrl = imageUrl;

  protected get t() {
    return this.langService.getTranslations();
  }

  protected get countries() {
    return countryOptions(this.langService.getLanguage());
  }

  constructor() {
    if (this.id) {
      this.load(this.id);
    }
  }

  private async load(id: string): Promise<void> {
    try {
      const radio = await firstValueFrom(this.radioService.getRadioById(id));
      if (!radio) {
        this.state.set('notFound');
        return;
      }
      this.oldName = radio.brand ? '' : radioTitle(radio);
      this.form = {
        brand: radio.brand ?? '',
        model: radio.model ?? '',
        year: radio.year ?? null,
        country: radio.country ?? ''
      };
      this.photos.set(radioPhotos(radio).map(url => ({ url })));
      this.state.set('ready');
    } catch {
      this.state.set('notFound');
    }
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    const free = MAX_PHOTOS - this.photos().length;

    if (files.length > free) {
      alert(this.t.maxPhotos);
    }

    const added = files.slice(0, free).map(file => ({ url: URL.createObjectURL(file), file }));
    this.photos.update(photos => [...photos, ...added]);
    input.value = '';
  }

  makeCover(photo: Photo): void {
    this.photos.update(photos => [photo, ...photos.filter(p => p !== photo)]);
  }

  removePhoto(photo: Photo): void {
    this.release(photo);
    this.photos.update(photos => photos.filter(p => p !== photo));
  }

  private release(photo: Photo): void {
    if (photo.file) {
      URL.revokeObjectURL(photo.url);
    }
  }

  async save(): Promise<void> {
    const brand = this.form.brand.trim();
    const model = this.form.model.trim();

    if (!brand || !model) {
      alert(this.t.brandModelRequired);
      return;
    }

    this.saving.set(true);
    try {
      const images = await Promise.all(this.photos().map(photo =>
        photo.file ? this.cloudinaryService.uploadImage(photo.file) : photo.url
      ));
      const radio = { ...this.form, brand, model, images, image: images[0] ?? '' };

      if (this.id) {
        await this.radioService.updateRadio(this.id, radio);
      } else {
        await this.radioService.addRadio(radio);
      }

      await this.router.navigate(['/admin']);
    } catch (error) {
      console.error(error);
      alert(this.t.saveError);
    } finally {
      this.saving.set(false);
    }
  }

  ngOnDestroy(): void {
    this.photos().forEach(photo => this.release(photo));
  }
}
