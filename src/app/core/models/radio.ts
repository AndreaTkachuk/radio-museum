export interface Radio {
  id?: string;
  brand: string;
  model: string;
  year: number | null;
  country: string; // ISO 3166-1 alpha-2 code, e.g. "IT"
  image: string;

  /** Only on records saved before brand/model existed; removed on the first edit */
  name?: string;
}

export function radioTitle(radio: Radio): string {
  return `${radio.brand ?? ''} ${radio.model ?? ''}`.trim() || radio.name || '';
}
