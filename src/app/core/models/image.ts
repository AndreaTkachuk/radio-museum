/**
 * Asks Cloudinary for a resized and compressed copy of a photo.
 * The uploaded original stays untouched. Other URLs are returned as they are.
 */
export function imageUrl(url: string, width: number): string {
  return url?.replace(
    /(res\.cloudinary\.com\/[^/]+\/image\/upload)\//,
    `$1/f_auto,q_auto,c_limit,w_${width}/`
  );
}

/** Several widths, so the browser picks the one that fits the screen */
export function imageSrcset(url: string, widths = [400, 800, 1200]): string {
  return widths.map(width => `${imageUrl(url, width)} ${width}w`).join(', ');
}
