// Card 3b-law — Reading A of docs/design-stuzha-light.md §7: stone darker than air, computed
// from the real host pipeline (no haze, no moon in Reading A), with per-light diagnostics so
// an F1 night-fill break is readable from one run.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { DRESSING_HEX } from '../src/procedural/facade-builder';
import { type SkySample, sampleSky } from '../src/sky/appearance';
import { RAD } from '../src/sky/easing';
import {
  fillGroundColor,
  fillIntensity,
  fillSkyColor,
  groundHalfAlbedo,
  snowGroundNight,
} from '../src/sky/fill';
import { lightmapWeights } from '../src/sky/lightmap-weights';
import { GROUND_WARM_SHARE, WINDOW_WARM_LINEAR, warmGround } from '../src/world/night-facade';
import { snowWeight } from '../src/world/snow-season';
import { applySolarLight, createSquareNight, solarLightValues } from '../src/world/square-night';
import { hexToLinear, luminance, type Rgb } from './helpers/color';
import { domeRgb, railDirection } from './helpers/dome';

const NOON = 1774001160000;
const DUSK = 1774024800000;
const NIGHT = 1774044360000;
const WHITE_NIGHT = 1782079200000;
const DEC_NOON = Date.UTC(2026, 11, 21, 10, 0, 0);
const JUNE_NOON = Date.UTC(2026, 5, 21, 10, 0, 0);

const elevationDegOf = (s: SkySample): number =>
  (Math.asin(Math.max(-1, Math.min(1, s.sunDirection[1]))) * 180) / Math.PI;

type Lit = Readonly<{
  sample: SkySample;
  hemi: THREE.HemisphereLight;
  fill: THREE.HemisphereLight;
  sun: THREE.DirectionalLight;
  solar: ReturnType<typeof solarLightValues>;
  hemiEv: number;
  nightFillEv: number;
  sunEv: number;
  moonEv: number;
}>;

function colorY(color: THREE.Color): number {
  return luminance([color.r, color.g, color.b] as Rgb);
}

function litSquare(epochMs: number): Lit {
  const sample = sampleSky(epochMs);
  const hemi = new THREE.HemisphereLight(0x000000, 0x000000, 1);
  const sun = new THREE.DirectionalLight(0xffffff, 0);
  const { zenithRgb: z, horizonRgb: horizon } = sample.atmosphere;
  const day = sample.lightmaps.day;
  const skyFill = fillSkyColor(z, horizon, day);
  hemi.color.setRGB(skyFill[0], skyFill[1], skyFill[2]);
  hemi.intensity = fillIntensity(day);
  const wSnow = snowWeight(epochMs);
  const wNight = lightmapWeights(elevationDegOf(sample)).nightChandeliers;
  const wWarm = wNight * GROUND_WARM_SHARE;
  hemi.groundColor.setRGB(
    ...fillGroundColor(
      warmGround(snowGroundNight(skyFill), WINDOW_WARM_LINEAR, wWarm),
      groundHalfAlbedo(wSnow, day),
      day,
    ),
  );

  const solar = solarLightValues(sample, 1, 1);
  applySolarLight(solar, sun);
  const root = new THREE.Group();
  const squareNight = createSquareNight(root);
  squareNight.apply(sample, hemi, sun, 1);
  const fill = root.children.find(
    (child): child is THREE.HemisphereLight =>
      (child as THREE.HemisphereLight).isHemisphereLight === true,
  );
  if (!fill) throw new Error('square night fill not found');

  const hemiEv = hemi.intensity * (colorY(hemi.color) + colorY(hemi.groundColor)) * 0.5;
  const nightFillEv = fill.intensity * (colorY(fill.color) + colorY(fill.groundColor)) * 0.5;
  const h = sample.solar.elevationDeg;
  const sunEv =
    h > 0 ? sample.atmosphere.sunIntensity * luminance(solar.colorRgb) * Math.cos(h * RAD) : 0;
  const moonEv =
    sample.night.wMoonLight > 0
      ? sun.intensity * colorY(sun.color) * Math.max(0, Math.cos(sample.lunar.elevationDeg * RAD))
      : 0;

  return { sample, hemi, fill, sun, solar, hemiEv, nightFillEv, sunEv, moonEv };
}

const DRESSING_Y = luminance(hexToLinear(DRESSING_HEX));

function readingRatio(
  lit: Lit,
  dy: number,
): {
  ratio: number;
  dressingY: number;
  airY: number;
} {
  const d = railDirection(dy);
  const airY = luminance(domeRgb(lit.sample, d));
  const dressingY = (DRESSING_Y * (lit.hemiEv + lit.nightFillEv + lit.sunEv)) / Math.PI;
  return { ratio: dressingY / airY, dressingY, airY };
}

function details(
  name: string,
  lit: Lit,
  dy: number,
  result: ReturnType<typeof readingRatio>,
): string {
  return [
    `${name} d_y=${dy}`,
    `R=${result.ratio.toFixed(4)}`,
    `Y(dressing)=${result.dressingY.toFixed(6)} Y(air)=${result.airY.toFixed(6)}`,
    `hemisphere E_v=${lit.hemiEv.toFixed(5)}`,
    `night fill E_v=${lit.nightFillEv.toFixed(5)}`,
    `sun E_v=${lit.sunEv.toFixed(5)}`,
    `moon share=${lit.moonEv.toFixed(5)}`,
  ].join(' · ');
}

describe('Reading A — stone darker than air (design-stuzha-light §7)', () => {
  it('the December and June noon guard epochs match the document elevations (±0.2°)', () => {
    const dec = sampleSky(DEC_NOON);
    const june = sampleSky(JUNE_NOON);
    expect(dec.solar.elevationDeg).toBeGreaterThan(6.6 - 0.2);
    expect(dec.solar.elevationDeg).toBeLessThan(6.6 + 0.2);
    expect(june.solar.elevationDeg).toBeGreaterThan(53.5 - 0.2);
    expect(june.solar.elevationDeg).toBeLessThan(53.5 + 0.2);
  });

  const cases: ReadonlyArray<readonly [string, number, number]> = [
    ['noon', NOON, 0.4],
    ['dusk', DUSK, 0.3],
    ['night', NIGHT, 0.45],
    ['white night', WHITE_NIGHT, 0.2],
    ['December noon', DEC_NOON, 0.4],
    ['June noon', JUNE_NOON, 0.4],
  ];

  for (const [name, epoch, limit] of cases) {
    it(`${name}: R ≤ ${limit} at d_y = 0.10`, () => {
      const lit = litSquare(epoch);
      const result = readingRatio(lit, 0.1);
      const message = details(name, lit, 0.1, result);
      if (name === 'night') console.log(message);
      expect(result.ratio, message).toBeLessThanOrEqual(limit);
    });
  }

  for (const [name, epoch] of [
    ['noon', NOON],
    ['dusk', DUSK],
    ['night', NIGHT],
    ['white night', WHITE_NIGHT],
  ] as const) {
    it(`${name}: looking up d_y = 0.573 stays R ≤ 0.70`, () => {
      const lit = litSquare(epoch);
      const result = readingRatio(lit, 0.573);
      const message = details(name, lit, 0.573, result);
      if (name === 'night') console.log(message);
      expect(result.ratio, message).toBeLessThanOrEqual(0.7);
    });
  }
});
