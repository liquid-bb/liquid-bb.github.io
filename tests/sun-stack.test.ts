// tests/sun-stack.test.ts
/**
 * sq-arch-day B1a/B1b — the sun/sky stack's pins. The host wiring (the renderer's shadow
 * enable, the sun rig's shadow fit, the applyEpoch writes) is pinned by the established
 * main.ts source scan; the laws themselves are the pure modules. The night state vector is
 * a COMPUTED expectation (the current laws' values at a night instant), never a snapshot.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AIR } from '../src/content/look';
import { DAYLIGHT_SUN_INTENSITY_MAX, PALETTE, SUN_COLOR } from '../src/content/sky-time';
import { TIERS } from '../src/engine/tier';
import { SUN_LOW_RGB, sampleSky } from '../src/sky/appearance';
import {
  FILL_DAY_GAIN,
  FILL_GROUND_HALF_ASPHALT,
  FILL_GROUND_HALF_ASPHALT_DAY,
  FILL_GROUND_HALF_SNOW,
  fillGroundColor,
  fillIntensity,
  fillSkyColor,
  fillZenithWeight,
  groundHalfAlbedo,
  snowGroundNight,
} from '../src/sky/fill';
import { lightmapWeights, sunLightIntensity } from '../src/sky/lightmap-weights';
import { SUN_SHADOW_FIT } from '../src/world/column';
import { WINDOW_WARM_LINEAR, warmGround } from '../src/world/night-facade';
import { snowSkyGain, snowWeight } from '../src/world/snow-season';

describe('B1a — the renderer shadow enable (the main.ts law scan)', () => {
  const main = readFileSync('src/main.ts', 'utf8');

  it('enables the shadow map once, PCF (r186 removed PCFSoft), at renderer creation before the tier rows', () => {
    expect(main).toContain('renderer.shadowMap.enabled = true;');
    // The review's readout: PCFSoftShadowMap warned and reset to PCF on the FIRST shadow
    // pass (three r186 removed it) — the code carries the filter that actually renders.
    expect(main).toContain('renderer.shadowMap.type = THREE.PCFShadowMap;');
    expect(main).not.toContain('PCFSoftShadowMap');
    // Once at creation: the enable lines precede the tier's mapSize application site.
    // sq-t0-residue R5: the mapSize site resolves by the GPU class (the row / the sm= arm).
    const enabledAt = main.indexOf('renderer.shadowMap.enabled = true;');
    const tierAt = main.indexOf('sun.shadow.mapSize.set(mapSize, mapSize);');
    expect(enabledAt).toBeGreaterThan(-1);
    expect(tierAt).toBeGreaterThan(enabledAt);
  });

  it('keeps the fit, the tier sizes and the bias; the normalBias moves to 0.05', () => {
    // sq-shadow-dirt R3: the receiver bias re-picks to −0.00003 (0.063 m along the light)
    // once R1's caster-side polygon offset carries the slope error.
    expect(main).toContain('sun.shadow.bias = -0.00003;');
    expect(main).toContain('sun.shadow.normalBias = 0.05;');
    expect(main).not.toContain('sun.shadow.normalBias = 0.25');
    expect(SUN_SHADOW_FIT.left).toBe(-130);
    expect(SUN_SHADOW_FIT.right).toBe(130);
    // sq-t0-residue R5: t0's row carries 4096 behind the GPU-class clamp (Apple), t1 stays
    // on the §11 2048, t2 keeps 4096 — resolveShadowMapSize pins in tests/tier.test.ts.
    expect(TIERS.t0.shadowMapSize).toBe(4096);
    expect(TIERS.t1.shadowMapSize).toBe(2048);
    expect(TIERS.t2.shadowMapSize).toBe(4096);
  });

  it('the ground receives; the sun and only the sun casts; castShadow never toggles', () => {
    expect(main).toContain('ground.receiveShadow = true;');
    expect(main).toContain('sun.castShadow = true;');
    // The B1a(2) fade replaces the toggle: no E-driven castShadow write exists. The scan
    // extracts every assignment's RHS and asserts each one is the literal true (a
    // lookahead-after-backtrackable-\s* would match any value, so the check is positive).
    const castShadowAssigns = main.match(/sun\.castShadow\s*=\s*[^;\n]+/g) ?? [];
    expect(castShadowAssigns.length).toBeGreaterThan(0);
    for (const assign of castShadowAssigns) {
      expect(assign).toMatch(/=\s*true\b/);
    }
    // The hemisphere is the only other light and it casts nothing.
    expect(main).toContain('new THREE.HemisphereLight');
    expect(main).not.toContain('hemi.castShadow');
    // The fade site: the shadow's strength rides E(h) in applyEpoch — sq-shadow-dirt R4
    // saturates it (0 at day = 0, full from day = 0.25). sq-t0-residue R2: the sitting arm
    // si=0 multiplies the law by shadowGain — 1 in every shipped path, so the goldens read
    // the value bit-identical. sq-night-law FIX 1: the four writes live in square-night.ts's
    // pure solarLightValues (the room-entry restore replays the same function).
    expect(readFileSync('src/world/square-night.ts', 'utf8')).toContain(
      'shadowIntensity: Math.min(1, 4 * day) * shadowGain,',
    );
    // sq-t0-residue R2→R4: the caster slope offset rides the tier — settleTier assigns the
    // shared depth material's factor per settle (t0 1.4, t1/t2 1.4 — the rows tier.test.ts
    // pins; the singleton's units stay 4, untouched since shadow-dirt R1).
    expect(main).toContain(
      'SUN_DEPTH_MATERIAL.polygonOffsetFactor = next.shadowDepthOffsetFactor;',
    );
    // sq-t0-residue R3: the shadowless flip stays wired (shadowPasses 0 skips the pass — no
    // tier ships it since R4). R4: the sun receiver variant patches the receiving materials
    // per settle — the row's mode (t0 'plane'), the sk arm overrides after the settle.
    expect(main).toContain('const shadowOn = next.shadowPasses > 0;');
    expect(main).toContain('renderer.shadowMap.enabled = shadowOn;');
    expect(main).toContain('sunReceiverMode = next.sunReceiverMode;');
    expect(main).toContain('applySunReceiver(scene, sunReceiverMode, shadowFlip);');
    // sq-t0-residue R5: the GPU-class clamp + the caster gate + the arm overrides — the map
    // size resolves (4096 on Apple, 2048 elsewhere; the sm= arm past the clamp) and the gate
    // sweeps after the receiver sweep (the ruling's order).
    expect(main).toContain(
      'shadowMapSizeOverride ?? resolveShadowMapSize(next.shadowMapSize, gpuRendererString)',
    );
    expect(main).toContain('applyCasterGate(scene, minProud);');
  });
});

describe('B1b — the sun level and temperature', () => {
  it('sets the day peak to 0.7 with the SAME h-curve shape', () => {
    expect(DAYLIGHT_SUN_INTENSITY_MAX).toBe(0.7);
    // The shape law is smootherstep(h/10) × the peak — pinned at the curve's own stations.
    expect(sunLightIntensity(0)).toBe(0);
    expect(sunLightIntensity(5)).toBeCloseTo(0.7 * 0.5, 9); // smootherstep(0.5) = 0.5
    expect(sunLightIntensity(10)).toBeCloseTo(0.7, 9);
    const juneNoon = sampleSky(Date.UTC(2026, 5, 21, 12));
    expect(juneNoon.lightmaps.day).toBe(1); // E(h) saturates at june noon
    expect(sunLightIntensity(juneNoon.solar.elevationDeg)).toBeCloseTo(0.7, 2);
  });

  it('is the cool linear [0.93, 0.97, 1.0], day-lerped from the white legacy sun', () => {
    expect(SUN_COLOR[0]).toBeCloseTo(0.93, 12);
    expect(SUN_COLOR[1]).toBeCloseTo(0.97, 12);
    expect(SUN_COLOR[2]).toBe(1);
    expect(mainContainsSunColor()).toBe(true);
  });

  it('both sun colours keep R/B ≤ 1.05 (law 2: no warm daylight)', () => {
    expect(SUN_COLOR[0] / SUN_COLOR[2]).toBeLessThanOrEqual(1.05);
    expect(SUN_LOW_RGB[0] / SUN_LOW_RGB[2]).toBeLessThanOrEqual(1.05);
    expect(SUN_LOW_RGB).toEqual([0.94, 0.92, 0.9]);
  });

  function mainContainsSunColor(): boolean {
    // The review's P1 (the night identity): applyEpoch lerps the white legacy sun toward
    // SUN_COLOR by E(h) — at day = 0 the light is the pre-round white bit for bit.
    // sq-fix-improve R2: the warm endpoint keys on elevation. sq-night-law FIX 1: the
    // arithmetic lives in square-night.ts's pure solarLightValues (THREE's lerp orders kept).
    const night = readFileSync('src/world/square-night.ts', 'utf8');
    return (
      night.includes('const warmMix = lowSunMix(elevationDeg);') &&
      night.includes('SUN_COLOR[0] * warmMix + SUN_LOW_RGB[0] * (1 - warmMix),') &&
      night.includes('1 * (1 - day) + warm[0] * day,') &&
      readFileSync('src/main.ts', 'utf8').includes("import { TIME } from './content/sky-time';")
    );
  }
});

describe('B1b — the fill (weights, intensity, ground class)', () => {
  it('weights: night 0.25/0.75 exactly, day 0.60/0.40', () => {
    expect(fillZenithWeight(0)).toBe(0.25);
    expect(fillZenithWeight(1)).toBeCloseTo(0.6, 12);
  });

  it('intensity: one gain 3.14 at every hour (FILL_DAY_GAIN 3.14)', () => {
    expect(fillIntensity(0)).toBe(3.14);
    expect(fillIntensity(0.5)).toBe(3.14);
    expect(fillIntensity(1)).toBe(3.14);
    expect(FILL_DAY_GAIN).toBe(3.14);
  });

  it('the night fill colour is the baseline law bit-exactly (0.25·z + 0.75·h)', () => {
    const night = sampleSky(Date.UTC(2026, 11, 21, 18)); // dec night: h ≈ −20°
    expect(night.lightmaps.day).toBe(0);
    const z = night.atmosphere.zenithRgb;
    const h = night.atmosphere.horizonRgb;
    const baseline = [
      0.25 * z[0] + 0.75 * h[0],
      0.25 * z[1] + 0.75 * h[1],
      0.25 * z[2] + 0.75 * h[2],
    ] as const;
    const fill = fillSkyColor(z, h, night.lightmaps.day);
    expect(fill[0]).toBe(baseline[0]);
    expect(fill[1]).toBe(baseline[1]);
    expect(fill[2]).toBe(baseline[2]);
  });

  it("the day fill is the un-K'd 0.60/0.40 blend of the §7 palette", () => {
    const fill = fillSkyColor(PALETTE.dayZenith, PALETTE.dayHorizon, 1);
    for (let c = 0; c < 3; c += 1) {
      expect(fill[c]).toBeCloseTo(
        0.6 * (PALETTE.dayZenith[c] ?? 0) + 0.4 * (PALETTE.dayHorizon[c] ?? 0),
        12,
      );
    }
  });

  it('the winter K never touches the fill (it rides the dome and the pane only)', () => {
    // Snow is permanent and K = 1 year-round — the fill law still has no K input: the
    // fill equals the inline un-K'd restatement bit-exactly.
    expect(snowSkyGain(1, 0)).toBe(1);
    const decNoon = sampleSky(Date.UTC(2026, 11, 21, 10));
    const z = decNoon.atmosphere.zenithRgb;
    const h = decNoon.atmosphere.horizonRgb;
    const day = decNoon.lightmaps.day;
    const w = fillZenithWeight(day);
    const inline = [
      w * z[0] + (1 - w) * h[0],
      w * z[1] + (1 - w) * h[1],
      w * z[2] + (1 - w) * h[2],
    ] as const;
    const fill = fillSkyColor(z, h, day);
    expect(fill[0]).toBe(inline[0]);
    expect(fill[1]).toBe(inline[1]);
    expect(fill[2]).toBe(inline[2]);
  });

  it("the ground class: today's warmGround path at night, half the season albedo at day", () => {
    // sq-shadow-dirt R6 (probe-gated): the asphalt endpoint lifts by day — night keeps the
    // committed 0.025 bit for bit, full day reaches the 0x4f4f4f half (0.040); the snow
    // endpoint and the wSnow mix are untouched.
    expect(FILL_GROUND_HALF_ASPHALT).toEqual([0.025, 0.025, 0.025]);
    expect(FILL_GROUND_HALF_ASPHALT_DAY).toEqual([0.04, 0.04, 0.04]);
    expect(FILL_GROUND_HALF_SNOW).toEqual([0.165, 0.175, 0.185]);
    expect(FILL_GROUND_HALF_SNOW).toBe(AIR.fill.daySnowHalfAlbedo);
    expect(groundHalfAlbedo(0, 0)).toEqual(FILL_GROUND_HALF_ASPHALT);
    expect(groundHalfAlbedo(0, 1)).toEqual(FILL_GROUND_HALF_ASPHALT_DAY);
    expect(groundHalfAlbedo(1, 1)).toEqual(FILL_GROUND_HALF_SNOW);
    expect(groundHalfAlbedo(1, 1)).toEqual(AIR.fill.daySnowHalfAlbedo);
    const night = sampleSky(Date.UTC(2026, 11, 21, 18));
    const wSnow = snowWeight(Date.UTC(2026, 11, 21, 18));
    const z = night.atmosphere.zenithRgb;
    const h = night.atmosphere.horizonRgb;
    const skyFill = fillSkyColor(z, h, night.lightmaps.day);
    const snow = snowGroundNight(skyFill);
    const share = AIR.fill.nightSnowShare;
    for (let c = 0; c < 3; c += 1) {
      expect(snow[c]).toBe(share * (skyFill[c] ?? 0));
    }
    const today = warmGround(snow, WINDOW_WARM_LINEAR, 0);
    const ground = fillGroundColor(
      today,
      groundHalfAlbedo(wSnow, night.lightmaps.day),
      night.lightmaps.day,
    );
    expect(ground[0]).toBe(today[0]);
    expect(ground[1]).toBe(today[1]);
    expect(ground[2]).toBe(today[2]);
  });
});

describe('lightmapWeights — the frozen blend boundaries (card 3a pin)', () => {
  it('matches the values recorded before the sun/exposure change', () => {
    expect(lightmapWeights(-8)).toEqual({ day: 0, dusk: 0, nightChandeliers: 1 });
    expect(lightmapWeights(-4)).toEqual({ day: 0, dusk: 1, nightChandeliers: 0 });
    const atZero = lightmapWeights(0);
    expect(atZero.day).toBeCloseTo(0.144701612423395, 12);
    expect(atZero.dusk).toBeCloseTo(0.855298387576605, 12);
    expect(atZero.nightChandeliers).toBe(0);
    expect(lightmapWeights(10)).toEqual({ day: 1, dusk: 0, nightChandeliers: 0 });
  });
});
