// src/content/look.ts: data only; imports nothing.
//
// One plain data file for every S1 scene value the look documents set. Each block lands
// in the phase whose code first reads it; staged blocks are typed with Staged<T> until
// their later fields arrive.

/** Scene-linear RGB. Never an sRGB triple. */
export type Rgb3 = readonly [number, number, number];
/** sRGB as 0xRRGGBB. THREE.Color converts it to linear. */
export type HexSrgb = number;

/** Must match LIGHT_STATES in src/content/lightmap-look.ts. */
type LookState = 'day' | 'dusk' | 'nightChandeliers';
/** Must match registry ids. 'st-george' joins in phase S6. */
type LookRoom = 'rastrelli-gallery' | 'jordan' | 'military-gallery';
type PerState = Readonly<Record<LookState, number>>;

export interface LookTable {
  /** Owner: design-stuzha-light.md. Phase S1. */
  readonly sky: {
    readonly palette: {
      readonly night: Rgb3;
      readonly twilightZenith: Rgb3;
      readonly dayZenith: Rgb3;
      readonly dayHorizon: Rgb3;
      readonly warmHorizon: Rgb3;
      readonly paleHorizon: Rgb3;
    };
    readonly nightHorizonFactor: number;
    /** Warm share of the glow: S((h + offsetDeg) / spanDeg). */
    readonly ember: { readonly offsetDeg: number; readonly spanDeg: number };
    readonly sun: {
      readonly intensityMax: number;
      readonly color: Rgb3;
      readonly lowColor: Rgb3;
    };
  };

  /** Owner: design-stuzha-light.md. Phase S1. */
  readonly air: {
    readonly exposure: {
      readonly lowElevationDeg: number;
      readonly highElevationDeg: number;
      readonly low: number;
      readonly high: number;
    };
    /** FogExp2 density per metre. Indoors is always 0 and is not a field. */
    readonly hazeDensity: {
      readonly noon: number;
      readonly dusk: number;
      readonly night: number;
      readonly whiteNight: number;
    };
    readonly fill: {
      readonly dayGain: number;
      readonly daySnowHalfAlbedo: Rgb3;
      readonly nightSnowShare: number;
    };
  };

  /** Owners: design-stuzha-stone.md; `ice` by design-stuzha-ice.md. */
  readonly stone: {
    readonly facade: {
      readonly dressing: HexSrgb;
      readonly wall: HexSrgb;
      readonly recess: HexSrgb;
      readonly gold: HexSrgb;
      readonly paleStone: HexSrgb;
      readonly patina: HexSrgb;
    };
    readonly frost: HexSrgb;
    readonly column: {
      readonly granite: Rgb3;
      readonly bronze: Rgb3;
    };
    readonly headquarters: {
      readonly wall: HexSrgb;
      readonly roof: Rgb3;
      readonly reveal: Rgb3;
    };
    readonly trampledSnow: Rgb3;
    readonly wear: {
      readonly soot: {
        readonly underLedge: number;
        readonly columnUnderside: number;
        readonly wall: {
          readonly fromY: number;
          readonly toY: number;
          readonly multiplierAtTop: number;
        };
      };
      readonly frostCover: {
        readonly footMaxY: number;
        readonly wallFoot: number;
        readonly dressingFoot: number;
        readonly tops: number;
        readonly columnTop: number;
        readonly columnNorth: number;
      };
    };
    readonly ice: {
      readonly body: HexSrgb;
      readonly roughness: number;
      readonly metalness: number;
    };
  };

  /** Owner: design-stuzha-lamp.md. */
  readonly flame: {
    readonly color: HexSrgb;
    readonly windows: {
      readonly warm: Rgb3;
      readonly split: {
        readonly dark: number;
        readonly dim: number;
        readonly bright: number;
      };
      readonly salt: string;
      readonly groundWarmShare: number;
    };
    readonly lamp: {
      readonly emission: number;
      readonly glass: Readonly<
        Record<'honey' | 'ruby' | 'straw', { readonly color: HexSrgb; readonly ratio: number }>
      >;
      readonly spillPeak: number;
      readonly spillByState: PerState;
    };
  };

  /**
   * Owner: design-stuzha-rooms.md. One row per room. `gain` and `emissiveScale` land in
   * S1 (runtime dimming); `materialTint` and `emissiveBase` land in S3–S5.
   */
  readonly rooms: Readonly<Partial<Record<LookRoom, InteriorRoomLook>>>;
}

export interface InteriorRoomLook {
  /** Multiplies the manifest white point; see "Per-room dimming". */
  readonly gain: PerState;
  /** Keyed by GLB material name. */
  readonly emissiveScale: Readonly<Record<string, PerState>>;
  /** Keyed by GLB material name; base colour. */
  readonly materialTint: Readonly<Record<string, HexSrgb>>;
  /** Emissive base for materials that need a new one, such as MG_glass. */
  readonly emissiveBase?: Readonly<Record<string, HexSrgb>>;
}

/** A block mid-build: any field may be missing, none may be misspelled. */
type Staged<T> = T extends number | string | readonly unknown[]
  ? T
  : { readonly [K in keyof T]?: Staged<T[K]> };

type StagedRoom = Pick<InteriorRoomLook, 'gain' | 'emissiveScale'> & Partial<InteriorRoomLook>;

// ── SKY ── cards 1, 2a, 2b, 3a
export const SKY = {
  palette: {
    night: [0.006, 0.009, 0.014],
    twilightZenith: [0.016, 0.024, 0.038],
    dayZenith: [0.105, 0.117, 0.128],
    dayHorizon: [0.3, 0.32, 0.32],
    warmHorizon: [0.3, 0.17, 0.07],
    paleHorizon: [0.2, 0.215, 0.205],
  },
  nightHorizonFactor: 3,
  ember: { offsetDeg: 6.5, spanDeg: 2.5 },
  sun: {
    intensityMax: 0.7,
    color: [0.93, 0.97, 1.0],
    lowColor: [0.94, 0.92, 0.9],
  },
} as const satisfies Staged<LookTable['sky']>;

// ── AIR ── cards 1, 3a, 3b, 4a
export const AIR = {
  exposure: {
    lowElevationDeg: -6.6,
    highElevationDeg: 15,
    low: 0.55,
    high: 0.8,
  },
  hazeDensity: {
    noon: 0.0023,
    dusk: 0.0026,
    night: 0.0028,
    whiteNight: 0.0018,
  },
  fill: {
    dayGain: 3.14,
    daySnowHalfAlbedo: [0.165, 0.175, 0.185],
    nightSnowShare: 0.86,
  },
} as const satisfies Staged<LookTable['air']>;

// ── STONE ── cards 6, 5a, 5b, 5c
export const STONE = {
  facade: {
    dressing: 0x8f8b80,
    wall: 0x3d4a45,
    recess: 0x1a1d22,
    gold: 0x6f6444,
    paleStone: 0x7d786c,
    patina: 0x34453f,
  },
  frost: 0xb9c4c8,
  column: { granite: [0.135, 0.105, 0.095], bronze: [0.036, 0.052, 0.046] },
  headquarters: { wall: 0x524f43, roof: [0.032, 0.038, 0.04], reveal: [0.014, 0.015, 0.017] },
  trampledSnow: [0.4, 0.42, 0.45],
} as const satisfies Staged<LookTable['stone']>;

// ── FLAME ── cards 7a, 7b, 7c
export const FLAME = {
  color: 0xffb45e,
  windows: {
    warm: [1, 0.456, 0.112],
    split: { dark: 0.94, dim: 0.045, bright: 0.015 },
    salt: 'stuzha:',
    groundWarmShare: 0,
  },
  lamp: {
    spillPeak: 0.7,
  },
} as const satisfies Staged<LookTable['flame']>;

// ── INTERIOR_ROOMS ── card 8
export const INTERIOR_ROOMS = {
  'rastrelli-gallery': {
    gain: { day: 0.75, dusk: 0.45, nightChandeliers: 0.22 },
    emissiveScale: {
      pane: { day: 0.55, dusk: 0.18, nightChandeliers: 0.04 },
      sconce_glow: { day: 0, dusk: 0, nightChandeliers: 0 },
      stairlight: { day: 0, dusk: 0, nightChandeliers: 0 },
    },
  },
  jordan: {
    gain: { day: 1.0, dusk: 0.75, nightChandeliers: 0.045 },
    emissiveScale: {
      pane: { day: 0.32, dusk: 0.14, nightChandeliers: 0.04 },
      sconce_glow: { day: 0, dusk: 0, nightChandeliers: 0 },
      chandelier_glow: { day: 0, dusk: 0, nightChandeliers: 0 },
    },
  },
  'military-gallery': {
    gain: { day: 0.6, dusk: 1.6, nightChandeliers: 0.45 },
    emissiveScale: {
      MG_glass: { day: 0.65, dusk: 0.22, nightChandeliers: 0.05 },
      MG_candle: { day: 0, dusk: 0, nightChandeliers: 0 },
    },
  },
} as const satisfies Readonly<Partial<Record<LookRoom, StagedRoom>>>;

export type { LookRoom, LookState, PerState, Staged, StagedRoom };
