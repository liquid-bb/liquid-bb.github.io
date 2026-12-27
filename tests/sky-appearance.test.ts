// tests/sky-appearance.test.ts
/**
 * sq-fix-improve R2 (the low-sun warm key — creative's DEC-056 proposal): the ruling's five
 * pinned lowSunMix values. The law is pure (src/sky/appearance.ts, three-free); main.ts
 * consumes it as the warm sun endpoint's elevation key. h 6.6° → 0.12, 16° → 0.75, ≥ 25°
 * exactly 1, ≤ 0° exactly 0. The review fix (FIX 6): the two ≈ pins carry explicit absolute
 * errors (± 0.01), not toBeCloseTo digit counts.
 */
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/content/look';
import { PALETTE } from '../src/content/sky-time';
import { atmosphereForElevation, emberWeight, lowSunMix } from '../src/sky/appearance';

describe('lowSunMix (sq-fix-improve R2 — the five ruled values)', () => {
  it('is exactly 0 below the ramp (the night/twilight floor)', () => {
    expect(lowSunMix(-5)).toBe(0);
  });

  it('is ≈ 0.12 ± 0.01 at the dec 6.6° sun', () => {
    expect(Math.abs(lowSunMix(6.6) - 0.12)).toBeLessThanOrEqual(0.01);
  });

  it('is ≈ 0.75 ± 0.01 at 16°', () => {
    expect(Math.abs(lowSunMix(16) - 0.75)).toBeLessThanOrEqual(0.01);
  });

  it('is exactly 1 at the 25° ramp top', () => {
    expect(lowSunMix(25)).toBe(1);
  });

  it('holds exactly 1 above the ramp (51°)', () => {
    expect(lowSunMix(51)).toBe(1);
  });
});

describe('emberWeight (card 2b)', () => {
  it('is 0 at white night, about 0.995 at dusk, and 1 from −4° upward', () => {
    expect(emberWeight(-6.6)).toBe(0);
    expect(Math.abs(emberWeight(-4.2) - 0.995)).toBeLessThanOrEqual(0.001);
    expect(emberWeight(-4)).toBe(1);
    expect(emberWeight(10)).toBe(1);
  });
});

describe('atmosphereForElevation — the base palette (card 2a)', () => {
  it('deep night horizon is nightHorizonFactor × the night palette', () => {
    const night = atmosphereForElevation(-20);
    for (let c = 0; c < 3; c += 1) {
      expect(night.zenithRgb[c]).toBeCloseTo(PALETTE.night[c] ?? 0, 12);
      expect(night.horizonRgb[c]).toBeCloseTo(SKY.nightHorizonFactor * (PALETTE.night[c] ?? 0), 12);
    }
  });

  it('full day reads the pale pewter palette', () => {
    const day = atmosphereForElevation(20);
    for (let c = 0; c < 3; c += 1) {
      expect(day.zenithRgb[c]).toBeCloseTo(PALETTE.dayZenith[c] ?? 0, 12);
      expect(day.horizonRgb[c]).toBeCloseTo(PALETTE.dayHorizon[c] ?? 0, 12);
    }
  });
});
