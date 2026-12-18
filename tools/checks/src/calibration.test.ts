import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { calibrationSchema, parseCalibration } from './calibration.js';
import { validate } from './validate.js';

const path = fileURLToPath(
  new URL(
    '../../../production/characters/character-001/calibration/baseline.json',
    import.meta.url,
  ),
);
const reference = parseCalibration(readFileSync(path, 'utf8'));
const { height, coordinates, measurements, views } = reference;

describe('FR-HUM-002 · calibration', () => {
  it('reads a versioned baseline without claiming model approval', () => {
    expect(validate(path)).toContain('1700 mm');
  });
  it('does not infer missing files or parse broken JSON', () => {
    expect(() => validate(path + '.missing')).toThrow(/ENOENT/);
    expect(() => parseCalibration('{')).toThrow(SyntaxError);
  });
  it.each([
    { schemaVersion: 2 },
    { characterId: 'character-002' },
    { revision: 0 },
    { newSemantics: true },
    { height: { ...height, maxDeviationMm: 3 } },
    { height: { ...height, targetMm: 170 } },
    { coordinates: { ...coordinates, up: '+Z' } },
    { coordinates: { ...coordinates, forward: '+Z' } },
    { views: { ...views, bodyYawDeg: [...views.bodyYawDeg, 45] } },
    { views: { ...views, faceYawDeg: views.faceYawDeg.filter((yaw) => yaw !== 285) } },
    { measurements: {} },
    { measurements: { ...measurements, kneeHeight: { status: 'pending', valueMm: 500 } } },
    { measurements: { ...measurements, legLength: { status: 'confirmed', valueMm: 840 } } },
    {
      measurements: {
        ...measurements,
        armLength: { status: 'estimated', valueMm: -1, uncertaintyMm: 5, source: 'test' },
      },
    },
  ])('rejects incompatible data %#', (patch) => {
    expect(() => parseCalibration(JSON.stringify({ ...reference, ...patch }))).toThrow();
  });
  it('keeps an estimate distinct from a confirmed value', () => {
    const shoulderWidth = {
      status: 'estimated',
      valueMm: 380,
      uncertaintyMm: 20,
      source: 'unit-test',
    };
    const value = calibrationSchema.parse({
      ...reference,
      measurements: { ...measurements, shoulderWidth },
    });
    expect(value.measurements.shoulderWidth).toEqual(shoulderWidth);
  });
});
