// Shared dome port for the STUZHA light-law tests. Mirrors the quoted part of
// SKY_FRAGMENT_SHADER (src/sky/rig.ts) — v0/vDay mix, horizon factor, glow and aureole —
// without the moon or stars. Tests only.
import type { Rgb3 } from '../../src/content/look';
import type { SkySample } from '../../src/sky/appearance';
import { smootherstep } from '../../src/sky/easing';
import {
  AUREOLE_POW,
  aureoleTerm,
  DOME_KNEE_DAY,
  horizonSunFactor,
  SKY_FRAGMENT_SHADER,
} from '../../src/sky/rig';

export type Vec3 = readonly [number, number, number];

function assertPortAnchors(): void {
  if (!SKY_FRAGMENT_SHADER.includes('float band = d.y / 0.22;')) {
    throw new Error('dome port: shader lost the band line "float band = d.y / 0.22;"');
  }
  if (
    !SKY_FRAGMENT_SHADER.includes(
      'vec3 sky = mix(base + aureoleTermG( sunFacing, uDay ), uWarm, uGlow * g);',
    )
  ) {
    throw new Error('dome port: shader lost the uGlow * g mix line');
  }
  if (AUREOLE_POW !== 64 || DOME_KNEE_DAY !== 1.08) {
    throw new Error('dome port: rig constants moved');
  }
}

const mix3 = (a: Rgb3, b: Rgb3, k: number): [number, number, number] => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
];

/** Scene-linear dome radiance at unit direction d, without moon or stars. */
export function domeRgb(sample: SkySample, d: Vec3): Rgb3 {
  assertPortAnchors();
  const { atmosphere, lightmaps, horizonSunDirection, sunDirection } = sample;
  const day = lightmaps.day;
  const v0 = smootherstep((d[1] + 0.08) / 1.08);
  const vDay = smootherstep((d[1] + 0.08) / DOME_KNEE_DAY);
  const v = v0 + (vDay - v0) * day;

  const hzLen = Math.max(Math.hypot(d[0], d[2]), 1e-4);
  const hzFacing = Math.max(
    (d[0] / hzLen) * horizonSunDirection[0] + (d[2] / hzLen) * horizonSunDirection[2],
    0,
  );
  const gain = horizonSunFactor(hzFacing, day);
  const hz: Rgb3 = [
    atmosphere.horizonRgb[0] * gain,
    atmosphere.horizonRgb[1] * gain,
    atmosphere.horizonRgb[2] * gain,
  ];
  const base = mix3(hz, atmosphere.zenithRgb, v);

  const band = d[1] / 0.22;
  const facing = Math.max(
    d[0] * horizonSunDirection[0] + d[1] * horizonSunDirection[1] + d[2] * horizonSunDirection[2],
    0,
  );
  const facing2 = facing * facing;
  const g = Math.exp(-band * band) * facing2 * facing2 * facing2;
  const sunFacing = Math.max(
    d[0] * sunDirection[0] + d[1] * sunDirection[1] + d[2] * sunDirection[2],
    0,
  );
  const aur = aureoleTerm(sunFacing, day);
  const withAureole: Rgb3 = [base[0] + aur[0], base[1] + aur[1], base[2] + aur[2]];
  return mix3(withAureole, atmosphere.glowRgb, atmosphere.glowStrength * g);
}

/** Unit view direction with horizontal azimuth (24, −230) and the given d_y. */
export function railDirection(dy: number): Vec3 {
  const hLen = Math.hypot(24, -230);
  const s = Math.sqrt(1 - dy * dy);
  return [(24 / hLen) * s, dy, (-230 / hLen) * s];
}
