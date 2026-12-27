// Immutable Phase 0 configuration — src/content/sky-time.ts
// Contract: docs/design-sky-time.md §3, §7. No three.js imports, no clock
// reads, no browser globals; importable from node tests as-is.
// Sky/air look values live in src/content/look.ts; the old exports keep their names.

import { AIR, type Rgb3, SKY } from './look';

export type { Rgb3 } from './look';

export const SITE = {
  latitudeDeg: 59.9398,
  longitudeDeg: 30.3146,
  timeZoneLabel: 'Europe/Moscow',
  utcOffsetMinutes: 180,
} as const;

export const TIME = {
  minEpochMs: -2177452800000,
  maxEpochMsExclusive: 4102444800000,
  minuteMs: 60000,
  scrubRadiusMs: 86400000,
  liveSamplePeriodMs: 1000,
  maxFragmentLength: 4096,
  maxAtLength: 64,
} as const;

export const EXPOSURE = AIR.exposure;

export const BLEND = {
  nightEndDeg: -8,
  duskStartDeg: -7,
  duskEndDeg: -4,
  dayStartDeg: 10,
} as const;

export const ARRIVAL = {
  titleHoldMs: 240,
  massingFadeMs: 600,
} as const;

export const DETERMINISTIC_SEED = 0x5a494d4e;

export const SKY_RESERVATION = {
  drawCalls: 1,
  triangles: 1,
  customShaderMaterials: 1,
  ownedTextureBytes: 0,
} as const;

// Scene-linear sky palette (not sRGB hex) — design-sky-time.md §7.
export const PALETTE: Readonly<Record<keyof typeof SKY.palette, Rgb3>> = SKY.palette;

export const DAYLIGHT_SUN_INTENSITY_MAX: number = SKY.sun.intensityMax;

export const SUN_COLOR: Rgb3 = SKY.sun.color;
