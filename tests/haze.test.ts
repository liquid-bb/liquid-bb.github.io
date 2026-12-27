// Cards 4a-model, 4a-wire and 4b-seam: haze density, AgX port, chunk order contract,
// host wiring, horizon colour seam, ground reach and the material fog list.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { CAMERA_VFOV_DEG } from '../src/camera/portrait-frame';
import { sampleSky } from '../src/sky/appearance';
import { RAD } from '../src/sky/easing';
import {
  AGX_CONTRAST,
  AGX_INSET,
  AGX_MAX_EV,
  AGX_MIN_EV,
  AGX_OUTSET,
  AGX_REC2020_TO_SRGB,
  AGX_SRGB_TO_REC2020,
  agxDisplayLinear,
  hazeColor,
  hazeDensity,
  type Mat3,
} from '../src/sky/haze';
import { lightmapWeights } from '../src/sky/lightmap-weights';
import { createSkyRig } from '../src/sky/rig';
import { GROUND_PLANE_SIZE_M } from '../src/world/paving';
import { domeRgb } from './helpers/dome';

const NOON = 1774001160000;
const DUSK = 1774024800000;
const NIGHT = 1774044360000;
const WHITE_NIGHT = 1782079200000;

const srgbEncode = (linear: readonly number[]): number[] =>
  linear.map((c) => {
    const v = Math.min(1, Math.max(0, c));
    return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
  });

describe('haze density — design-stuzha-light §5.1', () => {
  it('pins the four times within .00002', () => {
    const expected: Array<[number, number]> = [
      [NOON, 0.0023],
      [DUSK, 0.0026],
      [NIGHT, 0.0028],
      [WHITE_NIGHT, 0.0018],
    ];
    for (const [epoch, want] of expected) {
      const sample = sampleSky(epoch);
      const got = hazeDensity(sample.solar.elevationDeg, sample.lightmaps.day);
      expect(Math.abs(got - want), `${epoch} got ${got}`).toBeLessThanOrEqual(0.00002);
    }
  });

  it('ranges from .0018 to .0028 over −50° to +60°', () => {
    let min = Infinity;
    let max = -Infinity;
    for (let h = -50; h <= 60; h += 0.5) {
      const d = hazeDensity(h, lightmapWeights(h).day);
      min = Math.min(min, d);
      max = Math.max(max, d);
    }
    expect(min).toBeCloseTo(0.0018, 6);
    expect(max).toBeCloseTo(0.0028, 6);
  });

  it('changes by at most .0001 over one minute through June and December days', () => {
    for (const dayStart of [Date.UTC(2026, 5, 21, 0), Date.UTC(2026, 11, 21, 0)]) {
      let previous: number | null = null;
      for (let minute = 0; minute < 24 * 60; minute += 1) {
        const sample = sampleSky(dayStart + minute * 60_000);
        const d = hazeDensity(sample.solar.elevationDeg, sample.lightmaps.day);
        if (previous !== null) {
          expect(Math.abs(d - previous), `minute ${minute}`).toBeLessThanOrEqual(0.0001);
        }
        previous = d;
      }
    }
  });

  it('rejects a non-finite elevation', () => {
    expect(() => hazeDensity(Number.NaN, 0)).toThrow(RangeError);
    expect(() => hazeDensity(Number.POSITIVE_INFINITY, 1)).toThrow(RangeError);
  });
});

describe('AgX display-linear port — installed three.js chunk', () => {
  const raw = THREE.ShaderChunk.tonemapping_pars_fragment;
  const chunk = raw.replace(/-\s+/g, '-');

  const parseMat = (name: string): Mat3 => {
    const match = new RegExp(`const mat3 ${name} = mat3\\(([\\s\\S]*?)\\);`).exec(chunk);
    if (!match?.[1]) throw new Error(`missing ${name}`);
    const vecs = [...match[1].matchAll(/vec3\(([^)]*)\)/g)].map((m) =>
      (m[1] ?? '').split(',').map((value) => Number(value.trim())),
    );
    if (
      vecs.length !== 3 ||
      vecs.some((v) => v.length !== 3 || v.some((x) => !Number.isFinite(x)))
    ) {
      throw new Error(`bad ${name}: ${match[1]}`);
    }
    return vecs as unknown as Mat3;
  };

  it('parses the four matrices and EV limits from the chunk and matches exported constants', () => {
    const matrices: Array<[string, Mat3]> = [
      ['AGX_SRGB_TO_REC2020', AGX_SRGB_TO_REC2020],
      ['AGX_REC2020_TO_SRGB', AGX_REC2020_TO_SRGB],
      ['AGX_INSET', AGX_INSET],
      ['AGX_OUTSET', AGX_OUTSET],
    ];
    const chunkNames: Record<string, string> = {
      AGX_SRGB_TO_REC2020: 'LINEAR_SRGB_TO_LINEAR_REC2020',
      AGX_REC2020_TO_SRGB: 'LINEAR_REC2020_TO_LINEAR_SRGB',
      AGX_INSET: 'AgXInsetMatrix',
      AGX_OUTSET: 'AgXOutsetMatrix',
    };
    for (const [key, exported] of matrices) {
      const parsed = parseMat(chunkNames[key]!);
      for (let col = 0; col < 3; col += 1) {
        for (let row = 0; row < 3; row += 1) {
          expect(parsed[col]![row], `${key}[${col}][${row}]`).toBeCloseTo(
            exported[col]![row] ?? NaN,
            12,
          );
        }
      }
    }
    const minMatch = /const float AgxMinEv = ([^;]+);/.exec(chunk);
    const maxMatch = /const float AgxMaxEv = ([^;]+);/.exec(chunk);
    expect(Number(minMatch?.[1])).toBeCloseTo(AGX_MIN_EV, 12);
    expect(Number(maxMatch?.[1])).toBeCloseTo(AGX_MAX_EV, 12);
  });

  it('parses the contrast polynomial and matches AGX_CONTRAST', () => {
    const fn = /vec3 agxDefaultContrastApprox\( vec3 x \) \{([\s\S]*?)\n\}/.exec(chunk);
    if (!fn?.[1]) throw new Error('missing agxDefaultContrastApprox');
    const body = fn[1].replace(/\s+/g, '');
    const at = body.indexOf('return');
    if (at < 0) throw new Error('contrast polynomial has no return');
    const ret = body.slice(at + 'return'.length);
    // The polynomial is written as signed terms in descending powers of x:
    // +15.5*x4*x2 -40.14*x4*x +31.96*x4 -6.868*x2*x +0.4298*x2 +0.1191*x -0.00232
    const terms = ret.split(/(?=[+-])/).filter((term) => term.length > 0);
    const coefficients = terms.map((term) => Number(/^([+-]?\d+(?:\.\d+)?)/.exec(term)?.[1]));
    expect(coefficients).toEqual([...AGX_CONTRAST]);
  });

  it('black stays near black, neutral grey stays neutral within .002, output rises with exposure', () => {
    const black = agxDisplayLinear([0, 0, 0], 1);
    expect(Math.max(...black)).toBeLessThan(1e-6);
    for (const exposure of [0.55, 0.8, 1.5]) {
      const grey = agxDisplayLinear([0.18, 0.18, 0.18], exposure);
      expect(Math.abs(grey[0] - grey[1])).toBeLessThanOrEqual(0.002);
      expect(Math.abs(grey[1] - grey[2])).toBeLessThanOrEqual(0.002);
    }
    const low = agxDisplayLinear([0.18, 0.18, 0.18], 0.55)[1];
    const high = agxDisplayLinear([0.18, 0.18, 0.18], 1.0)[1];
    expect(high).toBeGreaterThan(low);
  });
});

describe('order contract — fog mixes after tone mapping and output encoding', () => {
  it('lambert, physical and basic have tonemapping < colorspace < fog', () => {
    for (const name of ['lambert', 'physical', 'basic'] as const) {
      const src = THREE.ShaderLib[name].fragmentShader;
      const tone = src.indexOf('#include <tonemapping_fragment>');
      const color = src.indexOf('#include <colorspace_fragment>');
      const fog = src.indexOf('#include <fog_fragment>');
      expect(tone, `${name} tonemapping`).toBeGreaterThan(-1);
      expect(color, `${name} colorspace`).toBeGreaterThan(-1);
      expect(fog, `${name} fog`).toBeGreaterThan(-1);
      expect(tone, `${name} tone<color`).toBeLessThan(color);
      expect(color, `${name} color<fog`).toBeLessThan(fog);
    }
  });
});

describe('haze wiring — src/main.ts', () => {
  const main = readFileSync('src/main.ts', 'utf8');

  it('creates exactly one FogExp2 once on the scene and never nulls it', () => {
    expect((main.match(/new THREE\.FogExp2\(/g) ?? []).length).toBe(1);
    expect(main).toContain('scene.fog = haze;');
    expect(main).not.toContain('scene.fog = null');
    expect(main).toContain(
      'haze.color.setRGB(...hazeColor(atmosphere.horizonRgb, sample.exposure));',
    );
    expect(main).toContain(
      'haze.density = hazeOutdoors ? hazeDensity(elevationDegOf(sample), day) : 0;',
    );
  });

  it('sets hazeOutdoors = true before applyEpoch in the square branch and zeroes density indoors', () => {
    const squareStart = main.indexOf("if (to === 'square')");
    const roomStart = main.indexOf('} else if (to !== null)');
    expect(squareStart).toBeGreaterThan(-1);
    expect(roomStart).toBeGreaterThan(squareStart);
    const square = main.slice(squareStart, roomStart);
    const flagAt = square.indexOf('hazeOutdoors = true;');
    const applyAt = square.indexOf('applyEpoch(epochMs)');
    expect(flagAt).toBeGreaterThan(-1);
    expect(applyAt).toBeGreaterThan(flagAt);
    const room = main.slice(roomStart, main.indexOf('};', roomStart));
    expect(room).toContain('hazeOutdoors = false;');
    expect(room).toContain('haze.density = 0;');
  });
});

describe('horizon seam — hazeColor matches the dome at d_y = 0 away from the glow', () => {
  it('stays within 2/255 per channel at all four times', () => {
    for (const epoch of [NOON, DUSK, NIGHT, WHITE_NIGHT]) {
      const sample = sampleSky(epoch);
      const hs = sample.horizonSunDirection;
      const d: readonly [number, number, number] = [-hs[0], 0, -hs[2]];
      const sky = agxDisplayLinear(domeRgb(sample, d), sample.exposure);
      const fog = hazeColor(sample.atmosphere.horizonRgb, sample.exposure);
      const skySrgb = srgbEncode(sky);
      const fogSrgb = srgbEncode(fog);
      for (let c = 0; c < 3; c += 1) {
        expect(
          Math.abs((skySrgb[c] ?? 0) - (fogSrgb[c] ?? 0)),
          `epoch ${epoch} channel ${c}`,
        ).toBeLessThanOrEqual(2 / 255 + 1e-9);
      }
    }
  });
});

describe('ground reach — card 4b', () => {
  it('covers the white-night 825 m depth at the 16:9 half field of view', () => {
    const halfH = Math.atan(Math.tan((CAMERA_VFOV_DEG / 2) * RAD) * (16 / 9));
    const reach = GROUND_PLANE_SIZE_M / 2 - 230;
    expect(GROUND_PLANE_SIZE_M).toBe(3000);
    expect(reach).toBeGreaterThanOrEqual(825 / Math.cos(halfH));
  });
});

describe('material fog list', () => {
  it('stock materials default fog on; SkyDome, dim/bright panes and window spill set it off', () => {
    expect(new THREE.MeshLambertMaterial().fog).toBe(true);
    expect(new THREE.MeshStandardMaterial().fog).toBe(true);
    expect(new THREE.MeshBasicMaterial().fog).toBe(true);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 2000);
    const rig = createSkyRig(scene, camera);
    try {
      expect((rig.mesh.material as THREE.ShaderMaterial).fog).toBe(false);
      if (scene.fog) expect(scene.fog).toBeInstanceOf(THREE.FogExp2);
    } finally {
      rig.dispose();
    }
    expect(readFileSync('src/procedural/night-lattice.ts', 'utf8')).toContain(
      "material.fog = level === 'dark';",
    );
    expect(readFileSync('src/procedural/window-spill.ts', 'utf8')).toContain('fog: false,');
    // Every exterior onBeforeCompile patch leaves the stock fog include and does not write
    // gl_FragColor after it.
    for (const file of [
      'src/procedural/ground-snow.ts',
      'src/procedural/facade-builder.ts',
      'src/procedural/night-lattice.ts',
      'src/procedural/throat.ts',
      'src/procedural/column.ts',
      'src/world/sun-receiver.ts',
    ]) {
      const src = readFileSync(file, 'utf8');
      expect(src, `${file} drops fog_fragment`).not.toMatch(/replace\([^)]*fog_fragment/);
      expect(src, `${file} writes gl_FragColor`).not.toContain('gl_FragColor');
    }
  });
});
