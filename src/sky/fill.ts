// src/sky/fill.ts
/**
 * sq-arch-day B1b — the hemisphere fill laws (the sun:fill ratio, the fill's shape and its
 * season ground class), extending DEC-035/041/043's fill behaviour with an E(h)-blended day
 * state. The night law is BIT-EXACT today's: every day term blends by the day factor E(h) —
 * the §8 day lightmap weight (lightmapWeights(elevation).day: exactly 0 at night and dusk,
 * 1.0 from +10°, ≈ 0.9 at the dec-noon h 6.6°) — so the night state vector (sun intensity,
 * hemi colours, hemi intensity) is unchanged by construction and the dusk rows hold.
 *
 * Laws, stated once (z/h = the §7 palette zenith/horizon; day = E(h)):
 *   fillZenithWeight(day)   = 0.25 + 0.35·day — night 0.25/0.75 as committed, day 0.60/0.40
 *                             (the Q3 pick: lum 0.39, the bluish shade)
 *   fillSkyColor(z, h, day) = w·z + (1−w)·h, w = fillZenithWeight(day) — UN-K'd: the winter
 *                             sky gain (DEC-043's snowSkyGain) multiplies the dome lookup and
 *                             the pane reflection only, never the fill (the Q9 pick)
 *   fillIntensity(day)      = 1 + (FILL_DAY_GAIN − 1)·day, FILL_DAY_GAIN = 4.5 (the Brief-5
 *                             pick: the shade:lit ≈ 1/6 law on a south white at june noon)
 *   fillGroundColor(cur, albedo, day) = per-channel lerp(cur, albedo, day): the committed
 *                             warmGround path at night, 0.5·seasonAlbedo at full day
 *   groundHalfAlbedo(wSnow, day) = mix(mix(FILL_GROUND_HALF_ASPHALT,
 *                             FILL_GROUND_HALF_ASPHALT_DAY, day), FILL_GROUND_HALF_SNOW,
 *                             wSnow) — HALF the ground's own albedo (june asphalt 0x3f3f3f
 *                             linear ≈ 0.0508 → the declared [0.025] triple, lifted to the
 *                             0x4f4f4f half [0.040] by day — sq-shadow-dirt R6, probe-gated;
 *                             DEC-033's snow × 0.5). The snow-slot mix (the wSnow law and the
 *                             snow endpoint) is untouched.
 *
 * Pure: no three, no DOM, no clock (the ground-snow precedent; node Vitest).
 */
import { AIR, type Rgb3 } from '../content/look';
import type { LinearRgb } from '../world/night-facade';

/** The night zenith weight — the committed fill split, bit-exact at E(h) = 0. */
export const FILL_ZENITH_NIGHT = 0.25;
/** The day gain over the night weight: 0.25 + 0.35 = 0.60/0.40 at full day (the Q3 pick). */
export const FILL_ZENITH_GAIN = 0.35;
/** The one fill gain at every hour (design-stuzha-light §3.5): π, so a matte surface
 * without direct sun cannot outshine the average air around it. */
export const FILL_DAY_GAIN: number = AIR.fill.dayGain;
/** Half the june asphalt albedo (0x3f3f3f → linear ≈ 0.0508, halved, rounded as declared). */
export const FILL_GROUND_HALF_ASPHALT: LinearRgb = [0.025, 0.025, 0.025];
/** sq-shadow-dirt R6 (probe-gated): the endpoint's day lift — 0.025 → 0.040 at full day,
 * half of the square's own 0x3f3f3f → 0x4f4f4f albedo law (0x4f4f4f linear ≈ 0.080). */
export const FILL_GROUND_HALF_ASPHALT_DAY: LinearRgb = [0.04, 0.04, 0.04];
/** The snow ground half-albedo at day = 1 — the light leaving the snow, from the look table. */
export const FILL_GROUND_HALF_SNOW: LinearRgb = AIR.fill.daySnowHalfAlbedo;

/** Endpoint-exact lerp: t === 0 returns a, t === 1 returns b, bit for bit. */
const lerp = (a: number, b: number, t: number): number => a * (1 - t) + b * t;

/** FILL_W_ZENITH(t) = 0.25 + 0.35·E(h) — the DEC-019-era split at E = 0, bit for bit. */
export function fillZenithWeight(day: number): number {
  return FILL_ZENITH_NIGHT + FILL_ZENITH_GAIN * day;
}

/** The hemisphere's sky colour: w·zenith + (1−w)·horizon — the un-K'd fill, by law. */
export function fillSkyColor(zenith: Rgb3, horizon: Rgb3, day: number): LinearRgb {
  const w = fillZenithWeight(day);
  const k = 1 - w;
  return [
    w * zenith[0] + k * horizon[0],
    w * zenith[1] + k * horizon[1],
    w * zenith[2] + k * horizon[2],
  ];
}

/** One fill gain at every hour. The parameter stays for callers. */
export function fillIntensity(_day: number): number {
  return FILL_DAY_GAIN;
}

/** Snow under a sunless sky returns a share of the light it receives. */
export function snowGroundNight(sky: LinearRgb): LinearRgb {
  const k = AIR.fill.nightSnowShare;
  return [k * sky[0], k * sky[1], k * sky[2]];
}

/** The season ground albedo's half: the asphalt endpoint lifts by day (R6, from the
 * immutable endpoints — never the previous frame's colour), then blends to the dec snow
 * by wSnow — the snow-slot mix untouched. */
export function groundHalfAlbedo(wSnow: number, day: number): LinearRgb {
  const asphalt: LinearRgb = [
    lerp(FILL_GROUND_HALF_ASPHALT[0], FILL_GROUND_HALF_ASPHALT_DAY[0], day),
    lerp(FILL_GROUND_HALF_ASPHALT[1], FILL_GROUND_HALF_ASPHALT_DAY[1], day),
    lerp(FILL_GROUND_HALF_ASPHALT[2], FILL_GROUND_HALF_ASPHALT_DAY[2], day),
  ];
  return [
    lerp(asphalt[0], FILL_GROUND_HALF_SNOW[0], wSnow),
    lerp(asphalt[1], FILL_GROUND_HALF_SNOW[1], wSnow),
    lerp(asphalt[2], FILL_GROUND_HALF_SNOW[2], wSnow),
  ];
}

/** The hemisphere's ground colour: today's warmGround result at night (E = 0, bit for bit),
 * 0.5·seasonAlbedo at full day — the per-channel endpoint-exact lerp. */
export function fillGroundColor(
  current: LinearRgb,
  seasonAlbedo: LinearRgb,
  day: number,
): LinearRgb {
  return [
    lerp(current[0], seasonAlbedo[0], day),
    lerp(current[1], seasonAlbedo[1], day),
    lerp(current[2], seasonAlbedo[2], day),
  ];
}
