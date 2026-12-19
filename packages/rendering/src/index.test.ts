import { AnimationMixer, PerspectiveCamera, SkinnedMesh, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { loadCharacterGlb } from './index.js';

// A skinned triangle, an animated joint, two asymmetric markers and a camera.
function glb({
  scene = 0,
  framing,
  orthographic = false,
  shared = false,
}: {
  scene?: number;
  framing?: unknown;
  orthographic?: boolean;
  shared?: boolean;
} = {}): ArrayBuffer {
  const times = [0, 1];
  const translations = [0, 0, 0, 0.5, 0.25, 1];
  const vertices = [0.25, 0.5, 0.125, 0, 0, 0, 0.25, 0, 0];
  const weights = [1, 0, 0, 0];
  const samples = new Float32Array([
    ...times,
    ...translations,
    ...vertices,
    ...weights,
    ...weights,
    ...weights,
  ]);
  const json = JSON.stringify({
    asset: { version: '2.0' },
    scene,
    scenes: [{ nodes: shared ? [0, 3, 4, 5] : [0, 3, 4] }],
    nodes: [
      { name: 'Joint', children: [1, 2] },
      { name: 'Left', translation: [0.25, 1, 0.1] },
      { name: 'Right', translation: [-0.2, 1, 0.1] },
      { name: 'Front', camera: 0, translation: [0, 1, 3] },
      { name: 'Triangle', mesh: 0, skin: 0 },
      ...(shared ? [{ name: 'Second', camera: 0, translation: [0, 1, 4] }] : []),
    ],
    skins: [{ joints: [0] }],
    meshes: [{ primitives: [{ attributes: { POSITION: 2, WEIGHTS_0: 3, JOINTS_0: 4 } }] }],
    cameras: [
      {
        ...(orthographic
          ? { type: 'orthographic', orthographic: { xmag: 2, ymag: 1, znear: 0.1, zfar: 10 } }
          : {
              type: 'perspective',
              perspective: { yfov: 1, znear: 0.1, zfar: 10, aspectRatio: 1.5 },
            }),
        extras: { youzhiProjection: framing },
      },
    ],
    buffers: [{ byteLength: samples.byteLength }],
    bufferViews: [
      { buffer: 0, byteLength: 8 },
      { buffer: 0, byteOffset: 8, byteLength: 24 },
      { buffer: 0, byteOffset: 32, byteLength: 36 },
      { buffer: 0, byteOffset: 68, byteLength: 48 },
    ],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 2, type: 'SCALAR', min: [0], max: [1] },
      { bufferView: 1, componentType: 5126, count: 2, type: 'VEC3' },
      {
        bufferView: 2,
        componentType: 5126,
        count: 3,
        type: 'VEC3',
        min: [0, 0, 0],
        max: [0.25, 0.5, 0.125],
      },
      { bufferView: 3, componentType: 5126, count: 3, type: 'VEC4' },
      // No buffer view means all indices are zero, binding to the sole joint.
      { componentType: 5121, count: 3, type: 'VEC4' },
    ],
    animations: [
      {
        samplers: [{ input: 0, output: 1 }],
        channels: [{ sampler: 0, target: { node: 0, path: 'translation' } }],
      },
    ],
  });
  const text = new TextEncoder().encode(json.padEnd(Math.ceil(json.length / 4) * 4));
  const data = new ArrayBuffer(28 + text.byteLength + samples.byteLength);
  const words = new DataView(data);
  const chunk = (offset: number, size: number, type: number): void => {
    words.setUint32(offset, size, true);
    words.setUint32(offset + 4, type, true);
  };
  words.setUint32(0, 0x676c5446);
  words.setUint32(4, 2, true);
  words.setUint32(8, data.byteLength, true);
  chunk(12, text.byteLength, 0x4e4f534a);
  new Uint8Array(data, 20, text.byteLength).set(text);
  chunk(20 + text.byteLength, samples.byteLength, 0x004e4942);
  new Float32Array(data, 28 + text.byteLength).set(samples);
  return data;
}

describe('FR-AST-016 · character import', () => {
  it('uses character-relative sides and keeps the front camera looking at the asset', async () => {
    const { root, cameras } = await loadCharacterGlb(glb());
    const left = root.getObjectByName('Left');
    const right = root.getObjectByName('Right');
    const [camera] = cameras;
    if (!left || !right || !camera) throw new Error('Missing fixture node');
    expect(left.position.toArray()).toEqual([0.25, 1, 0.1]);
    expect(left.getWorldPosition(new Vector3()).toArray()).toEqual([-0.25, 1, -0.1]);
    expect(right.getWorldPosition(new Vector3()).toArray()).toEqual([0.2, 1, -0.1]);
    expect(left.matrixWorld.determinant()).toBe(1);
    expect(camera.getWorldPosition(new Vector3()).toArray()).toEqual([0, 1, -3]);
    expect(camera.getWorldDirection(new Vector3()).z).toBe(1);
    expect(left.getWorldPosition(new Vector3()).project(camera).x).toBeGreaterThan(0);
    expect(right.getWorldPosition(new Vector3()).project(camera).x).toBeLessThan(0);
  });

  it('applies the frame once across animation, placement and repeated loads', async () => {
    const source = glb();
    const original = source.slice(0);
    const { root, animations } = await loadCharacterGlb(source);
    const [clip] = animations;
    const joint = root.getObjectByName('Joint');
    if (!clip || !joint) throw new Error('Missing animated node');
    root.position.set(4, 0, 2);
    const mixer = new AnimationMixer(root);
    mixer.clipAction(clip).play();
    mixer.update(0.5);
    expect(joint.position.toArray()).toEqual([0.25, 0.125, 0.5]);
    expect(joint.getWorldPosition(new Vector3()).toArray()).toEqual([3.75, 0.125, 1.5]);
    const next = await loadCharacterGlb(source);
    expect(next.root).not.toBe(root);
    expect(next.cameras[0]?.getWorldPosition(new Vector3()).z).toBe(-3);
    expect(new Uint8Array(source)).toEqual(new Uint8Array(original));
  });

  it('keeps skinned vertices aligned with the animated joint', async () => {
    const { root, animations } = await loadCharacterGlb(glb());
    const mesh = root.getObjectByName('Triangle');
    const [clip] = animations;
    if (!(mesh instanceof SkinnedMesh) || !clip) throw new Error('Missing skinned animation');
    const worldVertex = (): number[] => {
      root.updateMatrixWorld(true);
      return mesh.getVertexPosition(0, new Vector3()).applyMatrix4(mesh.matrixWorld).toArray();
    };
    expect(worldVertex()).toEqual([-0.25, 0.5, -0.125]);
    const mixer = new AnimationMixer(root);
    mixer.clipAction(clip).play();
    mixer.update(0.5);
    expect(worldVertex()).toEqual([-0.5, 0.625, -0.625]);
  });

  it('rejects a truncated file, unsupported version and invalid default scene', async () => {
    const data = glb();
    await expect(loadCharacterGlb(data.slice(0, 4))).rejects.toThrow('YZ-GLB-001');
    await expect(loadCharacterGlb(data.slice(0, -4))).rejects.toThrow('YZ-GLB-001');
    new DataView(data).setUint32(4, 1, true);
    await expect(loadCharacterGlb(data)).rejects.toThrow('YZ-GLB-001');
    new DataView(data).setUint32(0, 0);
    await expect(loadCharacterGlb(data)).rejects.toThrow('YZ-GLB-001');
    await expect(loadCharacterGlb(glb({ scene: 4 }))).rejects.toThrow('YZ-GLB-002');
  });
});

describe('FR-HUM-002 · camera framing', () => {
  it('keeps legacy and explicitly centred projections identical', async () => {
    const legacy = await loadCharacterGlb(glb());
    const centred = await loadCharacterGlb(
      glb({ framing: { version: 1, offsetX: 0, offsetY: 0 } }),
    );
    const reference = new PerspectiveCamera(180 / Math.PI, 1.5, 0.1, 10);
    for (const { cameras } of [legacy, centred]) {
      expect(cameras[0]?.projectionMatrix).toEqual(reference.projectionMatrix);
    }
  });

  it('retains two-axis shift on shared cameras across reload, resize and unprojection', async () => {
    const source = glb({ shared: true, framing: { version: 1, offsetX: 0.125, offsetY: -0.2 } });
    for (const { cameras } of [await loadCharacterGlb(source), await loadCharacterGlb(source)]) {
      expect(cameras).toHaveLength(2);
      for (const camera of cameras) {
        if (!(camera instanceof PerspectiveCamera)) throw new Error('Missing perspective camera');
        expect(camera.aspect).toBe(1.5);
        for (const aspect of [1.5, 0.75]) {
          camera.aspect = aspect;
          camera.updateProjectionMatrix();
          const point = new Vector3(0, 1, 0);
          const projected = point.clone().project(camera);
          expect(projected.x).toBeCloseTo(-0.25, 10);
          expect(projected.y).toBeCloseTo(-0.4, 10);
          expect(projected.unproject(camera).distanceTo(point)).toBeLessThan(1e-10);
        }
      }
    }
  });

  it('keeps orthographic framing independent of depth', async () => {
    const framing = { version: 1, offsetX: -0.125, offsetY: 0.25 };
    const {
      cameras: [camera],
    } = await loadCharacterGlb(glb({ orthographic: true, framing }));
    if (!camera) throw new Error('Missing orthographic camera');
    for (const z of [-1, 2]) {
      const p = new Vector3(0, 1, z).project(camera);
      expect([p.x, p.y]).toEqual([0.25, 0.5]);
    }
  });

  it.each([
    null,
    'invalid',
    {},
    { version: 2, offsetX: 0, offsetY: 0 },
    { version: 1 },
    { version: 1, offsetX: 0 },
    { version: 1, offsetX: '0.1', offsetY: 0 },
    { version: 1, offsetX: 0, offsetY: null },
    { version: 1, offsetX: Number.MAX_VALUE, offsetY: 0 },
  ])('rejects invalid calibration %j', async (framing) => {
    await expect(loadCharacterGlb(glb({ framing }))).rejects.toThrow('YZ-GLB-003');
  });
});
