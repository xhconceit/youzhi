// Real Blender GLB -> public loader -> world coordinates, before Blender round-trip.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { URL } from 'node:url';
import { loadCharacterGlb } from '@youzhi/rendering';

function load(path) {
  const bytes = readFileSync(path);
  return loadCharacterGlb(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  );
}

function projectVisible(world, camera) {
  const ndc = world.clone().project(camera);
  assert.ok(
    ndc.toArray().every((n) => Math.abs(n) <= 1),
    `${camera.name}: marker ${world.toArray()} outside frame: ${ndc.toArray()}`,
  );
  return ndc;
}

const baseline = new URL(
  '../../production/characters/character-001/calibration/baseline.json',
  import.meta.url,
);
const { coordinates, height } = JSON.parse(readFileSync(baseline, 'utf8'));
assert.deepEqual(coordinates, { unit: 'm', handedness: 'right', up: '+Y', forward: '-Z' });
const metres = height.targetMm / 1000;
const { root, cameras } = await load(process.argv[2]);
const mesh = root.getObjectByName('axis-check');
assert.ok(mesh?.isMesh, 'missing asymmetric character fixture');
assert.equal(mesh.matrixWorld.determinant(), 1, 'mirror or scale detected');
const positions = mesh.geometry.getAttribute('position');
const point = mesh.position.clone();
const tolerance = 1e-6; // metres
const expected = [
  point.clone().set(0.1, 0, 0), // character right
  point.clone().set(-0.2, 0, 0), // character left
  point.clone().set(0, 0, -0.3), // front
  point.clone().set(0, metres, 0), // crown
];
const seen = new Set();
for (let index = 0; index < positions.count; index++) {
  point.fromBufferAttribute(positions, index).applyMatrix4(mesh.matrixWorld);
  const match = expected.find((target) => target.distanceTo(point) < tolerance);
  assert.ok(match, `unexpected world position ${point.toArray()}`);
  seen.add(match);
}
assert.equal(seen.size, expected.length, 'missing asymmetric marker');
assert.equal(cameras.length, 1);
const [front] = cameras;
const cameraPosition = point.clone().set(0, metres / 2, -5);
assert.ok(front.getWorldPosition(point).distanceTo(cameraPosition) < tolerance);
assert.ok(front.getWorldDirection(point).z > 0.999999);
const [right, left] = expected.map((marker) => projectVisible(marker, front));
assert.ok(left.x > 0, 'character left must appear on screen right');
assert.ok(right.x < 0, 'character right must appear on screen left');
console.log('PASS · GLB +Z → YouZhi −Z · +Y up · character right +X · front camera');

// STD-02. Blender supplied world points and reference pixels before exporting.
const folder = dirname(process.argv[2]);
const cases = JSON.parse(readFileSync(join(folder, 'calibration.json'), 'utf8'));
const limits = { 'Blender ↔ Three.js px': 0.5, 'round-trip px': 0.25, 'round-trip mm': 0.1 };
const maxima = new Map();
let count = 0;
function record(metric, error, label) {
  assert.ok(Number.isFinite(error), `${label}: non-finite ${metric}`);
  if (error > (maxima.get(metric)?.error ?? -1)) maxima.set(metric, { error, label });
}

for (const [name, { width, height, samples }] of Object.entries(cases)) {
  const { cameras } = await load(join(folder, `${name}.glb`));
  assert.equal(cameras.length, 6);
  const pixels = (ndc) => [((ndc.x + 1) * width) / 2, ((1 - ndc.y) * height) / 2];
  for (const camera of cameras) {
    assert.ok(Math.abs(camera.near - 0.1) < tolerance && Math.abs(camera.far - 10) < tolerance);
    const points = samples[camera.name];
    assert.ok(points?.length >= 10, `missing samples for ${name}/${camera.name}`);
    for (const {
      world: [x, y, z],
      depth,
      pixel,
    } of points) {
      const world = point.clone().set(-x, z, y); // Blender to YouZhi
      const [u, v] = pixels(projectVisible(world, camera));
      const label = `${name}/${camera.name} (${pixel.map((n) => n.toFixed(3))}) @ ${depth.toFixed(3)} m`;
      record('Blender ↔ Three.js px', Math.hypot(u - pixel[0], v - pixel[1]), label);

      // Derive NDC depth from axial metres, independent of the projected point.
      const ndcZ = point.set(0, 0, -depth).applyMatrix4(camera.projectionMatrix).z;
      const restored = point.set((2 * u) / width - 1, 1 - (2 * v) / height, ndcZ).unproject(camera);
      record('round-trip mm', restored.distanceTo(world) * 1000, label);
      const [a, b] = pixels(restored.project(camera));
      record('round-trip px', Math.hypot(u - a, v - b), label);
      count++;
    }
  }
}
assert.equal(count, 244, 'expected 24 views × 10 samples plus four STD-02 A/B checks');
for (const [metric, limit] of Object.entries(limits)) {
  const { error, label } = maxima.get(metric);
  const summary = `${metric} · max ${error.toPrecision(6)} / ${count} samples · ${label}`;
  assert.ok(error <= limit, `${summary} exceeds ${limit}`);
  console.log(`PASS · ${summary}`);
}
