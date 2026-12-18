import { resolve } from 'node:path';
import { validate } from './dist/validate.js';

const path = resolve(
  process.argv[2] ?? 'production/characters/character-001/calibration/baseline.json',
);
try {
  console.log(validate(path));
} catch (error) {
  console.error('YZ-CAL-001', path, error.message);
  process.exitCode = 1;
}
