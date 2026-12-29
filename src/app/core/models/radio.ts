export interface Radio {
  id?: string;
  brand: string;
  model: string;
  year: number | null;
  country: string; // ISO 3166-1 alpha-2 code, e.g. "IT"
  image: string; // cover photo, shown in lists
  images?: string[]; // all photos, the cover first

  /** Only on records saved before brand/model existed; removed on the first edit */
  name?: string;
}

export function radioTitle(radio: Radio): string {
  return `${radio.brand ?? ''} ${radio.model ?? ''}`.trim() || radio.name || '';
}

export const MAX_PHOTOS = 5;

/** All photos of a radio, the cover first. Older records only have `image`. */
export function radioPhotos(radio: Radio): string[] {
  if (radio.images?.length) {
    return radio.images;
  }
  return radio.image ? [radio.image] : [];
}
