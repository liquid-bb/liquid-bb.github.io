// Shared colour helpers for the look-table checks. Tests only.
import * as THREE from 'three';

export type Rgb = readonly [number, number, number];

const REC709 = [0.2126, 0.7152, 0.0722] as const;

/** Linear luminance Y = 0.2126 R + 0.7152 G + 0.0722 B. */
export function luminance(rgb: Rgb): number {
  return REC709[0] * rgb[0] + REC709[1] * rgb[1] + REC709[2] * rgb[2];
}

/** sRGB 0xRRGGBB through THREE.Color into the working linear space. */
export function hexToLinear(hex: number): Rgb {
  const color = new THREE.Color(hex);
  return [color.r, color.g, color.b];
}

/** Linear red-to-blue ratio. */
export function redBlue(rgb: Rgb): number {
  return rgb[0] / rgb[2];
}
