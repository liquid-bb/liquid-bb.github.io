// src/content/lightmap-look.ts

/**
 * Interior lightmap look gain — design-staircase §4.4 (r17c per-state scalar law).
 * The artistic multiplier applied AFTER the manifest white point restores the ktx2 encoding:
 * eff(room, state) = whitePoint(state) × INTERIOR_LOOK_GAIN[room][state]. Runtime design
 * configuration, not a second encoding scale: the interior exposure stays 1.0 and ADR-0013's
 * probe scalars are untouched. Every entry explicit and positive. Pure; no three, no DOM.
 *
 * Jordan's sRGB container is GPU-decoded before this linear multiplier. Its kappa=1
 * pins W × gain at the uniform level, not outgoing radiance: three's stock indirect
 * diffuse BRDF still supplies its Lambert 1/pi and glTF-compatible Fresnel factors.
 */

import type { LightState, RoomId } from '../world/registry';
import { INTERIOR_ROOMS } from './look';

/** The three baked states in manifest order; the record types above are keyed by it. */
export const LIGHT_STATES: readonly LightState[] = ['day', 'dusk', 'nightChandeliers'];

export const INTERIOR_LOOK_GAIN: Readonly<Record<RoomId, Readonly<Record<LightState, number>>>> = {
  jordan: INTERIOR_ROOMS.jordan.gain,
  'rastrelli-gallery': INTERIOR_ROOMS['rastrelli-gallery'].gain,
  'military-gallery': INTERIOR_ROOMS['military-gallery'].gain,

  // Retired hall (DEC-064): the literal row stays here until phase S6.
  'st-george': { day: 2, dusk: 2, nightChandeliers: 2 },
};

// The dial's material keys are the exported material names (the slot id verbatim —
// 'chandelier-flame' is St George's shared candle+flame emission material).
export type InteriorEmissiveMaterial =
  | 'pane'
  | 'sconce_glow'
  | 'chandelier_glow'
  | 'stairlight'
  | 'window-light'
  | 'chandelier-flame'
  | 'MG_candle'
  | 'MG_glass';

export type InteriorEmissiveStateScale = Readonly<Record<LightState, number>>;

export type InteriorEmissiveRoomScale = Readonly<
  Partial<Record<InteriorEmissiveMaterial, InteriorEmissiveStateScale>>
>;

/**
 * Missing room/material means no write, not a default multiplier.
 * The applyWeights consumer resolves rows generically by roomId (blend-gl's
 * captureEmissiveScale) — jordan is the current row, not a hard-wire. It retains each
 * material's original authored strength and multiplies it by the same frame's weighted
 * state scale. Never multiply last frame's emissiveIntensity or mutate another room's
 * material.
 */
export const INTERIOR_EMISSIVE_SCALE: Readonly<Partial<Record<RoomId, InteriorEmissiveRoomScale>>> =
  {
    jordan: INTERIOR_ROOMS.jordan.emissiveScale,
    'rastrelli-gallery': INTERIOR_ROOMS['rastrelli-gallery'].emissiveScale,
    'military-gallery': INTERIOR_ROOMS['military-gallery'].emissiveScale,

    // Retired hall (DEC-064): the literal row stays here until phase S6.
    'st-george': {
      // S2 (pp4c/pp4d): the chandelier candles + flames share one emissive material, 'chandelier-flame' (the slot id
      // verbatim = the exported material name). Day 0 reads as daylit wax (the day bake also carries strength 0);
      // light round head 1 keeps day off and lifts the evening chip ×1.6 (dusk 0.8 / night 1.6) so the warm-white
      // flame points read as small bright sources against the receding windows, not tan chips (the baked light is
      // the bake's ABSOLUTE 12.0 — this dial only scales the visible chip, blend-gl's emissiveIntensity).
      'chandelier-flame': { day: 0, dusk: 0.8, nightChandeliers: 1.6 },
      // Light round head 1 (the two long walls): window panes = authored warm emissive (0.88, 0.83, 0.70)
      // × this state exposure × the room-local cool tint in rooms/st-george/openings.ts. Day is a luminous
      // cool near-white opening (×4), dusk a receding cooler pearl (×0.5), night a quiet blue-grey
      // recess composed against the stock probe's residual pane reflection (×0.18 — not black sheers).
      'window-light': { day: 4, dusk: 0.5, nightChandeliers: 0.18 },
    },
  };
