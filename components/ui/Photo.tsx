import { sizedUrl, srcSet } from "@/lib/images";

/**
 * A product or review photo in the size it is shown at. `sizes` says how wide
 * that is ("56px", "(min-width: 1024px) 23vw, 46vw"); the browser then
 * downloads the smallest copy that is sharp enough. Plain <img>, not
 * next/image: the copies already exist, so nothing needs resizing per visit.
 */
export function Photo({
  src,
  alt,
  sizes,
  className,
  style,
  priority = false,
  originalWidth = 0,
}: {
  src: string;
  /** The product name, or "" when the photo adds nothing to the text beside it. */
  alt: string;
  sizes: string;
  className?: string;
  style?: React.CSSProperties;
  /** The page's main photo: load it first instead of when scrolled to. */
  priority?: boolean;
  /** Also offer the original, this many pixels wide (for zooming). */
  originalWidth?: number;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- see above
    <img
      src={sizedUrl(src, 480)}
      srcSet={srcSet(src, originalWidth)}
      sizes={sizes}
      alt={alt}
      loading={priority ? undefined : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={className}
      style={style}
    />
  );
}
