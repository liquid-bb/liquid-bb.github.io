// Card 7c — window spill: one merged Mesh (F6), 16 triangles per bright window, cap 40,
// constant 0.35 m reach, 20 mm in front of the built surround, zero at the outer edge.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { FLAME } from '../src/content/look';
import { getPartGeometry, surroundOpening } from '../src/procedural/facade-builder';
import { KIT, type PartId, type Placement } from '../src/procedural/facade-solver';
import { buildNightLattice, type LatticeSource } from '../src/procedural/night-lattice';
import {
  buildWindowSpill,
  SPILL_REACH_M,
  SPILL_STANDOFF_M,
  SPILL_TRIANGLES_PER_WINDOW,
  SPILL_WINDOWS_MAX,
  selectSpillWindows,
} from '../src/procedural/window-spill';
import { FLAME_HEX, levelOf, nightUnit } from '../src/world/night-facade';

const SURROUND: PartId = 'surround-row1-small';
const SURROUND_LARGE: PartId = 'surround-row3-large';

function brightIds(prefix: string, count: number): string[] {
  const ids: string[] = [];
  for (let n = 0; ids.length < count; n += 1) {
    const id = `${prefix}:bright-${n}`;
    if (levelOf(id) === 'bright') ids.push(id);
  }
  return ids;
}

function placement(
  partId: PartId,
  id: string,
  position: { x: number; y: number; z: number },
  rotationY = 0,
  scale = { x: 1, y: 1, z: 1 },
): Placement {
  return { id, partId, position, rotationY, scale };
}

function solo(
  partId: PartId,
  id: string,
  position = { x: 10, y: 2, z: 5 },
  rotationY = 0,
  scale = { x: 1, y: 1, z: 1 },
) {
  const pl = placement(partId, id, position, rotationY, scale);
  const solved: LatticeSource = { placements: [pl] };
  const lattice = buildNightLattice(solved);
  const spill = buildWindowSpill(solved, lattice);
  return { pl, lattice, spill };
}

function geometryPositions(spill: ReturnType<typeof buildWindowSpill>): THREE.Vector3[] {
  const attr = spill.mesh.geometry.getAttribute('position');
  return Array.from(
    { length: attr.count },
    (_, i) => new THREE.Vector3(attr.getX(i), attr.getY(i), attr.getZ(i)),
  );
}

function geometryColours(spill: ReturnType<typeof buildWindowSpill>): number[] {
  const attr = spill.mesh.geometry.getAttribute('color');
  return Array.from({ length: attr.count }, (_, i) => [
    attr.getX(i),
    attr.getY(i),
    attr.getZ(i),
  ]).flat();
}

describe('window spill — constants and selection', () => {
  it('pins the constants', () => {
    expect(SPILL_WINDOWS_MAX).toBe(40);
    expect(SPILL_REACH_M).toBe(0.35);
    expect(SPILL_STANDOFF_M).toBe(0.02);
    expect(SPILL_TRIANGLES_PER_WINDOW).toBe(16);
    expect(FLAME.lamp.spillPeak).toBe(0.7);
  });

  it('selectSpillWindows keeps the lowest nightUnit first and caps at 40', () => {
    const ids = brightIds('surround-row1-small', 60);
    const selected = selectSpillWindows(ids);
    expect(selected).toHaveLength(SPILL_WINDOWS_MAX);
    for (let i = 1; i < selected.length; i += 1) {
      expect(nightUnit(selected[i - 1]!)).toBeLessThanOrEqual(nightUnit(selected[i]!));
    }
    const sorted = [...ids].sort(
      (a, b) => nightUnit(a) - nightUnit(b) || (a < b ? -1 : a > b ? 1 : 0),
    );
    expect(selected).toEqual(sorted.slice(0, SPILL_WINDOWS_MAX));
  });

  it('builds 40 windows and 640 triangles from 60 bright ids, in nightUnit order', () => {
    const ids = brightIds('surround-row1-small', 60);
    const placements = ids.map((id, i) => placement(SURROUND, id, { x: i * 3, y: 0, z: 0 }));
    const solved: LatticeSource = { placements };
    const lattice = buildNightLattice(solved);
    expect(lattice.meshes.bright.count).toBe(60);
    const spill = buildWindowSpill(solved, lattice);
    expect(spill.windowIds).toHaveLength(40);
    expect(spill.windowIds).toEqual(selectSpillWindows(ids));
    const geometry = spill.mesh.geometry;
    expect(geometry.getAttribute('position').count).toBe(40 * 16);
    expect(geometry.getIndex()?.count).toBe(40 * SPILL_TRIANGLES_PER_WINDOW * 3);
    expect((geometry.getIndex()?.count ?? 0) / 3).toBe(640);

    // First window's vertex centroid matches the first selected placement's plane centre.
    const firstPlacement = placements.find((p) => p.id === spill.windowIds[0]);
    if (!firstPlacement) throw new Error('first selected placement missing');
    const positions = geometryPositions(spill);
    const first = positions.slice(0, 16);
    const centre = first.reduce((sum, v) => sum.add(v), new THREE.Vector3()).multiplyScalar(1 / 16);
    const { height } = surroundOpening(SURROUND);
    const front = KIT[SURROUND].localBounds.max.z;
    expect(centre.x).toBeCloseTo(firstPlacement.position.x, 5);
    expect(centre.y).toBeCloseTo(firstPlacement.position.y + height / 2, 5);
    expect(centre.z).toBeCloseTo(firstPlacement.position.z + front + SPILL_STANDOFF_M, 5);
  });
});

describe('window spill — geometry, colour and material', () => {
  it('emits 16 triangles per window, 16 vertices and 48 indices', () => {
    const [id] = brightIds('surround-row1-small', 1);
    const { spill } = solo(SURROUND, id!);
    const geometry = spill.mesh.geometry;
    expect(geometry.getAttribute('position').count).toBe(16);
    expect(geometry.getIndex()?.count).toBe(48);
    expect(spill.mesh.geometry.getAttribute('color').count).toBe(16);
    expect(spill.mesh.name).toBe('window-spill');
    expect(spill.mesh.castShadow).toBe(false);
    expect(spill.mesh.receiveShadow).toBe(false);
  });

  it('inner vertices carry linear FLAME_HEX × spillPeak, outer vertices are exactly zero', () => {
    const [id] = brightIds('surround-row1-small', 1);
    const { spill } = solo(SURROUND, id!);
    const colours = geometryColours(spill);
    const peak = new THREE.Color(FLAME_HEX).multiplyScalar(FLAME.lamp.spillPeak);
    const inner = new Set([5, 6, 9, 10]);
    for (let v = 0; v < 16; v += 1) {
      const rgb = colours.slice(v * 3, v * 3 + 3);
      if (inner.has(v)) {
        expect(rgb[0]).toBeCloseTo(peak.r, 6);
        expect(rgb[1]).toBeCloseTo(peak.g, 6);
        expect(rgb[2]).toBeCloseTo(peak.b, 6);
      } else {
        expect(rgb).toEqual([0, 0, 0]);
      }
    }
  });

  it('reaches 0.35 m beyond the opening on two different opening sizes and scales', () => {
    for (const [partId, scale] of [
      [SURROUND, { x: 1, y: 1, z: 1 }],
      [SURROUND_LARGE, { x: 1.15, y: 0.9, z: 1 }],
    ] as const) {
      const [id] = brightIds(partId, 1);
      const { pl, spill } = solo(partId, id!, { x: -3, y: 1, z: 4 }, Math.PI / 2, scale);
      const opening = surroundOpening(partId);
      const w = opening.width * scale.x;
      const h = opening.height * scale.y;
      const front = KIT[partId].localBounds.max.z * scale.z;
      // Derive the outward normal from the lattice pane's own matrix.
      const matrix = new THREE.Matrix4();
      const lattice = buildNightLattice({ placements: [pl] });
      lattice.meshes.bright.getMatrixAt(0, matrix);
      const xAxis = new THREE.Vector3();
      const yAxis = new THREE.Vector3();
      const zAxis = new THREE.Vector3();
      matrix.extractBasis(xAxis, yAxis, zAxis);
      const xDir = xAxis.clone().normalize();
      const yDir = yAxis.clone().normalize();
      const normal = new THREE.Vector3().crossVectors(xDir, yDir).normalize();
      expect(normal.length()).toBeCloseTo(1, 9);
      const origin = new THREE.Vector3(pl.position.x, pl.position.y, pl.position.z);
      const centre = origin
        .clone()
        .addScaledVector(yDir, (opening.height / 2) * scale.y)
        .addScaledVector(normal, front + SPILL_STANDOFF_M);
      const positions = geometryPositions(spill);
      let minU = Infinity;
      let maxU = -Infinity;
      let minV = Infinity;
      let maxV = -Infinity;
      for (const p of positions) {
        const rel = p.clone().sub(centre);
        expect(rel.dot(normal)).toBeCloseTo(0, 5);
        const u = rel.dot(xDir);
        const v = rel.dot(yDir);
        minU = Math.min(minU, u);
        maxU = Math.max(maxU, u);
        minV = Math.min(minV, v);
        maxV = Math.max(maxV, v);
      }
      expect(minU).toBeCloseTo(-(w / 2 + SPILL_REACH_M), 5);
      expect(maxU).toBeCloseTo(w / 2 + SPILL_REACH_M, 5);
      expect(minV).toBeCloseTo(-(h / 2 + SPILL_REACH_M), 5);
      expect(maxV).toBeCloseTo(h / 2 + SPILL_REACH_M, 5);
    }
  });

  it('inner corners match the lattice instance basis, and the plane sits 20 mm in front of the built surround', () => {
    const [id] = brightIds(SURROUND, 1);
    const { pl, lattice, spill } = solo(SURROUND, id!);
    const opening = surroundOpening(SURROUND);
    const matrix = new THREE.Matrix4();
    lattice.meshes.bright.getMatrixAt(0, matrix);
    const xAxis = new THREE.Vector3();
    const yAxis = new THREE.Vector3();
    const zAxis = new THREE.Vector3();
    matrix.extractBasis(xAxis, yAxis, zAxis);
    const xDir = xAxis.clone().normalize();
    const yDir = yAxis.clone().normalize();
    const normal = new THREE.Vector3().crossVectors(xDir, yDir).normalize();
    const w = xAxis.length();
    const h = yAxis.length();
    expect(w).toBeCloseTo(opening.width, 6);
    expect(h).toBeCloseTo(opening.height, 6);

    // Compare against the built surround geometry's real bounding box.
    const built = getPartGeometry(SURROUND);
    built.computeBoundingBox();
    const builtFront = built.boundingBox?.max.z;
    if (builtFront === undefined) throw new Error('surround bbox missing');
    const origin = new THREE.Vector3(pl.position.x, pl.position.y, pl.position.z);
    const frontAlongN = builtFront * pl.scale.z;
    const expectedNormalOffset = frontAlongN + SPILL_STANDOFF_M;

    const positions = geometryPositions(spill);
    const planeCentre = origin
      .clone()
      .addScaledVector(yDir, (opening.height / 2) * pl.scale.y)
      .addScaledVector(normal, expectedNormalOffset);
    for (const p of positions) {
      expect(p.clone().sub(origin).dot(normal)).toBeCloseTo(expectedNormalOffset, 5);
    }
    const corners: Array<[number, number, number]> = [
      [5, -1, -1],
      [6, 1, -1],
      [9, -1, 1],
      [10, 1, 1],
    ];
    for (const [vertex, sx, sy] of corners) {
      const p = positions[vertex]!;
      expect(p.clone().sub(planeCentre).dot(xDir)).toBeCloseTo((sx * w) / 2, 5);
      expect(p.clone().sub(planeCentre).dot(yDir)).toBeCloseTo((sy * h) / 2, 5);
    }
    expect(expectedNormalOffset).toBeCloseTo(
      KIT[SURROUND].localBounds.max.z * pl.scale.z + SPILL_STANDOFF_M,
      6,
    );
  });

  it('winds every triangle to face the outward normal and cuts corner cells on the edge diagonal', () => {
    const [id] = brightIds(SURROUND, 1);
    const { lattice, spill } = solo(SURROUND, id!, { x: 10, y: 2, z: 5 }, 0.7);
    const matrix = new THREE.Matrix4();
    lattice.meshes.bright.getMatrixAt(0, matrix);
    const xAxis = new THREE.Vector3();
    const yAxis = new THREE.Vector3();
    const zAxis = new THREE.Vector3();
    matrix.extractBasis(xAxis, yAxis, zAxis);
    const normal = new THREE.Vector3()
      .crossVectors(xAxis.clone().normalize(), yAxis.clone().normalize())
      .normalize();
    const positions = geometryPositions(spill);
    const index = spill.mesh.geometry.getIndex();
    if (!index) throw new Error('missing index');
    for (let t = 0; t < index.count; t += 3) {
      const a = positions[index.getX(t)]!;
      const b = positions[index.getX(t + 1)]!;
      const c = positions[index.getX(t + 2)]!;
      const faceNormal = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a));
      expect(faceNormal.dot(normal)).toBeGreaterThan(0);
    }
    // Corner cells: no triangle contains both the outer corner and the inner corner.
    const cornerCells: Array<[number, number, number]> = [
      [0, 0, 5], // cell (0,0): outer vertex 0, inner vertex 5
      [1, 3, 6], // cell (2,0): outer vertex 3, inner vertex 6
      [5, 12, 9], // cell (0,2): outer vertex 12, inner vertex 9
      [7, 15, 10], // cell (2,2): outer vertex 15, inner vertex 10
    ];
    for (const [cell, outer, inner] of cornerCells) {
      for (let i = 0; i < 6; i += 3) {
        const tri = [
          index.getX(cell * 6 + i),
          index.getX(cell * 6 + i + 1),
          index.getX(cell * 6 + i + 2),
        ];
        const hasBoth = tri.includes(outer) && tri.includes(inner);
        expect(hasBoth, `corner cell ${cell} triangle ${tri.join(',')}`).toBe(false);
      }
    }
  });

  it('uses the additive DstColor/One material with fog off and polygon offset', () => {
    const [id] = brightIds(SURROUND, 1);
    const { spill } = solo(SURROUND, id!);
    const material = spill.mesh.material;
    expect(material.vertexColors).toBe(true);
    expect(material.transparent).toBe(true);
    expect(material.depthTest).toBe(true);
    expect(material.depthWrite).toBe(false);
    expect(material.fog).toBe(false);
    expect(material.toneMapped).toBe(false);
    expect(material.blending).toBe(THREE.CustomBlending);
    expect(material.blendEquation).toBe(THREE.AddEquation);
    expect(material.blendSrc).toBe(THREE.DstColorFactor);
    expect(material.blendDst).toBe(THREE.OneFactor);
    expect(material.blendSrcAlpha).toBe(THREE.ZeroFactor);
    expect(material.blendDstAlpha).toBe(THREE.OneFactor);
    expect(material.polygonOffset).toBe(true);
    expect(material.polygonOffsetFactor).toBe(-1);
    expect(material.polygonOffsetUnits).toBe(-1);
  });
});

describe('window spill — state', () => {
  it('is hidden at wNight 0, fades through colour, and scales with night × fade', () => {
    const [id] = brightIds(SURROUND, 1);
    const { spill } = solo(SURROUND, id!);
    expect(spill.mesh.visible).toBe(false);
    expect(spill.mesh.material.color.r).toBe(0);

    spill.setNight(0.8);
    expect(spill.mesh.visible).toBe(true);
    expect(spill.mesh.material.color.r).toBeCloseTo(0.8, 12);
    expect(spill.mesh.material.color.g).toBeCloseTo(0.8, 12);
    expect(spill.mesh.material.color.b).toBeCloseTo(0.8, 12);

    spill.setFade(0.25);
    expect(spill.mesh.material.color.r).toBeCloseTo(0.2, 12);
    expect(spill.mesh.visible).toBe(true);

    spill.setFade(0);
    expect(spill.mesh.visible).toBe(false);

    spill.setFade(1);
    spill.setNight(0);
    expect(spill.mesh.visible).toBe(false);
  });

  it('stays hidden when there are no bright windows', () => {
    const [darkId] = (() => {
      for (let n = 0; n < 1000; n += 1) {
        const candidate = `${SURROUND}:dark-${n}`;
        if (levelOf(candidate) === 'dark') return [candidate];
      }
      throw new Error('no dark id found');
    })();
    const pl = placement(SURROUND, darkId!, { x: 0, y: 0, z: 0 });
    const solved: LatticeSource = { placements: [pl] };
    const lattice = buildNightLattice(solved);
    const spill = buildWindowSpill(solved, lattice);
    expect(spill.windowIds).toHaveLength(0);
    spill.setNight(1);
    expect(spill.mesh.visible).toBe(false);
  });
});
