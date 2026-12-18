import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { totals } = JSON.parse(readFileSync('coverage/python.json', 'utf8'));
for (const [name, hit, total, target] of [
  ['lines', totals.covered_lines, totals.num_statements, 90],
  ['branches', totals.covered_branches, totals.num_branches, 85],
]) {
  assert(
    total > 0 && hit * 100 >= total * target,
    'NFR-132 · Python ' + name + ' below target or missing',
  );
  console.log('PASS · Python', name, hit + '/' + total);
}
