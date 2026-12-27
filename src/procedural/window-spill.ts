// Window spill — the soft warm halo a bright palace window throws on its own surround.
// One merged Mesh (F6: an InstancedMesh cannot keep a constant 0.35 m reach across openings
// of different sizes), 16 triangles per bright window, capped at 40 windows (640 triangles).
// Geometry is built in world space from each bright pane's lattice matrix; the opening's
// outline is the pane's own X/Y basis so spill and pane cannot disagree.
import * as THREE from 'three';
import { FLAME } from '../content/look';
import { FLAME_HEX, isSurroundPartId, nightUnit } from '../world/night-facade';
import { KIT, type Placement } from './facade-solver';
import type { LatticeSource, NightLattice } from './night-lattice';

export const SPILL_WINDOWS_MAX = 40;
export const SPILL_REACH_M = 0.35;
export const SPILL_STANDOFF_M = 0.02;
export const SPILL_TRIANGLES_PER_WINDOW = 16;

/** Lowest nightUnit first; ties by id. */
export function selectSpillWindows(ids: readonly string[]): readonly string[] {
  return ids
    .map((id) => ({ id, unit: nightUnit(id) }))
    .sort((a, b) => a.unit - b.unit || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .slice(0, SPILL_WINDOWS_MAX)
    .map((entry) => entry.id);
}

export type WindowSpill = Readonly<{
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  windowIds: readonly string[];
  setNight: (wNight: number) => void;
  setFade: (opacity: number) => void;
}>;

const CELLS: readonly (readonly [number, number])[] = [
  [0, 0],
  [1, 0],
  [2, 0],
  [0, 1],
  [2, 1],
  [0, 2],
  [1, 2],
  [2, 2],
];

function cellTriangles(cx: number, cy: number): readonly (readonly [number, number, number])[] {
  // Local cycle: A(0,0)=0, B(1,0)=1, C(1,1)=2, D(0,1)=3, wound CCW.
  const corner = cx !== 1 && cy !== 1;
  if (!corner) {
    return [
      [0, 1, 2],
      [0, 2, 3],
    ];
  }
  // Corner cell: split along the edge-point diagonal (never through the inner corner) so the
  // glow rounds off instead of forming a mitre.
  const outerU = cx === 0 ? 0 : 1;
  const outerV = cy === 0 ? 0 : 1;
  const outer = outerV === 0 ? outerU : outerU === 1 ? 2 : 3;
  return [
    [outer, (outer + 1) % 4, (outer + 3) % 4],
    [(outer + 1) % 4, (outer + 2) % 4, (outer + 3) % 4],
  ];
}

export function buildWindowSpill(
  solved: LatticeSource,
  lattice: Pick<NightLattice, 'meshes' | 'levelById'>,
): WindowSpill {
  const bright: Array<{ placement: Placement; index: number }> = [];
  for (const placement of solved.placements) {
    if (!isSurroundPartId(placement.partId)) continue;
    if (lattice.levelById.get(placement.id) !== 'bright') continue;
    bright.push({ placement, index: bright.length });
  }
  const byId = new Map(bright.map((entry) => [entry.placement.id, entry]));
  const windowIds = selectSpillWindows(bright.map((entry) => entry.placement.id));

  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const peak = new THREE.Color(FLAME_HEX).multiplyScalar(FLAME.lamp.spillPeak);
  const matrix = new THREE.Matrix4();
  const xAxis = new THREE.Vector3();
  const yAxis = new THREE.Vector3();
  const zAxis = new THREE.Vector3();
  const xDir = new THREE.Vector3();
  const yDir = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const paneCenter = new THREE.Vector3();
  const origin = new THREE.Vector3();
  const delta = new THREE.Vector3();

  for (const id of windowIds) {
    const entry = byId.get(id);
    if (entry === undefined) continue;
    const { placement, index } = entry;
    if (index >= lattice.meshes.bright.count) {
      throw new Error(`window-spill: bright instance ${index} missing for '${id}'`);
    }
    lattice.meshes.bright.getMatrixAt(index, matrix);
    matrix.extractBasis(xAxis, yAxis, zAxis);
    xDir.copy(xAxis).normalize();
    yDir.copy(yAxis).normalize();
    normal.crossVectors(xDir, yDir).normalize();
    const w = xAxis.length();
    const h = yAxis.length();
    paneCenter.setFromMatrixPosition(matrix);

    // Move along the outward normal to the front of the surround envelope + 20 mm.
    const bounds = KIT[placement.partId].localBounds;
    const envelopeFrontZ = (bounds.max.z - bounds.min.z) * placement.scale.z;
    origin.set(placement.position.x, placement.position.y, placement.position.z);
    delta.copy(paneCenter).sub(origin);
    const paneDepth = delta.dot(normal);
    const shift = envelopeFrontZ + SPILL_STANDOFF_M - paneDepth;
    const centre = paneCenter.clone().addScaledVector(normal, shift);

    const xs = [-w / 2 - SPILL_REACH_M, -w / 2, w / 2, w / 2 + SPILL_REACH_M];
    const ys = [-h / 2 - SPILL_REACH_M, -h / 2, h / 2, h / 2 + SPILL_REACH_M];
    const base = positions.length / 3;
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 4; col += 1) {
        const px = centre.x + xDir.x * xs[col]! + yDir.x * ys[row]!;
        const py = centre.y + xDir.y * xs[col]! + yDir.y * ys[row]!;
        const pz = centre.z + xDir.z * xs[col]! + yDir.z * ys[row]!;
        positions.push(px, py, pz);
        const inner = (col === 1 || col === 2) && (row === 1 || row === 2);
        if (inner) colors.push(peak.r, peak.g, peak.b);
        else colors.push(0, 0, 0);
      }
    }
    for (const [cx, cy] of CELLS) {
      const v = [
        base + cy * 4 + cx,
        base + cy * 4 + cx + 1,
        base + (cy + 1) * 4 + cx + 1,
        base + (cy + 1) * 4 + cx,
      ];
      for (const tri of cellTriangles(cx, cy)) {
        indices.push(v[tri[0]]!, v[tri[1]]!, v[tri[2]]!);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  if (positions.length > 0) {
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
  }

  const material = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.DstColorFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'window-spill';
  mesh.castShadow = false;
  mesh.receiveShadow = false;

  let night = 0;
  let fade = 1;
  const update = (): void => {
    material.color.setScalar(night * fade);
    mesh.visible = night * fade > 0 && windowIds.length > 0;
  };
  const setNight = (wNight: number): void => {
    night = wNight;
    update();
  };
  const setFade = (opacity: number): void => {
    fade = opacity;
    update();
  };
  update();

  return { mesh, windowIds, setNight, setFade };
}
