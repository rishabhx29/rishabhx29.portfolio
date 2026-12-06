import Image from "next/image";
import { BannerLoop } from "@/components/BannerLoop";

/**
 * Full-bleed pixel banner for the home hero.
 *
 * The static WebP is the LCP; the forward loop sits on top and is hidden for
 * reduced-motion users. The same artwork is treated differently per theme:
 * light keeps it bright and airy, dark dims and cools it into a night scene.
 * A gradient fades the bottom edge into the page canvas, so no card or border
 * is needed around the artwork.
 */
const IMAGE_TREATMENT =
  "brightness-[1.12] saturate-[1.05] contrast-[0.95] dark:brightness-[0.42] dark:saturate-[0.72] dark:hue-rotate-[18deg] dark:contrast-[1.05]";

export function LivingBanner() {
  const alt = "Pixel-art city skyline at dusk, rain falling over rooftops";

  return (
    <div className="absolute inset-0 h-full w-full overflow-hidden bg-[var(--page-bg)]">
      <Image
        src="/banner-wide/city-wide-still.webp"
        alt={alt}
        fill
        priority
        fetchPriority="high"
        unoptimized
        sizes="100vw"
        className={`transform-none transition-none object-cover object-center ${IMAGE_TREATMENT}`}
      />
      <BannerLoop
        src="/banner-wide/city-wide-loop.webp"
        className={IMAGE_TREATMENT}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--page-bg)]"
      />
    </div>
  );
}
