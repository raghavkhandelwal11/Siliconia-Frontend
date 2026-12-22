// Product and review photos come in three smaller WebP copies next to the
// original (T9.4): products/a.jpg → products/a-480.webp. The widths match
// imaging.Widths in the backend, which answers with the original until a copy
// has been made.
export const IMAGE_WIDTHS = [160, 480, 960] as const;

const MEDIA = /^(.*\/api\/v1\/media\/.+)\.jpg$/;

/** The address of a smaller copy, or the address itself if it has none. */
export function sizedUrl(src: string, width: (typeof IMAGE_WIDTHS)[number]): string {
  const m = MEDIA.exec(src);
  return m ? `${m[1]}-${width}.webp` : src;
}

/** Every copy with its width, for the browser to choose from, plus the original if it is larger. */
export function srcSet(src: string, originalWidth = 0): string | undefined {
  if (!MEDIA.test(src)) return undefined;
  const all = IMAGE_WIDTHS.map((w) => `${sizedUrl(src, w)} ${w}w`);
  if (originalWidth > IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1]) all.push(`${src} ${originalWidth}w`);
  return all.join(", ");
}
