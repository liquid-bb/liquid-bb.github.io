// Node tests — design-winter.md §1 / §6, DEC-033, STUZHA card 6. Pure module only: no DOM,
// no three, no current-clock dependency; every instant is a dated literal built with Date.UTC.
import { describe, expect, it } from 'vitest';
import {
  driftFactor,
  driftNoise,
  GROUND_DRIFT_MIN,
  GROUND_DRIFT_OCTAVES,
  GROUND_MACRO_OCTAVE,
  gsNoise,
} from '../src/world/ground-snow';
import {
  SNOW_SKY_GAIN_K,
  seasonDay,
  seasonDayOfCalendar,
  snowSkyGain,
  snowVisible,
  snowWeight,
} from '../src/world/snow-season';

const DAY_MS = 86_400_000;

const utc = (year: number, month: number, day: number, hour = 0, minute = 0): number =>
  Date.UTC(year, month - 1, day, hour, minute);

const dailyFrom = (startMs: number, days: number): number[] =>
  Array.from({ length: days + 1 }, (_, i) => startMs + i * DAY_MS);

describe('snow season — permanent snow (card 6)', () => {
  it('is exactly 1 on the 1st and 15th of every month of the year', () => {
    for (let month = 1; month <= 12; month += 1) {
      for (const day of [1, 15]) {
        expect(snowWeight(utc(2026, month, day)), `${month}/${day}`).toBe(1);
      }
    }
  });

  it('is exactly 1 on both old thaw dates, Nov 10 and Apr 20, and on the old goldens', () => {
    expect(snowWeight(utc(2026, 11, 10))).toBe(1);
    expect(snowWeight(utc(2027, 4, 20))).toBe(1);
    expect(snowWeight(utc(2026, 6, 21, 12))).toBe(1); // june noon
    expect(snowWeight(utc(2026, 6, 20, 21, 45))).toBe(1); // white night
    expect(snowWeight(utc(2026, 10, 15, 20))).toBe(1); // oct night
    expect(snowWeight(utc(2026, 12, 21, 18))).toBe(1); // dec night
  });

  it('rejects non-finite instants', () => {
    expect(() => snowWeight(Number.NaN)).toThrow(RangeError);
    expect(() => snowWeight(Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => snowWeight(Number.NEGATIVE_INFINITY)).toThrow(RangeError);
  });

  it('is pure: repeated calls agree', () => {
    const epochMs = utc(2026, 11, 27, 9, 30);
    expect(snowWeight(epochMs)).toBe(snowWeight(epochMs));
  });
});

describe('snow season — the season axis', () => {
  it('starts the axis on Aug 1 and wraps the year with no gap', () => {
    expect(seasonDayOfCalendar({ month: 8, day: 1 })).toBe(0);
    expect(seasonDayOfCalendar({ month: 7, day: 31 })).toBe(364);
    expect(seasonDayOfCalendar({ month: 12, day: 31 }) + 1).toBe(
      seasonDayOfCalendar({ month: 1, day: 1 }),
    );
  });

  it('carries the time of day as a fraction', () => {
    expect(seasonDay(utc(2026, 8, 1))).toBe(0);
    expect(seasonDay(utc(2026, 8, 1, 12))).toBeCloseTo(0.5, 12);
  });

  it('is continuous across the year boundary', () => {
    expect(seasonDay(utc(2027, 1, 1)) - seasonDay(utc(2026, 12, 31))).toBeCloseTo(1, 9);
  });

  it('returns a finite season day on a leap day (2028-02-29T12:00Z)', () => {
    const d = seasonDay(utc(2028, 2, 29, 12));
    expect(Number.isFinite(d)).toBe(true);
    expect(d).toBeGreaterThanOrEqual(0);
    expect(d).toBeLessThan(365);
  });
});

describe('snow season — visibility law', () => {
  it('hides exactly at 0 and shows for any positive weight', () => {
    expect(snowVisible(0)).toBe(false);
    expect(snowVisible(Number.MIN_VALUE)).toBe(true);
    expect(snowVisible(1)).toBe(true);
  });
});

describe('snow sky gain — permanent snow (card 6)', () => {
  it('is exactly 1 at (1,0), (0,0) and (1,1), and at every weight pair', () => {
    expect(snowSkyGain(1, 0)).toBe(1);
    expect(snowSkyGain(0, 0)).toBe(1);
    expect(snowSkyGain(1, 1)).toBe(1);
    expect(SNOW_SKY_GAIN_K).toBe(1);
    for (let wSnow = 0; wSnow <= 1; wSnow += 0.25) {
      for (let wNight = 0; wNight <= 1; wNight += 0.25) {
        expect(snowSkyGain(wSnow, wNight)).toBe(1);
      }
    }
  });

  it('is pure: repeated calls agree', () => {
    expect(snowSkyGain(0.75, 0.5)).toBe(snowSkyGain(0.75, 0.5));
  });
});

describe('sq-arch-day B3 — the winter drift rides the season law', () => {
  // The drift modulation is snow-season only: it lives inside the ground's existing uSnow
  // mix (the DEC-035 slot), so the season weight gates it with no new path. These pins are
  // the drift law's own constants (tests/ground-snow.test.ts pins the TS noise field).
  it('the modulation law: snowAlbedo × (0.75 + 0.25·n2), the shared noise octaves', () => {
    // sq-fix-improve R3: the snow-mode albedo mottle halved (the swing 0.50 → 0.25).
    expect(GROUND_DRIFT_MIN).toBe(0.75);
    expect(GROUND_DRIFT_OCTAVES.a).toEqual({ scaleM: 5.5, amp: 0.8 });
    expect(GROUND_DRIFT_OCTAVES.b).toEqual({ scaleM: 1.2, amp: 0.2 });
    expect(GROUND_MACRO_OCTAVE).toEqual({ scaleM: 6, amp: 0.06 });
    expect(driftFactor(0)).toBe(0.75);
    expect(driftFactor(1)).toBe(1);
    // The june macro octave IS the winter drift's shared noise path, sampled at (6 m, ±6 %).
    expect(gsNoise(6 / 6, 190 / 6)).toBeCloseTo(gsNoise(1, 190 / 6), 15);
  });

  it('the modulation band over a 200 m sample stays within [0.75, 1.0]', () => {
    for (let x = -100; x <= 100; x += 13) {
      for (let z = 100; z <= 300; z += 17) {
        const factor = driftFactor(driftNoise(x + 0.11, z + 0.07));
        expect(factor).toBeGreaterThanOrEqual(0.75 - 1e-12);
        expect(factor).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe('the season-weight sweep stays inside its range', () => {
  it('never leaves [0, 1] across a year of days', () => {
    let w = snowWeight(utc(2026, 7, 1));
    for (const epochMs of dailyFrom(utc(2026, 7, 1), 365)) {
      w = snowWeight(epochMs);
      expect(Number.isFinite(w)).toBe(true);
      expect(w).toBeGreaterThanOrEqual(0);
      expect(w).toBeLessThanOrEqual(1);
    }
    expect(w).toBe(1);
  });
});
