import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(path, 'utf8').trim();
const config = JSON.parse(read('package.json'));
const pinned = read('.node-version');
assert.equal(config.devEngines.runtime.version, pinned, 'Node version declarations disagree');
assert.equal(
  process.versions.node,
  pinned,
  'Use pnpm install --frozen-lockfile before running scripts',
);
assert.equal(
  process.env.npm_config_user_agent?.split(' ')[0],
  config.packageManager.replace('@', '/'),
  'pnpm version mismatch',
);

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

const tracked = [
  'production/characters/character-001/assembly.blend',
  'production/characters/character-001/geometry/head.blend',
  'assets/models/character.glb',
  'assets/textures/character/base.png',
  'assets/textures/character/skin.jpg',
];
const ordinary = [
  'production/characters/character-001/calibration/baseline.json',
  'assets/catalog/character-model-001/1.0.0/manifest.json',
  'apps/runtime/src/main.ts',
  'tests/fixtures/sample.jpg',
];
const attributes = git('check-attr', 'filter', '--', ...tracked, ...ordinary).split('\n');
assert.deepEqual(
  attributes,
  [
    ...tracked.map((path) => path + ': filter: lfs'),
    ...ordinary.map((path) => path + ': filter: unspecified'),
  ],
  'Unexpected Git LFS rules',
);
const privatePaths = [
  'references/README.md',
  'experiments/sample/result.json',
  '.local/sample.blend',
  'test/fitting/points.json',
  'test/marks.json',
  'test/fit.npz',
  'test/evaluated.npz',
];
const privateEntry =
  /^(?:references|experiments|\.local)\/|(?:^|\/)(?:fitting\/|(?:marks\.json|fit\.npz|evaluated\.npz)$)/i;
assert.ok(
  !git('ls-files', '--cached', '-z')
    .split('\0')
    .some((path) => privateEntry.test(path)),
  'Private reference or fitting files in Git index. Unstage them and keep them local.',
);
const ignored = [
  ...privatePaths,
  'runtime/session.json',
  'tools/asset-pipeline/.venv/pyvenv.cfg',
  'tools/checks/dist/validate.js',
  'production/characters/character-001/cache/test.bin',
  'production/characters/character-001/assembly.blend1',
];
assert.deepEqual(
  git('check-ignore', '--no-index', '--', ...tracked, ...ordinary, ...ignored).split('\n'),
  ignored,
  'Check source files and runtime exclusions',
);
assert.equal(git('config', '--get', 'filter.lfs.required'), 'true', 'Run git lfs install --local');
assert.match(git('config', '--get', 'filter.lfs.process'), /git-lfs filter-process/);
console.log(
  'PASS · Node',
  pinned,
  process.arch,
  config.packageManager,
  git('lfs', 'version').split(' ')[0],
);
