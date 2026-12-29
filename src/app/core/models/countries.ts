/** European countries offered in the radio form. Add a code here to offer more. */
export const COUNTRY_CODES = [
  'AD', 'AL', 'AT', 'BA', 'BE', 'BG', 'BY', 'CH', 'CY', 'CZ', 'DE', 'DK',
  'EE', 'ES', 'FI', 'FR', 'GB', 'GR', 'HR', 'HU', 'IE', 'IS', 'IT', 'LI',
  'LT', 'LU', 'LV', 'MC', 'MD', 'ME', 'MK', 'MT', 'NL', 'NO', 'PL', 'PT',
  'RO', 'RS', 'RU', 'SE', 'SI', 'SK', 'SM', 'UA', 'US', 'VA'
];

/** Country name in the given language, provided by the browser */
export function countryName(code: string | undefined, lang: string): string {
  if (!code) {
    return '';
  }
  return new Intl.DisplayNames([lang], { type: 'region' }).of(code) ?? code;
}

export function countryOptions(lang: string): { code: string; name: string }[] {
  return COUNTRY_CODES
    .map(code => ({ code, name: countryName(code, lang) }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));
}
