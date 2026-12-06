import React from "react";

interface IllustrationProps {
  className?: string;
}

/**
 * Hand-drawn editorial illustration of the numeral "1" paired with a guava-colored balloon
 * tied by a gentle looping string, with tiny ink sparkles.
 */
export function OneWithBalloonIllustration({ className = "w-28 h-28" }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 148 136"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle decorative dots & star */}
      <path
        d="M20 34L22.2 39.8L28 42L22.2 44.2L20 50L17.8 44.2L12 42L17.8 39.8L20 34Z"
        fill="var(--theme-accent)"
        fillOpacity="0.85"
      />
      <circle cx="129" cy="24" r="2.6" fill="var(--theme-ink)" fillOpacity="0.35" />
      <circle cx="136" cy="36" r="1.6" fill="var(--theme-accent)" fillOpacity="0.65" />
      <circle cx="24" cy="96" r="2" fill="var(--theme-ink)" fillOpacity="0.28" />

      {/* Hand-drawn balloon string looping gently around the numeral 1 */}
      <path
        d="M99 67C97 79 88 86 81 95C76 101 79 111 85 117C90 122 86 128 80 130"
        stroke="var(--theme-ink)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="1 0"
        opacity="0.7"
      />

      {/* Balloon knot */}
      <path
        d="M96.5 64.5L101.8 64.5L99.2 68.5Z"
        fill="var(--theme-balloon-fill)"
        stroke="var(--theme-ink)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Hand-drawn balloon body */}
      <path
        d="M100 16C85.5 16 76 28.5 77.2 43.2C78.2 55 88.8 64.2 99.2 64.5C110.2 64.8 121.6 55.4 122.8 42.4C124.1 28 114.4 16 100 16Z"
        fill="var(--theme-balloon-fill)"
      />
      {/* Organic hand-inked outline slightly offset for storybook print feel */}
      <path
        d="M99.4 15.2C84.8 15.6 75.4 28.4 76.8 43.4C77.9 55.2 88.6 64.4 99.1 64.7C110.3 65 121.8 55.4 122.9 42.1C124.1 27.6 114.2 14.8 99.4 15.2Z"
        stroke="var(--theme-ink)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Soft specular highlight inside balloon */}
      <path
        d="M87.5 27.5C84.6 31.8 83.8 37.5 85 42.6"
        stroke="var(--theme-balloon-highlight)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="88.5" cy="48.5" r="1.6" fill="var(--theme-balloon-highlight)" />

      {/* Editorial serif-inspired hand-crafted numeral "1" */}
      <path
        d="M44 43.5C50.5 41.2 56.8 36.2 60.5 29.5H65.5V104.5H77.5V112H42.5V104.5H54.5V46.2L44 49.5V43.5Z"
        fill="var(--theme-ink)"
      />
      {/* Subtle inner accent line on the numeral 1 */}
      <path
        d="M59.5 39V101"
        stroke="var(--theme-paper)"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.35"
      />
      {/* Little celebratory confetti arc under the 1 */}
      <path
        d="M35 121C49 117.5 64 117.5 78 121"
        stroke="var(--theme-accent)"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}

/**
 * Delicate horizontal storybook divider with a tiny hand-drawn diamond flourish.
 */
export function StorybookDivider({ className = "w-full" }: IllustrationProps) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-[var(--theme-line)]" />
      <svg width="24" height="12" viewBox="0 0 24 12" fill="none">
        <path
          d="M12 1.5L14.5 6L12 10.5L9.5 6L12 1.5Z"
          fill="var(--theme-accent)"
          fillOpacity="0.85"
        />
        <circle cx="3" cy="6" r="1.3" fill="var(--theme-ink)" fillOpacity="0.35" />
        <circle cx="21" cy="6" r="1.3" fill="var(--theme-ink)" fillOpacity="0.35" />
      </svg>
      <span className="h-px flex-1 bg-[var(--theme-line)]" />
    </div>
  );
}

/**
 * Illustrated keepsake emblem shown on the cover when the family chooses not to include photos.
 */
export function PhotoFreeEmblem({ className = "w-full" }: IllustrationProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-[var(--theme-line)] bg-[var(--theme-paper-warm)]/65 px-6 py-8 text-center ${className}`}
      aria-hidden="true"
    >
      <svg width="72" height="56" viewBox="0 0 72 56" fill="none">
        <path
          d="M36 48C36 48 22 41 10 43V11C22 9 36 16 36 16C36 16 50 9 62 11V43C50 41 36 48 36 48Z"
          fill="var(--theme-paper-card)"
          stroke="var(--theme-ink)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M36 16V48" stroke="var(--theme-ink)" strokeWidth="1.4" strokeOpacity="0.5" />
        <path
          d="M18 21C23 20.5 28 22 31 23.5M18 28C23 27.5 28 29 31 30.5M54 21C49 20.5 44 22 41 23.5M54 28C49 27.5 44 29 41 30.5"
          stroke="var(--theme-ink)"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeOpacity="0.45"
        />
        <path
          d="M36 4L37.5 8L41.5 9.5L37.5 11L36 15L34.5 11L30.5 9.5L34.5 8L36 4Z"
          fill="var(--theme-accent)"
        />
      </svg>
      <p className="mt-3 font-display text-sm tracking-wide text-[var(--theme-ink-muted)]">
        Edição ilustrada · Primeiro capítulo
      </p>
    </div>
  );
}
