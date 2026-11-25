// Home cinema is always mounted. Only real layout/input capabilities choose
// the existing variants; the OS motion preference is not a scene condition.
export const homeMotionPolicy = {
  media: {
    desktop: "(min-width: 64rem) and (min-height: 38rem) and (hover: hover) and (pointer: fine)",
    narrow: "(max-width: 43rem)",
  },
  stairRoomRem: 35,
  resizeQuietMs: 180,
  // Shorter touch travel, not a different timeline. Keep the desktop pacing.
  compactTravel: {
    stairs: (height: number) => Math.min(height * .42, 390),
    serviceCard: (height: number) => Math.min(height * .29, 255),
    technology: (height: number) => Math.max(1150, Math.min(1440, height * 1.50)),
    process: (height: number) => Math.max(1380, Math.min(1780, height * 1.92)),
    decision: (height: number) => Math.max(620, Math.min(900, height * .93)),
  },
  lenis: { respectReducedMotion: false },
} as const;
