// tests/lightmap-look.test.ts
// §5 look law content table: INTERIOR_LOOK_GAIN covers exactly the interior rooms, every state
// entry finite and > 0; LIGHT_STATES is the ordered §4 triple. Pure module, pure test.
import { describe, expect, it } from 'vitest';
import {
  INTERIOR_EMISSIVE_SCALE,
  INTERIOR_LOOK_GAIN,
  LIGHT_STATES,
} from '../src/content/lightmap-look';
import { INTERIOR_ROOMS } from '../src/content/look';

const INTERIOR_ROOMS_IDS = ['jordan', 'rastrelli-gallery', 'st-george'] as const;

describe('LIGHT_STATES', () => {
  it('is exactly day, dusk, nightChandeliers in that order', () => {
    expect([...LIGHT_STATES]).toEqual(['day', 'dusk', 'nightChandeliers']);
  });
});

describe('INTERIOR_LOOK_GAIN', () => {
  it('covers every interior room id (the Record keys on the registry union)', () => {
    expect(Object.keys(INTERIOR_LOOK_GAIN).sort()).toEqual(
      [...INTERIOR_ROOMS_IDS, 'military-gallery'].sort(),
    );
  });
  it('the three active rooms read the look table by reference', () => {
    for (const room of ['rastrelli-gallery', 'jordan', 'military-gallery'] as const) {
      expect(INTERIOR_LOOK_GAIN[room]).toBe(INTERIOR_ROOMS[room].gain);
    }
  });
  it('pins the STUZHA rows and the manifest white-point products', () => {
    expect(INTERIOR_LOOK_GAIN['rastrelli-gallery']).toEqual({
      day: 0.75,
      dusk: 0.45,
      nightChandeliers: 0.22,
    });
    expect(INTERIOR_LOOK_GAIN.jordan).toEqual({
      day: 1.0,
      dusk: 0.75,
      nightChandeliers: 0.045,
    });
    expect(INTERIOR_LOOK_GAIN['military-gallery']).toEqual({
      day: 0.6,
      dusk: 1.6,
      nightChandeliers: 0.45,
    });
    const whitePoints = {
      'rastrelli-gallery': { day: 0.8, dusk: 0.8, nightChandeliers: 0.8 },
      jordan: { day: 0.45, dusk: 0.35, nightChandeliers: 4 },
      'military-gallery': { day: 1.5, dusk: 0.15, nightChandeliers: 0.3 },
    } as const;
    const expected = {
      'rastrelli-gallery': { day: 0.6, dusk: 0.36, nightChandeliers: 0.176 },
      jordan: { day: 0.45, dusk: 0.2625, nightChandeliers: 0.18 },
      'military-gallery': { day: 0.9, dusk: 0.24, nightChandeliers: 0.135 },
    } as const;
    for (const room of Object.keys(whitePoints) as Array<keyof typeof whitePoints>) {
      const row = INTERIOR_LOOK_GAIN[room];
      const wp = whitePoints[room];
      for (const state of LIGHT_STATES) {
        expect(wp[state] * row[state], `${room}.${state}`).toBeCloseTo(expected[room][state], 12);
      }
      expect(wp.day * row.day).toBeGreaterThan(wp.dusk * row.dusk);
      expect(wp.dusk * row.dusk).toBeGreaterThan(wp.nightChandeliers * row.nightChandeliers);
    }
  });
  it('every state entry is a finite positive number', () => {
    for (const room of [...INTERIOR_ROOMS_IDS, 'military-gallery'] as const) {
      const row = INTERIOR_LOOK_GAIN[room];
      expect(Object.keys(row).sort()).toEqual([...LIGHT_STATES].sort());
      for (const state of LIGHT_STATES) {
        const gain = row[state];
        expect(Number.isFinite(gain), `${room}.${state} finite`).toBe(true);
        expect(gain, `${room}.${state} > 0`).toBeGreaterThan(0);
      }
    }
  });
});

describe('INTERIOR_EMISSIVE_SCALE', () => {
  it('the three active rooms read the look table by reference', () => {
    for (const room of ['rastrelli-gallery', 'jordan', 'military-gallery'] as const) {
      expect(INTERIOR_EMISSIVE_SCALE[room]).toBe(INTERIOR_ROOMS[room].emissiveScale);
    }
  });

  it('pins the rastrelli-gallery rows', () => {
    const row = INTERIOR_EMISSIVE_SCALE['rastrelli-gallery'];
    expect(row?.pane).toEqual({ day: 0.55, dusk: 0.18, nightChandeliers: 0.04 });
    expect(row?.sconce_glow).toEqual({ day: 0, dusk: 0, nightChandeliers: 0 });
    expect(row?.stairlight).toEqual({ day: 0, dusk: 0, nightChandeliers: 0 });
  });

  it('pins the jordan rows', () => {
    const row = INTERIOR_EMISSIVE_SCALE.jordan;
    expect(row?.pane).toEqual({ day: 0.32, dusk: 0.14, nightChandeliers: 0.04 });
    expect(row?.sconce_glow).toEqual({ day: 0, dusk: 0, nightChandeliers: 0 });
    expect(row?.chandelier_glow).toEqual({ day: 0, dusk: 0, nightChandeliers: 0 });
  });

  it('pins the military-gallery rows', () => {
    const row = INTERIOR_EMISSIVE_SCALE['military-gallery'];
    expect(row?.MG_glass).toEqual({ day: 0.65, dusk: 0.22, nightChandeliers: 0.05 });
    expect(row?.MG_candle).toEqual({ day: 0, dusk: 0, nightChandeliers: 0 });
  });

  it('pins the retired st-george literal row', () => {
    const row = INTERIOR_EMISSIVE_SCALE['st-george'];
    expect(row?.['chandelier-flame']).toEqual({ day: 0, dusk: 0.8, nightChandeliers: 1.6 });
    expect(row?.['window-light']).toEqual({ day: 4, dusk: 0.5, nightChandeliers: 0.18 });
  });

  it('every row is explicit in every state, no material inherits a default', () => {
    for (const row of Object.values(INTERIOR_EMISSIVE_SCALE)) {
      for (const [material, states] of Object.entries(row ?? {})) {
        expect(Object.keys(states).sort(), material).toEqual([...LIGHT_STATES].sort());
      }
    }
  });

  it('every fixture row is zero at every state', () => {
    const dead = [
      ['rastrelli-gallery', 'sconce_glow'],
      ['rastrelli-gallery', 'stairlight'],
      ['jordan', 'sconce_glow'],
      ['jordan', 'chandelier_glow'],
      ['military-gallery', 'MG_candle'],
    ] as const;
    for (const [room, material] of dead) {
      expect(INTERIOR_EMISSIVE_SCALE[room]?.[material], `${room}.${material}`).toEqual({
        day: 0,
        dusk: 0,
        nightChandeliers: 0,
      });
    }
  });
});
