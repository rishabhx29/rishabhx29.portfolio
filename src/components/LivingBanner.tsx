import Image from "next/image";
import { BannerLoop } from "@/components/BannerLoop";

/**
 * One shared pixel-art banner for both themes.
 *
 * The static WebP is the LCP; the forward loop sits on top and is hidden for
 * reduced-motion users. Both are served at their native 800x200 size so the
 * pixels stay crisp without browser resampling.
 *
 * `fetchPriority="high"` is set explicitly: the image is `unoptimized`, so
 * next/image does not add the hint itself, and without it the browser
 * deprioritises the one image that decides LCP.
 */
export function LivingBanner() {
  const alt = "Pixel-art city skyline at dusk, rain falling over rooftops";

  return (
    <div className="absolute inset-0 h-full w-full overflow-hidden rounded-2xl bg-[#fbfaf9] dark:bg-[var(--surface-bg)]">
      <Image
        src="/banner-wide/city-wide-still.webp"
        alt={alt}
        fill
        priority
        fetchPriority="high"
        unoptimized
        sizes="800px"
        className="transform-none transition-none object-cover object-center"
      />
      <BannerLoop src="/banner-wide/city-wide-loop.webp" />
    </div>
  );
}
