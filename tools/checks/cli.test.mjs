import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

test('built CLI rejects missing, damaged and incompatible calibration inputs', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'youzhi-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, '校准 data.json');
  for (const contents of [null, '{', '{"schemaVersion":0}']) {
    if (contents !== null) writeFileSync(path, contents);
    const result = spawnSync(process.execPath, ['tools/checks/validate.mjs', path], {
      encoding: 'utf8',
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /YZ-CAL-001/);
    assert.equal(result.stdout, '');
  }
});
