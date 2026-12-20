import Image from "next/image";
import { LivingBannerScene } from "@/components/LivingBannerScene";

/**
 * Full-bleed living hero banner.
 *
 * Two lightweight painted watercolor skies (dusk & twilight night) give instant
 * LCP first paint and cross-fade cleanly on theme toggle. Layered directly
 * above them, `LivingBannerScene` renders a high-DPI living city diorama:
 * drifting clouds, distant ridges, sunlit/moonlit skyscrapers, an elevated
 * commuter train with glowing windows and headlight beam, birds/fireflies,
 * swaying rooftop greenery, warm fairy lights, and subtle shooting stars.
 */
export function LivingBanner() {
  return (
    <div className="absolute inset-0 h-full w-full overflow-hidden bg-[var(--page-bg)]">
      {/* Start fetching the active light-mode skyline matte in parallel with
          the sky backdrop instead of waiting for hydration + useEffect. */}
      <link
        rel="preload"
        as="image"
        href="/banner-living/skyline-dusk.webp"
        type="image/webp"
        fetchPriority="high"
      />
      <Image
        src="/banner-living/sky-dusk.webp"
        alt="Illustrated city skyline at golden-hour dusk with drifting clouds, distant hills, and a glowing commuter train"
        fill
        priority
        fetchPriority="high"
        unoptimized
        sizes="100vw"
        className="pointer-events-none object-cover object-[50%_62%] opacity-100 transition-opacity duration-700 ease-in-out motion-reduce:transition-none dark:opacity-0"
      />
      <Image
        src="/banner-living/sky-night.webp"
        alt=""
        aria-hidden="true"
        fill
        loading="lazy"
        decoding="async"
        unoptimized
        sizes="100vw"
        className="pointer-events-none object-cover object-[50%_60%] opacity-0 transition-opacity duration-700 ease-in-out motion-reduce:transition-none dark:opacity-100"
      />
      <LivingBannerScene />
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
