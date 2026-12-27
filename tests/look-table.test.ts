// tests/look-table.test.ts — the S1 look table source and value pins.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LIGHT_STATES } from '../src/content/lightmap-look';
import { AIR, FLAME, INTERIOR_ROOMS, SKY, STONE } from '../src/content/look';
import { DAYLIGHT_SUN_INTENSITY_MAX, EXPOSURE, PALETTE, SUN_COLOR } from '../src/content/sky-time';
import { SNOW_ALBEDO_LINEAR } from '../src/world/snow-season';
import { hexToLinear, luminance, redBlue } from './helpers/color';

const stripComments = (raw: string): string =>
  raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');

describe('look.ts — data only', () => {
  const source = readFileSync('src/content/look.ts', 'utf8');

  it('imports nothing and has no require()', () => {
    const code = stripComments(source);
    expect(code).not.toMatch(/\bimport\b/);
    expect(code).not.toMatch(/\bexport\s+[^;\n]*\bfrom\b/);
    expect(code).not.toMatch(/\brequire\s*\(/);
  });

  it('the old sky-time exports are the table objects', () => {
    expect(PALETTE).toBe(SKY.palette);
    expect(EXPOSURE).toBe(AIR.exposure);
    expect(SUN_COLOR).toBe(SKY.sun.color);
    expect(DAYLIGHT_SUN_INTENSITY_MAX).toBe(SKY.sun.intensityMax);
  });
});

describe('SKY — cards 2a, 2b, 3a', () => {
  it('pins the base palette and night horizon factor (card 2a)', () => {
    expect(SKY.palette).toMatchObject({
      night: [0.006, 0.009, 0.014],
      twilightZenith: [0.016, 0.024, 0.038],
      dayZenith: [0.105, 0.117, 0.128],
      dayHorizon: [0.3, 0.32, 0.32],
      warmHorizon: [0.3, 0.17, 0.07],
    });
    expect(SKY.nightHorizonFactor).toBe(3);
  });

  it('pins the pale horizon and ember ramp (card 2b)', () => {
    expect(SKY.palette.paleHorizon).toEqual([0.2, 0.215, 0.205]);
    expect(SKY.ember).toEqual({ offsetDeg: 6.5, spanDeg: 2.5 });
  });

  it('pins the sun and exposure values; both sun colours R/B ≤ 1.05 (card 3a)', () => {
    expect(SKY.sun).toEqual({
      intensityMax: 0.7,
      color: [0.93, 0.97, 1.0],
      lowColor: [0.94, 0.92, 0.9],
    });
    expect(AIR.exposure).toEqual({
      lowElevationDeg: -6.6,
      highElevationDeg: 15,
      low: 0.55,
      high: 0.8,
    });
    expect(redBlue(SKY.sun.color)).toBeLessThanOrEqual(1.05);
    expect(redBlue(SKY.sun.lowColor)).toBeLessThanOrEqual(1.05);
  });
});

describe('AIR — cards 3b, 4a', () => {
  it('pins fill and haze density (cards 3b, 4a)', () => {
    expect(AIR.fill).toEqual({
      dayGain: 3.14,
      daySnowHalfAlbedo: [0.165, 0.175, 0.185],
      nightSnowShare: 0.86,
    });
    expect(AIR.hazeDensity).toEqual({
      noon: 0.0023,
      dusk: 0.0026,
      night: 0.0028,
      whiteNight: 0.0018,
    });
  });
});

describe('FLAME — cards 7a, 7c', () => {
  it('pins the window split, salt and colour', () => {
    expect(FLAME.color).toBe(0xffb45e);
    expect(FLAME.windows.split).toEqual({ dark: 0.94, dim: 0.045, bright: 0.015 });
    expect(FLAME.windows.salt).toBe('stuzha:');
    expect(FLAME.windows.groundWarmShare).toBe(0);
  });

  it('pins the lamp spill peak (card 7c)', () => {
    expect(FLAME.lamp.spillPeak).toBe(0.7);
  });

  it('the warm tint equals linear FLAME_HEX within .001', () => {
    const lit = hexToLinear(FLAME.color);
    for (let c = 0; c < 3; c += 1) {
      expect(Math.abs((FLAME.windows.warm[c] ?? 0) - (lit[c] ?? 0))).toBeLessThan(0.001);
    }
  });
});

describe('STONE — cards 5a, 5b, 5c, 6', () => {
  it('pins the facade palette and frost (card 5a)', () => {
    expect(STONE.facade).toEqual({
      dressing: 0x8f8b80,
      wall: 0x3d4a45,
      recess: 0x1a1d22,
      gold: 0x6f6444,
      paleStone: 0x7d786c,
      patina: 0x34453f,
    });
    expect(STONE.frost).toBe(0xb9c4c8);
  });

  it('pins the column granite and bronze; granite R/B ≤ 1.5 (card 5b)', () => {
    expect(STONE.column).toEqual({
      granite: [0.135, 0.105, 0.095],
      bronze: [0.036, 0.052, 0.046],
    });
    expect(redBlue(STONE.column.granite)).toBeLessThanOrEqual(1.5);
  });

  it('pins the HQ values, R/B ≤ 1.6 and the full luminance order (cards 5c, 6)', () => {
    expect(STONE.headquarters).toEqual({
      wall: 0x524f43,
      roof: [0.032, 0.038, 0.04],
      reveal: [0.014, 0.015, 0.017],
    });
    expect(STONE.trampledSnow).toEqual([0.4, 0.42, 0.45]);
    expect(redBlue(hexToLinear(STONE.headquarters.wall))).toBeLessThanOrEqual(1.6);
    const order = {
      recess: luminance(hexToLinear(STONE.facade.recess)),
      roof: luminance(STONE.headquarters.roof),
      wall: luminance(hexToLinear(STONE.facade.wall)),
      granite: luminance(STONE.column.granite),
      dressing: luminance(hexToLinear(STONE.facade.dressing)),
      trampledSnow: luminance(STONE.trampledSnow),
      frost: luminance(hexToLinear(STONE.frost)),
      freshSnow: luminance(SNOW_ALBEDO_LINEAR),
    };
    const keys = Object.keys(order) as Array<keyof typeof order>;
    for (let i = 1; i < keys.length; i += 1) {
      const previous = order[keys[i - 1] as keyof typeof order];
      const current = order[keys[i] as keyof typeof order];
      expect(current, `${keys[i - 1]} < ${keys[i]}`).toBeGreaterThan(previous);
    }
  });

  it('facade luminance ratios, brightness ceiling, warmth and the foot rime mix (card 5a)', () => {
    const y = (hex: number): number => luminance(hexToLinear(hex));
    const dressing = hexToLinear(STONE.facade.dressing);
    const wallLum = y(STONE.facade.wall);
    const dressLum = y(STONE.facade.dressing);
    expect(dressLum / wallLum).toBeGreaterThanOrEqual(3.8);
    expect(dressLum / wallLum).toBeLessThanOrEqual(4.6);
    expect(wallLum / y(STONE.facade.recess)).toBeGreaterThanOrEqual(4.5);
    for (const [name, hex] of Object.entries(STONE.facade)) {
      expect(y(hex as number), name).toBeLessThanOrEqual(0.3);
    }
    expect(redBlue(hexToLinear(STONE.facade.gold))).toBeLessThanOrEqual(3.0);
    expect(redBlue(dressing)).toBeLessThanOrEqual(1.3);
    const frost = hexToLinear(STONE.frost);
    const rime: [number, number, number] = [
      0.9 * dressing[0] + 0.1 * frost[0],
      0.9 * dressing[1] + 0.1 * frost[1],
      0.9 * dressing[2] + 0.1 * frost[2],
    ];
    expect(luminance(rime)).toBeLessThanOrEqual(0.3);
  });
});

describe('INTERIOR_ROOMS — card 8', () => {
  const manifests = {
    'rastrelli-gallery': { day: 0.8, dusk: 0.8, nightChandeliers: 0.8 },
    jordan: { day: 0.45, dusk: 0.35, nightChandeliers: 4 },
    'military-gallery': { day: 1.5, dusk: 0.15, nightChandeliers: 0.3 },
  } as const;

  it('state keys equal LIGHT_STATES and room keys are active registry ids', () => {
    expect(Object.keys(INTERIOR_ROOMS).sort()).toEqual(Object.keys(manifests).sort());
    for (const row of Object.values(INTERIOR_ROOMS)) {
      for (const states of [row.gain, ...Object.values(row.emissiveScale)]) {
        expect(Object.keys(states).sort()).toEqual([...LIGHT_STATES].sort());
      }
    }
  });

  it('manifest intensity × gain falls day > dusk > night with the expected results', () => {
    const expected = {
      'rastrelli-gallery': { day: 0.6, dusk: 0.36, nightChandeliers: 0.176 },
      jordan: { day: 0.45, dusk: 0.2625, nightChandeliers: 0.18 },
      'military-gallery': { day: 0.9, dusk: 0.24, nightChandeliers: 0.135 },
    } as const;
    for (const room of Object.keys(manifests) as Array<keyof typeof manifests>) {
      const w = manifests[room];
      const g = INTERIOR_ROOMS[room].gain;
      const eff = {
        day: w.day * g.day,
        dusk: w.dusk * g.dusk,
        nightChandeliers: w.nightChandeliers * g.nightChandeliers,
      };
      expect(eff.day).toBeCloseTo(expected[room].day, 12);
      expect(eff.dusk).toBeCloseTo(expected[room].dusk, 12);
      expect(eff.nightChandeliers).toBeCloseTo(expected[room].nightChandeliers, 12);
      expect(eff.day).toBeGreaterThan(eff.dusk);
      expect(eff.dusk).toBeGreaterThan(eff.nightChandeliers);
    }
  });

  it('every fixture row is zero in every state', () => {
    const zero = { day: 0, dusk: 0, nightChandeliers: 0 };
    expect(INTERIOR_ROOMS['rastrelli-gallery'].emissiveScale.sconce_glow).toEqual(zero);
    expect(INTERIOR_ROOMS['rastrelli-gallery'].emissiveScale.stairlight).toEqual(zero);
    expect(INTERIOR_ROOMS.jordan.emissiveScale.sconce_glow).toEqual(zero);
    expect(INTERIOR_ROOMS.jordan.emissiveScale.chandelier_glow).toEqual(zero);
    expect(INTERIOR_ROOMS['military-gallery'].emissiveScale.MG_candle).toEqual(zero);
  });

  it('helpers: luminance, hexToLinear and redBlue agree with the stone facts', () => {
    expect(luminance(hexToLinear(0x8f8b80))).toBeCloseTo(0.259, 2);
    expect(redBlue(hexToLinear(0x8f8b80))).toBeCloseTo(1.272, 2);
    expect(luminance([1, 1, 1])).toBeCloseTo(1, 12);
  });
});
