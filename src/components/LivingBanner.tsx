import Image from "next/image";
import { BannerParallax } from "@/components/BannerParallax";
import { LivingBannerRuntime } from "@/components/LivingBannerRuntime";

/**
 * Full-bleed living hero banner.
 *
 * The dusk watercolor is the LCP still: it ships in the static HTML and
 * paints before any client JS. Night sky + the Canvas 2D diorama hydrate
 * after idle time so they never compete with first paint or TBT.
 */
export function LivingBanner() {
  return (
    <div className="absolute inset-0 h-full w-full overflow-hidden bg-[var(--page-bg)]">
      <BannerParallax>
        <Image
          src="/banner-living/sky-dusk.webp"
          alt="Illustrated city skyline at golden-hour dusk with drifting clouds, distant hills, and a glowing commuter train"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          quality={75}
          className="pointer-events-none object-cover object-[50%_62%] opacity-100 transition-opacity duration-700 ease-in-out motion-reduce:transition-none dark:opacity-0"
        />
        <LivingBannerRuntime />
      </BannerParallax>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, transparent 0%, transparent 58%, color-mix(in srgb, var(--page-bg) 28%, transparent) 72%, color-mix(in srgb, var(--page-bg) 76%, transparent) 88%, var(--page-bg) 100%)",
        }}
      />
    </div>
  );
}
