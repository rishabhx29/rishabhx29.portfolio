"use client";

import { InteractiveParticles } from "@/components/ui/interactive-particles";

/**
 * Dot-matrix RISHABH wordmark for the dark footer band. The background is
 * always dark, so the particle tint stays light in both themes rather than
 * fading into the page in light mode.
 */
export function RishabhParticles() {
  return (
    <InteractiveParticles
      src="/Rishabh.png"
      allowUpload={false}
      background="transparent"
      color="#f4f4f5"
      size={1.0}
      randomness={1.5}
      depth={2.0}
      touchRadius={0.25}
      threshold={34}
      maxDimension={1000}
      scaleMultiplier={1.15}
      className="h-full w-full"
    />
  );
}
