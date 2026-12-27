// Haze — design-stuzha-light.md §5. Pure: no three.js import.
// Density follows the elevation law; hazeColor mirrors the installed AgX tone-mapping
// chunk (three r186) so fog mixed after tone mapping matches the dome's display colour.
import { AIR, type Rgb3 } from '../content/look';
import { emberWeight } from './appearance';
import { smootherstep } from './easing';

export type Mat3 = readonly [Rgb3, Rgb3, Rgb3]; // three columns, as printed in the GLSL chunk

const mul = (m: Mat3, v: Rgb3): [number, number, number] => [
  m[0][0] * v[0] + m[1][0] * v[1] + m[2][0] * v[2],
  m[0][1] * v[0] + m[1][1] * v[1] + m[2][1] * v[2],
  m[0][2] * v[0] + m[1][2] * v[1] + m[2][2] * v[2],
];

export const AGX_SRGB_TO_REC2020: Mat3 = [
  [0.6274, 0.0691, 0.0164],
  [0.3293, 0.9195, 0.088],
  [0.0433, 0.0113, 0.8956],
];
export const AGX_REC2020_TO_SRGB: Mat3 = [
  [1.6605, -0.1246, -0.0182],
  [-0.5876, 1.1329, -0.1006],
  [-0.0728, -0.0083, 1.1187],
];
export const AGX_INSET: Mat3 = [
  [0.856627153315983, 0.137318972929847, 0.11189821299995],
  [0.0951212405381588, 0.761241990602591, 0.0767994186031903],
  [0.0482516061458583, 0.101439036467562, 0.811302368396859],
];
export const AGX_OUTSET: Mat3 = [
  [1.1271005818144368, -0.1413297634984383, -0.14132976349843826],
  [-0.11060664309660323, 1.157823702216272, -0.11060664309660294],
  [-0.016493938717834573, -0.016493938717834257, 1.2519364065950405],
];
export const AGX_MIN_EV = -12.47393;
export const AGX_MAX_EV = 4.026069;
export const AGX_CONTRAST = [15.5, -40.14, 31.96, -6.868, 0.4298, 0.1191, -0.00232] as const;

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

/** FogExp2 density per metre from the light document's elevation law. */
export function hazeDensity(elevationDeg: number, dayWeight: number): number {
  if (!Number.isFinite(elevationDeg)) throw new RangeError('elevation must be finite');
  const d = AIR.hazeDensity;
  const a = smootherstep((elevationDeg + 18) / 11);
  const e = emberWeight(elevationDeg);
  const b = dayWeight;
  const mix = (x: number, y: number, t: number): number => x + (y - x) * t;
  return mix(mix(mix(d.night, d.whiteNight, a), d.dusk, e), d.noon, b);
}

/** AgX tone mapping in the installed chunk's order; result is display-linear RGB. */
export function agxDisplayLinear(rgb: Rgb3, exposure: number): Rgb3 {
  let c: Rgb3 = [rgb[0] * exposure, rgb[1] * exposure, rgb[2] * exposure];
  c = mul(AGX_SRGB_TO_REC2020, c);
  c = mul(AGX_INSET, c);
  c = [Math.max(c[0], 1e-10), Math.max(c[1], 1e-10), Math.max(c[2], 1e-10)];
  c = [Math.log2(c[0]), Math.log2(c[1]), Math.log2(c[2])];
  const span = AGX_MAX_EV - AGX_MIN_EV;
  c = [
    clamp01((c[0] - AGX_MIN_EV) / span),
    clamp01((c[1] - AGX_MIN_EV) / span),
    clamp01((c[2] - AGX_MIN_EV) / span),
  ];
  const [a6, a5, a4, a3, a2, a1, a0] = AGX_CONTRAST;
  const poly = (x: number): number => {
    const x2 = x * x;
    const x4 = x2 * x2;
    return a6 * x4 * x2 + a5 * x4 * x + a4 * x4 + a3 * x2 * x + a2 * x2 + a1 * x + a0;
  };
  c = [poly(c[0]), poly(c[1]), poly(c[2])];
  c = mul(AGX_OUTSET, c);
  c = [Math.max(0, c[0]) ** 2.2, Math.max(0, c[1]) ** 2.2, Math.max(0, c[2]) ** 2.2];
  c = mul(AGX_REC2020_TO_SRGB, c);
  return [clamp01(c[0]), clamp01(c[1]), clamp01(c[2])];
}

/** Fog colour: AgX(horizon × exposure) in display-linear RGB (upload encodes it). */
export function hazeColor(horizonRgb: Rgb3, exposure: number): Rgb3 {
  return agxDisplayLinear(horizonRgb, exposure);
}
